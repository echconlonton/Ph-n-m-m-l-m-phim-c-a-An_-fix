import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import { generateCharacters, generateScenes, generateFinalPrompts } from './server/llm';

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ limit: '50mb', extended: true }));

  app.post('/api/generate', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    const sendEvent = (type: string, data: any) => {
      res.write(JSON.stringify({ type, data }) + '\n');
    };

    try {
      const { story, style, model, existingCharacters = [], startSceneIndex = 1, startShotIndex = 1 } = req.body;

      sendEvent('status', 'Đang phân tích nhân vật (Luồng 1 & 3)...');
      const charactersData = await generateCharacters(story, model, existingCharacters);
      sendEvent('characters', charactersData.characters);

      // Chunk the story into segments of roughly 40 words
      // First split by newlines, then by sentences if a paragraph is too long
      const rawParagraphs = story.split(/\n+/);
      const paragraphs: string[] = [];
      for (const p of rawParagraphs) {
        if (p.trim().split(/\s+/).length > 40) {
          // Split by sentence endings (. ! ?)
          const sentences = p.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [p];
          let tempP = '';
          for (const s of sentences) {
            if (tempP.split(/\s+/).length + s.split(/\s+/).length > 40 && tempP) {
              paragraphs.push(tempP.trim());
              tempP = s;
            } else {
              tempP += (tempP ? ' ' : '') + s.trim();
            }
          }
          if (tempP) paragraphs.push(tempP.trim());
        } else {
          paragraphs.push(p.trim());
        }
      }

      const chunks: string[] = [];
      let currentChunk = '';
      let currentWords = 0;

      for (const p of paragraphs) {
        if (!p) continue;
        const words = p.trim().split(/\s+/).length;
        if (currentWords + words > 40 && currentChunk) {
          chunks.push(currentChunk.trim());
          currentChunk = p;
          currentWords = words;
        } else {
          currentChunk += (currentChunk ? '\n' : '') + p;
          currentWords += words;
        }
      }
      if (currentChunk) {
        chunks.push(currentChunk.trim());
      }

      const CONCURRENCY = 3;
      let allScenes: any[] = [];
      for (let i = 0; i < chunks.length; i += CONCURRENCY) {
        const batch = chunks.slice(i, i + CONCURRENCY);
        sendEvent('status', `Đang phân chia phân cảnh và shot (Phần ${i + 1}-${i + batch.length}/${chunks.length})...`);
        
        const batchResults = await Promise.all(
          batch.map(async (chunk, index) => {
            let retries = 3;
            while (retries > 0) {
              try {
                const result = await generateScenes(chunk, charactersData.characters, model);
                
                // Validate originalText coverage
                let generatedText = '';
                if (result && result.scenes) {
                  for (const scene of result.scenes) {
                    if (scene.shots) {
                      for (const shot of scene.shots) {
                        if (shot.originalText) {
                          generatedText += shot.originalText + ' ';
                        }
                      }
                    }
                  }
                }
                
                const normalize = (s: string) => s.toLowerCase().replace(/[.,!?;:"'()]/g, '').replace(/\s+/g, ' ').trim();
                const normChunk = normalize(chunk);
                const normGenerated = normalize(generatedText);
                
                // If generated text is significantly shorter, it means AI skipped text
                if (normGenerated.length < normChunk.length * 0.8) {
                  console.warn(`AI skipped some text. Chunk length: ${normChunk.length}, Generated length: ${normGenerated.length}`);
                }
                
                return result;
              } catch (e) {
                console.error(`Error in chunk ${i + index}, retries left ${retries - 1}:`, e);
                retries--;
                if (retries === 0) throw e;
                await new Promise(r => setTimeout(r, 2000));
              }
            }
            return null;
          })
        );

        for (const res of batchResults) {
          if (res && res.scenes) {
            allScenes = allScenes.concat(res.scenes);
          }
        }
        if (i + CONCURRENCY < chunks.length) await new Promise(resolve => setTimeout(resolve, 2000));
      }

      // Re-index scenes and shots to ensure uniqueness
      let globalSceneIdx = startSceneIndex;
      let globalShotIdx = startShotIndex;
      allScenes.forEach(scene => {
        scene.id = `scene_${globalSceneIdx++}`;
        scene.shots.forEach((shot: any) => {
          shot.id = `shot_${globalShotIdx++}`;
        });
      });

      sendEvent('scenes', allScenes);

      let allFinalPrompts: any[] = [];
      // Chunk scenes for final prompts generation (e.g., 3 scenes per chunk)
      const sceneChunks: any[][] = [];
      for (let i = 0; i < allScenes.length; i += 3) {
        sceneChunks.push(allScenes.slice(i, i + 3));
      }

      for (let i = 0; i < sceneChunks.length; i += CONCURRENCY) {
        const batch = sceneChunks.slice(i, i + CONCURRENCY);
        sendEvent('status', `Đang tạo prompt video (Phần ${i + 1}-${i + batch.length}/${sceneChunks.length})...`);
        
        const batchResults = await Promise.all(
          batch.map(chunk => generateFinalPrompts(style, charactersData.characters, chunk, model).catch(e => {
            console.error('Error in prompts chunk:', e);
            return null;
          }))
        );

        for (const res of batchResults) {
          if (res && res.shots) {
            allFinalPrompts = allFinalPrompts.concat(res.shots);
          }
        }
        if (i + CONCURRENCY < sceneChunks.length) await new Promise(resolve => setTimeout(resolve, 2000));
      }

      sendEvent('finalPrompts', allFinalPrompts);

      sendEvent('status', 'Hoàn thành!');
      sendEvent('done', true);
      res.end();
    } catch (error: any) {
      console.error(error);
      sendEvent('error', error.message || 'Có lỗi xảy ra');
      res.end();
    }
  });

  app.post('/api/generate-prompts', async (req, res) => {
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Transfer-Encoding', 'chunked');

    const sendEvent = (type: string, data: any) => {
      res.write(JSON.stringify({ type, data }) + '\n');
    };

    try {
      const { style, characters, scenes, model } = req.body;

      let allFinalPrompts: any[] = [];
      const sceneChunks: any[][] = [];
      for (let i = 0; i < scenes.length; i += 3) {
        sceneChunks.push(scenes.slice(i, i + 3));
      }

      for (let i = 0; i < sceneChunks.length; i++) {
        sendEvent('status', `Đang tạo lại prompt video (Phần ${i + 1}/${sceneChunks.length})...`);
        try {
          const finalPromptsData = await generateFinalPrompts(style, characters, sceneChunks[i], model);
          if (finalPromptsData && finalPromptsData.shots) {
            allFinalPrompts = allFinalPrompts.concat(finalPromptsData.shots);
          }
        } catch (e) {
          console.error(`Error processing final prompts chunk ${i + 1}:`, e);
        }
        if (i < sceneChunks.length - 1) await new Promise(resolve => setTimeout(resolve, 2000));
      }

      sendEvent('finalPrompts', allFinalPrompts);
      sendEvent('status', 'Hoàn thành!');
      sendEvent('done', true);
      res.end();
    } catch (error: any) {
      console.error('Error generating prompts:', error);
      sendEvent('error', error.message || 'An error occurred');
      res.end();
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
