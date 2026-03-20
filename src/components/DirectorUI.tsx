import React, { useState, useEffect } from 'react';
import { Download, Play, Loader2, CheckCircle2, Save, FolderOpen, Plus } from 'lucide-react';
import JSZip from 'jszip';
import { saveAs } from 'file-saver';

interface Character {
  id: string;
  name: string;
  aliases: string[];
  role: string;
  profession: string;
  appearancePrompt: string;
}

interface Shot {
  id: string;
  originalText: string;
  duration: string;
  cameraAngle: string;
  shotSize: string;
  cameraMovement: string;
  pov: string;
  charactersPresent: string[];
  action: string;
  stanceAndState: string;
  expression: string;
  dialogue_sync: string;
  voice_over_text: string;
  directorNotes: string;
}

interface Scene {
  id: string;
  location: string;
  time: string;
  originalText: string;
  shots: Shot[];
}

interface FinalPrompt {
  shotId: string;
  finalPrompt: string;
}

interface Project {
  id: string;
  name: string;
  story: string;
  style: string;
  model: string;
  characters: Character[];
  scenes: Scene[];
  finalPrompts: FinalPrompt[];
  updatedAt: number;
}

export default function DirectorUI() {
  const [story, setStory] = useState('');
  const [style, setStyle] = useState('Cinematic Film real life');
  const [model, setModel] = useState('GPT 4o');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [status, setStatus] = useState('');
  
  const [characters, setCharacters] = useState<Character[]>([]);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [finalPrompts, setFinalPrompts] = useState<FinalPrompt[]>([]);
  const [activeTab, setActiveTab] = useState<'characters' | 'scenes' | 'prompts'>('characters');
  const [lipSyncToggles, setLipSyncToggles] = useState<Record<string, boolean>>({});

  const [projectName, setProjectName] = useState('Dự án mới');
  const [projects, setProjects] = useState<Project[]>([]);
  const [isAppending, setIsAppending] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('ai_director_projects');
    if (saved) {
      try { setProjects(JSON.parse(saved)); } catch (e) {}
    }
  }, []);

  const saveProject = () => {
    const newProject: Project = {
      id: Date.now().toString(),
      name: projectName,
      story,
      style,
      model,
      characters,
      scenes,
      finalPrompts,
      updatedAt: Date.now()
    };
    const existingIdx = projects.findIndex(p => p.name === projectName);
    let updatedProjects;
    if (existingIdx >= 0) {
      updatedProjects = [...projects];
      updatedProjects[existingIdx] = { ...newProject, id: projects[existingIdx].id };
    } else {
      updatedProjects = [...projects, newProject];
    }
    setProjects(updatedProjects);
    localStorage.setItem('ai_director_projects', JSON.stringify(updatedProjects));
    alert('Đã lưu dự án thành công!');
  };

  const loadProject = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = e.target.value;
    if (!id) return;
    const p = projects.find(x => x.id === id);
    if (p) {
      setProjectName(p.name);
      setStory(p.story);
      setStyle(p.style);
      setModel(p.model);
      setCharacters(p.characters || []);
      setScenes(p.scenes || []);
      setFinalPrompts(p.finalPrompts || []);
    }
  };

  const isLipSyncOn = (shotId: string, dialogueSync: string) => {
    if (lipSyncToggles[shotId] !== undefined) {
      return lipSyncToggles[shotId];
    }
    return !!dialogueSync;
  };

  const toggleLipSync = (shotId: string, currentDialogueSync: string) => {
    setLipSyncToggles(prev => {
      const currentState = prev[shotId] !== undefined ? prev[shotId] : !!currentDialogueSync;
      return { ...prev, [shotId]: !currentState };
    });
  };

  const getDisplayPrompt = (originalPrompt: string, shotId: string, currentShot: Shot | null) => {
    if (!currentShot) return originalPrompt;
    
    const lipSyncEnabled = isLipSyncOn(shotId, currentShot.dialogue_sync);
    
    // First, always remove any existing lip sync text to ensure we don't duplicate it
    let cleanPrompt = originalPrompt.replace(/\s*The character is speaking and their mouth moves in perfect sync with the dialogue:.*$/i, '').trim();
    
    if (!lipSyncEnabled) {
      return cleanPrompt;
    } else {
      if (currentShot.dialogue_sync && currentShot.dialogue_sync.trim() !== '') {
         return `${cleanPrompt} The character is speaking and their mouth moves in perfect sync with the dialogue: '${currentShot.dialogue_sync}'`;
      }
      return cleanPrompt;
    }
  };

  const handleGenerate = async (isUserAppendMode: boolean = false) => {
    if (!story.trim()) return;
    
    setIsGenerating(true);
    setIsAppending(isUserAppendMode);
    setActiveTab('characters');

    // Tự động chia nhỏ văn bản dài thành các phần ~1000 ký tự (khoảng 150-200 từ) để đảm bảo chi tiết và không bị sót
    const MAX_CHARS_PER_BLOCK = 1000;
    const blocks: string[] = [];
    let currentBlock = '';
    const paragraphs = story.split(/\n+/);
    for (const p of paragraphs) {
      if (currentBlock.length + p.length > MAX_CHARS_PER_BLOCK && currentBlock.length > 0) {
        blocks.push(currentBlock);
        currentBlock = p;
      } else {
        currentBlock += (currentBlock ? '\n\n' : '') + p;
      }
    }
    if (currentBlock) blocks.push(currentBlock);

    let accumulatedCharacters = isUserAppendMode ? [...characters] : [];
    let accumulatedScenes = isUserAppendMode ? [...scenes] : [];
    let accumulatedPrompts = isUserAppendMode ? [...finalPrompts] : [];

    if (!isUserAppendMode) {
      setCharacters([]);
      setScenes([]);
      setFinalPrompts([]);
    }

    let nextSceneIdx = isUserAppendMode ? scenes.length + 1 : 1;
    let nextShotIdx = isUserAppendMode ? scenes.reduce((acc, s) => acc + s.shots.length, 0) + 1 : 1;

    for (let i = 0; i < blocks.length; i++) {
      const blockText = blocks[i];
      setStatus(`Đang xử lý phần ${i + 1}/${blocks.length}... Khởi tạo...`);

      try {
        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            story: blockText, 
            style, 
            model,
            existingCharacters: accumulatedCharacters,
            startSceneIndex: nextSceneIdx,
            startShotIndex: nextShotIdx
          })
        });

        if (!response.body) throw new Error('No response body');

        const reader = response.body.getReader();
        const decoder = new TextDecoder();
        let buffer = '';
        let blockNewScenes: Scene[] = [];

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (!line.trim()) continue;
            try {
              const event = JSON.parse(line);
              if (event.type === 'status') {
                setStatus(`Phần ${i + 1}/${blocks.length}: ${event.data}`);
              }
              if (event.type === 'characters') {
                accumulatedCharacters = event.data;
                setCharacters([...accumulatedCharacters]);
              }
              if (event.type === 'scenes') {
                blockNewScenes = event.data;
                setScenes([...accumulatedScenes, ...blockNewScenes]);
                setActiveTab('scenes');
              }
              if (event.type === 'finalPrompts') {
                const allP = [...accumulatedPrompts, ...event.data];
                accumulatedPrompts = allP;
                setFinalPrompts(allP);
                setActiveTab('prompts');
              }
              if (event.type === 'error') {
                throw new Error(event.data);
              }
            } catch (e: any) {
              if (e.message && !e.message.includes('Unexpected token')) {
                throw e;
              }
            }
          }
        }

        accumulatedScenes = [...accumulatedScenes, ...blockNewScenes];
        nextSceneIdx += blockNewScenes.length;
        nextShotIdx += blockNewScenes.reduce((acc, s) => acc + s.shots.length, 0);

        if (i < blocks.length - 1) {
          setStatus(`Đang nghỉ 5s trước khi xử lý phần ${i + 2}/${blocks.length} để tránh quá tải API...`);
          await new Promise(resolve => setTimeout(resolve, 5000));
        }

      } catch (error: any) {
        setStatus(`Lỗi ở phần ${i + 1}: ${error.message}. Đã dừng tiến trình.`);
        setIsGenerating(false);
        return;
      }
    }

    setStatus('Hoàn thành tất cả các phần!');
    setIsGenerating(false);
  };

  const handleRegeneratePrompts = async () => {
    if (characters.length === 0 || scenes.length === 0) return;
    
    setIsGenerating(true);
    setStatus('Đang tạo lại Final Prompts...');
    setFinalPrompts([]);
    setActiveTab('prompts');

    try {
      const response = await fetch('/api/generate-prompts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ style, characters, scenes, model })
      });

      if (!response.body) throw new Error('No response body');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const event = JSON.parse(line);
            if (event.type === 'status') setStatus(event.data);
            if (event.type === 'finalPrompts') {
              setFinalPrompts(event.data);
            }
            if (event.type === 'error') {
              setStatus(`Lỗi: ${event.data}`);
              setIsGenerating(false);
            }
            if (event.type === 'done') {
              setIsGenerating(false);
            }
          } catch (e) {
            console.error('Error parsing JSON stream', e);
          }
        }
      }
    } catch (error: any) {
      setStatus(`Lỗi: ${error.message}`);
      setIsGenerating(false);
    }
  };

  const handleCharacterChange = (idx: number, newPrompt: string) => {
    const updated = [...characters];
    updated[idx].appearancePrompt = newPrompt;
    setCharacters(updated);
  };

  const downloadPrompts = () => {
    if (finalPrompts.length === 0) return;
    const text = finalPrompts.map(p => {
      let currentShot: Shot | null = null;
      for (const scene of scenes) {
        const found = scene.shots.find(s => s.id === p.shotId);
        if (found) {
          currentShot = found;
          break;
        }
      }
      return getDisplayPrompt(p.finalPrompt, p.shotId, currentShot);
    }).join('\n');
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    saveAs(blob, 'video_prompts.txt');
  };

  const downloadDialogue = async () => {
    if (scenes.length === 0) return;
    
    const zip = new JSZip();
    let globalShotIndex = 1;
    
    scenes.forEach(scene => {
      scene.shots.forEach(shot => {
        if (shot.originalText && shot.originalText.trim() !== '') {
          zip.file(`shot_${globalShotIndex}.txt`, shot.originalText.trim());
        }
        globalShotIndex++;
      });
    });

    const content = await zip.generateAsync({ type: 'blob' });
    saveAs(content, 'original_text_shots.zip');
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 font-sans flex flex-col">
      {/* Top Navigation Bar */}
      <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <Play className="w-6 h-6 text-emerald-500" />
          <h1 className="text-xl font-semibold text-white">AI Film Director Pro</h1>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <input 
            type="text" 
            value={projectName}
            onChange={e => setProjectName(e.target.value)}
            className="bg-zinc-950 border border-zinc-800 rounded-lg px-3 py-2 text-sm text-white outline-none focus:border-emerald-500 flex-1 sm:w-48"
            placeholder="Tên dự án..."
          />
          <button onClick={saveProject} className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-lg text-sm flex items-center gap-2 transition-colors shrink-0">
            <Save className="w-4 h-4" /> Lưu
          </button>
          <select 
            onChange={loadProject}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2 text-sm text-white outline-none shrink-0 max-w-[150px]"
          >
            <option value="">-- Tải dự án --</option>
            {projects.map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex-1 p-6">
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
          
          {/* Left Panel: Inputs */}
          <div className="lg:col-span-4 space-y-6 flex flex-col h-full">
            <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-xl flex-1 flex flex-col">
              
              <div className="space-y-4 flex-1 flex flex-col">
                <div className="flex-1 flex flex-col">
                  <label className="block text-sm font-medium text-zinc-400 mb-2">Nội dung câu chuyện</label>
                  <textarea 
                    className="w-full flex-1 min-h-[200px] bg-zinc-950 border border-zinc-800 rounded-xl p-4 text-sm focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none"
                    placeholder="Nhập lời dẫn và lời thoại..."
                  value={story}
                  onChange={(e) => setStory(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">Art Style</label>
                <select 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  <option>Anime style</option>
                  <option>Cinematic Film real life</option>
                  <option>3D animation</option>
                  <option>3D realistic</option>
                  <option>3D pixel</option>
                  <option>Ghibli</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-zinc-400 mb-2">AI Model</label>
                <select 
                  className="w-full bg-zinc-950 border border-zinc-800 rounded-xl p-3 text-sm outline-none focus:ring-2 focus:ring-emerald-500"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  <option>GPT 4o</option>
                  <option>GPT 4o mini</option>
                  <option>GPT 5 nano</option>
                  <option>GPT 4.1 nano</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2">
                <button 
                  onClick={() => handleGenerate(false)}
                  disabled={isGenerating || !story.trim()}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 disabled:bg-zinc-900 disabled:text-zinc-600 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                >
                  {isGenerating && !isAppending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                  Tạo mới từ đầu
                </button>
                <button 
                  onClick={() => handleGenerate(true)}
                  disabled={isGenerating || !story.trim() || characters.length === 0}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-medium py-3 rounded-xl transition-colors flex items-center justify-center gap-2 text-sm"
                  title="Giữ nguyên nhân vật hiện tại và nối tiếp các phân cảnh mới vào dự án"
                >
                  {isGenerating && isAppending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                  Tạo tiếp (Nối tiếp)
                </button>
              </div>

              {status && (
                <div className="text-sm text-emerald-400 flex items-center gap-2 bg-emerald-500/10 p-3 rounded-lg border border-emerald-500/20">
                  {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}
                  {status}
                </div>
              )}
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Outputs */}
        <div className="lg:col-span-8">
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl shadow-xl h-full flex flex-col overflow-hidden">
            
            {/* Tabs */}
            <div className="flex border-b border-zinc-800">
              <button 
                className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'characters' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                onClick={() => setActiveTab('characters')}
              >
                Nhân vật ({characters.length})
              </button>
              <button 
                className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'scenes' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                onClick={() => setActiveTab('scenes')}
              >
                Phân đoạn & Shot ({scenes.reduce((acc, s) => acc + s.shots.length, 0)})
              </button>
              <button 
                className={`flex-1 py-4 text-sm font-medium transition-colors ${activeTab === 'prompts' ? 'text-emerald-400 border-b-2 border-emerald-400' : 'text-zinc-500 hover:text-zinc-300'}`}
                onClick={() => setActiveTab('prompts')}
              >
                Final Prompts ({finalPrompts.length})
              </button>
            </div>

            {/* Content Area */}
            <div className="flex-1 overflow-y-auto p-6">
              
              {activeTab === 'characters' && (
                <div className="space-y-6">
                  {characters.length === 0 && <p className="text-zinc-500 text-center py-12">Chưa có dữ liệu nhân vật.</p>}
                  {characters.length > 0 && (
                    <div className="flex justify-end mb-4">
                      <button 
                        onClick={handleRegeneratePrompts}
                        disabled={isGenerating || scenes.length === 0}
                        className="bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white font-medium py-2 px-4 rounded-lg transition-colors flex items-center gap-2 text-sm"
                      >
                        {isGenerating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                        Tạo lại Final Prompts
                      </button>
                    </div>
                  )}
                  {characters.map((char, idx) => (
                    <div key={`char-${char.id}-${idx}`} className="bg-zinc-950 border border-zinc-800 rounded-xl p-5">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="text-lg font-semibold text-white">{char.name}</h3>
                          <p className="text-xs text-zinc-500 mt-1">Vai trò: {char.role} | Nghề nghiệp: {char.profession}</p>
                        </div>
                      </div>
                      <textarea
                        className="w-full bg-zinc-900 border border-zinc-800 rounded-lg p-3 text-sm text-zinc-300 font-mono focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-y min-h-[100px]"
                        value={char.appearancePrompt}
                        onChange={(e) => handleCharacterChange(idx, e.target.value)}
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'scenes' && (
                <div className="space-y-8">
                  {scenes.length === 0 && <p className="text-zinc-500 text-center py-12">Chưa có dữ liệu phân đoạn.</p>}
                  {scenes.map((scene, idx) => (
                    <div key={`scene-${scene.id}-${idx}`} className="space-y-4">
                      <div className="flex items-center gap-3">
                        <div className="bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full text-xs font-semibold border border-emerald-500/30">
                          PHÂN ĐOẠN {idx + 1}
                        </div>
                        <h3 className="text-sm font-medium text-zinc-300">{scene.location} - {scene.time}</h3>
                      </div>
                      
                      <div className="text-sm text-zinc-400 italic border-l-2 border-zinc-700 pl-3 my-2">
                        {scene.originalText}
                      </div>
                      
                      <div className="pl-4 border-l-2 border-zinc-800 space-y-4">
                        {scene.shots.map((shot, sIdx) => (
                          <div key={`shot-${scene.id}-${shot.id}-${sIdx}`} className="bg-zinc-950 border border-zinc-800 rounded-xl p-4">
                            <div className="flex justify-between items-center mb-3">
                              <span className="text-xs font-bold text-zinc-500">SHOT {idx + 1}.{sIdx + 1} ({shot.duration})</span>
                              <span className="text-xs bg-zinc-800 px-2 py-1 rounded text-zinc-400">
                                {shot.shotSize} | {shot.cameraAngle} | {shot.cameraMovement} | POV: {shot.pov}
                              </span>
                            </div>
                            <div className="mb-3 text-sm text-emerald-400/80 italic">
                              "{shot.originalText}"
                            </div>
                            <p className="text-sm text-zinc-300 mb-2"><span className="text-zinc-500">Dáng & Trạng thái:</span> {shot.stanceAndState}</p>
                            <p className="text-sm text-zinc-300 mb-2"><span className="text-zinc-500">Hành động:</span> {shot.action}</p>
                            <p className="text-sm text-zinc-300 mb-2"><span className="text-zinc-500">Nhân vật:</span> {shot.charactersPresent.join(', ')}</p>
                            {shot.dialogue_sync && (
                              <div className="mt-3 bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
                                <span className="text-xs font-semibold text-emerald-500 mb-1 block">
                                  THOẠI (LIP-SYNC)
                                </span>
                                <p className="text-sm italic text-zinc-300">"{shot.dialogue_sync}"</p>
                              </div>
                            )}
                            {shot.voice_over_text && (
                              <div className="mt-3 bg-zinc-900 border border-zinc-800 p-3 rounded-lg">
                                <span className="text-xs font-semibold text-blue-500 mb-1 block">
                                  LỜI DẪN (VOICE-OVER)
                                </span>
                                <p className="text-sm italic text-zinc-300">"{shot.voice_over_text}"</p>
                              </div>
                            )}
                            <div className="mt-3 pt-3 border-t border-zinc-800/50">
                              <p className="text-xs text-zinc-500"><span className="font-semibold">Đạo diễn:</span> {shot.directorNotes}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'prompts' && (
                <div className="space-y-4">
                  {finalPrompts.length === 0 && <p className="text-zinc-500 text-center py-12">Chưa có dữ liệu prompt.</p>}
                  {finalPrompts.map((prompt, idx) => {
                    let currentShot: Shot | null = null;
                    for (const scene of scenes) {
                      const found = scene.shots.find(s => s.id === prompt.shotId);
                      if (found) {
                        currentShot = found;
                        break;
                      }
                    }

                    return (
                      <div key={`prompt-${prompt.shotId}-${idx}`} className="bg-zinc-950 border border-zinc-800 rounded-xl overflow-hidden flex flex-col md:flex-row">
                        {/* Column 1: Original text */}
                        <div className="md:w-1/4 bg-zinc-900/30 p-4 border-b md:border-b-0 md:border-r border-zinc-800">
                          <div className="text-xs font-bold text-emerald-500 mb-3">SHOT {idx + 1}</div>
                          {currentShot && (
                            <div>
                              <span className="text-xs text-zinc-500 block mb-1">Văn bản gốc:</span>
                              <p className="text-sm text-zinc-300 italic">"{currentShot.originalText}"</p>
                            </div>
                          )}
                        </div>
                        {/* Column 2: Shot Info */}
                        <div className="md:w-1/4 bg-zinc-900/50 p-4 border-b md:border-b-0 md:border-r border-zinc-800 flex flex-col">
                          {currentShot && (
                            <div className="space-y-1 flex-1">
                              <span className="text-xs text-zinc-500 block mb-2">Thông số Shot:</span>
                              <div className="text-xs text-zinc-400"><span className="font-semibold">Cỡ cảnh:</span> {currentShot.shotSize}</div>
                              <div className="text-xs text-zinc-400"><span className="font-semibold">Góc máy:</span> {currentShot.cameraAngle}</div>
                              <div className="text-xs text-zinc-400"><span className="font-semibold">Chuyển động:</span> {currentShot.cameraMovement}</div>
                              <div className="text-xs text-zinc-400"><span className="font-semibold">Điểm nhìn:</span> {currentShot.pov}</div>
                              <div className="text-xs text-zinc-400 mt-2"><span className="font-semibold">Mô tả cảnh:</span> {currentShot.action} {currentShot.stanceAndState}</div>
                            </div>
                          )}
                          
                          {currentShot && (
                            <div className="mt-4 flex items-center justify-between bg-zinc-800/50 p-2 rounded border border-zinc-700/50">
                              <span className="text-xs font-semibold text-zinc-300">Lip Sync:</span>
                              <button
                                onClick={() => toggleLipSync(prompt.shotId, currentShot!.dialogue_sync)}
                                className={`text-xs px-3 py-1 rounded font-medium transition-colors ${
                                  isLipSyncOn(prompt.shotId, currentShot.dialogue_sync)
                                    ? 'bg-emerald-500/20 text-emerald-400 hover:bg-emerald-500/30 border border-emerald-500/30'
                                    : 'bg-zinc-700 text-zinc-400 hover:bg-zinc-600 border border-zinc-600'
                                }`}
                              >
                                {isLipSyncOn(prompt.shotId, currentShot.dialogue_sync) ? 'ON' : 'OFF'}
                              </button>
                            </div>
                          )}
                        </div>
                        {/* Column 3: Final Prompt */}
                        <div className="md:w-2/4 p-4">
                          <span className="text-xs text-zinc-500 block mb-2">Final Prompt:</span>
                          <p className="text-sm text-zinc-300 font-mono leading-relaxed break-words">
                            {getDisplayPrompt(prompt.finalPrompt, prompt.shotId, currentShot)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

            </div>

            {/* Footer Actions */}
            <div className="p-4 border-t border-zinc-800 bg-zinc-900 flex gap-4">
              <button 
                onClick={downloadPrompts}
                disabled={finalPrompts.length === 0}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <Download className="w-4 h-4" />
                Tải tất cả Prompt (TXT)
              </button>
              <button 
                onClick={downloadDialogue}
                disabled={scenes.length === 0}
                className="flex-1 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white font-medium py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2 text-sm"
              >
                <Download className="w-4 h-4" />
                Tải Văn bản gốc từng Shot (ZIP)
              </button>
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
