import { GoogleGenAI, Type, Schema } from '@google/genai';
import OpenAI from 'openai';

const characterSchemaGemini: Schema = {
  type: Type.OBJECT,
  properties: {
    characters: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          name: { type: Type.STRING },
          aliases: { type: Type.ARRAY, items: { type: Type.STRING } },
          role: { type: Type.STRING },
          profession: { type: Type.STRING },
          appearancePrompt: { type: Type.STRING, description: "Detailed appearance prompt (gender, age, body, hair, eyes, clothing)" }
        },
        required: ["id", "name", "aliases", "role", "profession", "appearancePrompt"]
      }
    }
  },
  required: ["characters"]
};

const characterSchemaOpenAI = {
  type: "object",
  properties: {
    characters: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          name: { type: "string" },
          aliases: { type: "array", items: { type: "string" } },
          role: { type: "string" },
          profession: { type: "string" },
          appearancePrompt: { type: "string" }
        },
        required: ["id", "name", "aliases", "role", "profession", "appearancePrompt"],
        additionalProperties: false
      }
    }
  },
  required: ["characters"],
  additionalProperties: false
};

const scenesSchemaGemini: Schema = {
  type: Type.OBJECT,
  properties: {
    scenes: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING },
          location: { type: Type.STRING },
          time: { type: Type.STRING },
          shots: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                id: { type: Type.STRING },
                originalText: { type: Type.STRING, description: "COPY PASTE EXACTLY the original text for this shot. BẮT BUỘC COPY Y HỆT TỪNG CHỮ TỪ VĂN BẢN GỐC, KHÔNG ĐƯỢC TÓM TẮT HAY THÊM BỚT." },
                duration: { type: Type.STRING },
                cameraAngle: { type: Type.STRING },
                shotSize: { type: Type.STRING },
                cameraMovement: { type: Type.STRING, description: "Chuyển động máy quay (pan, tilt, zoom, tracking, static...)" },
                pov: { type: Type.STRING, description: "Điểm nhìn (góc nhìn thứ 3, góc nhìn thứ nhất, qua vai...)" },
                charactersPresent: { type: Type.ARRAY, items: { type: Type.STRING } },
                action: { type: Type.STRING },
                stanceAndState: { type: Type.STRING, description: "Dáng nhân vật và trạng thái (ví dụ: Đứng thẳng, ngồi gục đầu, nằm nghiêng...)" },
                expression: { type: Type.STRING },
                dialogue_sync: { type: Type.STRING, description: "CHỈ ĐIỀN KHI NHÂN VẬT ĐANG MỞ MIỆNG NÓI (thường trong ngoặc kép). NẾU KHÔNG CÓ AI NÓI, BẮT BUỘC ĐỂ TRỐNG (\"\"). TUYỆT ĐỐI KHÔNG ĐIỀN LỜI DẪN CHUYỆN VÀO ĐÂY." },
                voice_over_text: { type: Type.STRING, description: "Lời dẫn chuyện, suy nghĩ trong đầu. Nhân vật KHÔNG mấp máy môi." },
                directorNotes: { type: Type.STRING, description: "Director's reasoning: POV, character arrangement, visual ideas" }
              },
              required: ["id", "originalText", "duration", "cameraAngle", "shotSize", "cameraMovement", "pov", "charactersPresent", "action", "stanceAndState", "expression", "dialogue_sync", "voice_over_text", "directorNotes"]
            }
          }
        },
        required: ["id", "location", "time", "shots"]
      }
    }
  },
  required: ["scenes"]
};

const scenesSchemaOpenAI = {
  type: "object",
  properties: {
    scenes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          location: { type: "string" },
          time: { type: "string" },
          shots: {
            type: "array",
            items: {
              type: "object",
              properties: {
                id: { type: "string" },
                originalText: { type: "string", description: "COPY PASTE EXACTLY the original text for this shot. BẮT BUỘC COPY Y HỆT TỪNG CHỮ TỪ VĂN BẢN GỐC, KHÔNG ĐƯỢC TÓM TẮT HAY THÊM BỚT." },
                duration: { type: "string" },
                cameraAngle: { type: "string" },
                shotSize: { type: "string" },
                cameraMovement: { type: "string", description: "Chuyển động máy quay (pan, tilt, zoom, tracking, static...)" },
                pov: { type: "string", description: "Điểm nhìn (góc nhìn thứ 3, góc nhìn thứ nhất, qua vai...)" },
                charactersPresent: { type: "array", items: { type: "string" } },
                action: { type: "string" },
                stanceAndState: { type: "string", description: "Dáng nhân vật và trạng thái (ví dụ: Đứng thẳng, ngồi gục đầu, nằm nghiêng...)" },
                expression: { type: "string" },
                dialogue_sync: { type: "string", description: "CHỈ ĐIỀN KHI NHÂN VẬT ĐANG MỞ MIỆNG NÓI (thường trong ngoặc kép). NẾU KHÔNG CÓ AI NÓI, BẮT BUỘC ĐỂ TRỐNG (\"\"). TUYỆT ĐỐI KHÔNG ĐIỀN LỜI DẪN CHUYỆN VÀO ĐÂY." },
                voice_over_text: { type: "string", description: "Lời dẫn chuyện, suy nghĩ trong đầu. Nhân vật KHÔNG mấp máy môi." },
                directorNotes: { type: "string", description: "Director's reasoning: POV, character arrangement, visual ideas" }
              },
              required: ["id", "originalText", "duration", "cameraAngle", "shotSize", "cameraMovement", "pov", "charactersPresent", "action", "stanceAndState", "expression", "dialogue_sync", "voice_over_text", "directorNotes"],
              additionalProperties: false
            }
          }
        },
        required: ["id", "location", "time", "shots"],
        additionalProperties: false
      }
    }
  },
  required: ["scenes"],
  additionalProperties: false
};

const finalPromptsSchemaGemini: Schema = {
  type: Type.OBJECT,
  properties: {
    shots: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          shotId: { type: Type.STRING },
          finalPrompt: { type: Type.STRING }
        },
        required: ["shotId", "finalPrompt"]
      }
    }
  },
  required: ["shots"]
};

const finalPromptsSchemaOpenAI = {
  type: "object",
  properties: {
    shots: {
      type: "array",
      items: {
        type: "object",
        properties: {
          shotId: { type: "string" },
          finalPrompt: { type: "string" }
        },
        required: ["shotId", "finalPrompt"],
        additionalProperties: false
      }
    }
  },
  required: ["shots"],
  additionalProperties: false
};

export async function generateStructured<T>(
  prompt: string,
  systemInstruction: string,
  schema: Schema,
  openAiSchema: any,
  modelPreference: string
): Promise<T> {
  if (process.env.OPENAI_API_KEY) {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    let model = 'gpt-4o';
    if (modelPreference === 'GPT 4o mini') model = 'gpt-4o-mini';
    if (modelPreference.includes('nano')) model = 'gpt-4o-mini'; // fallback

    const response = await openai.chat.completions.create({
      model,
      messages: [
        { role: 'system', content: systemInstruction },
        { role: 'user', content: prompt }
      ],
      max_tokens: 16384,
      response_format: {
        type: 'json_schema',
        json_schema: {
          name: 'response',
          schema: openAiSchema,
          strict: true
        }
      }
    });
    return JSON.parse(response.choices[0].message.content!) as T;
  } else {
    const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    const response = await ai.models.generateContent({
      model: 'gemini-3.1-pro-preview',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: schema,
        temperature: 0.7,
        maxOutputTokens: 8192,
      }
    });
    return JSON.parse(response.text!) as T;
  }
}

export async function generateCharacters(story: string, model: string, existingCharacters: any[] = []) {
  const system = "Bạn là một chuyên gia biên kịch và thiết kế nhân vật phim. Nhiệm vụ của bạn là phân tích câu chuyện và trích xuất thông tin tất cả các nhân vật.";
  let prompt = `Câu chuyện: ${story}\n\n`;

  if (existingCharacters && existingCharacters.length > 0) {
    prompt += `DANH SÁCH NHÂN VẬT ĐÃ CÓ SẴN (BẮT BUỘC GIỮ NGUYÊN NGOẠI HÌNH):\n${JSON.stringify(existingCharacters, null, 2)}\n\n`;
    prompt += `YÊU CẦU ĐẶC BIỆT: Hãy kiểm tra xem trong đoạn truyện mới có nhân vật nào MỚI xuất hiện không so với danh sách trên.
- Nếu có nhân vật MỚI: Hãy tạo prompt ngoại hình cho họ và THÊM vào danh sách.
- Nếu là nhân vật ĐÃ CÓ SẴN: BẮT BUỘC phải copy y hệt toàn bộ thông tin (id, name, aliases, role, profession, appearancePrompt) của họ từ danh sách trên đưa vào kết quả trả về. TUYỆT ĐỐI KHÔNG ĐƯỢC THAY ĐỔI NGOẠI HÌNH CỦA NHÂN VẬT ĐÃ CÓ SẴN.\n\n`;
  } else {
    prompt += `Hãy liệt kê tất cả nhân vật (bao gồm cả người dẫn chuyện xưng 'tôi' nếu có). Với mỗi nhân vật, tạo một prompt ngoại hình chi tiết BẰNG TIẾNG ANH (giới tính, tuổi, tỷ lệ cơ thể, màu tóc, kiểu tóc, màu mắt, trang phục cụ thể).\n\n`;
  }

  prompt += `LƯU Ý QUAN TRỌNG VỀ THIẾT KẾ NHÂN VẬT:
1. XÁC ĐỊNH GIỚI TÍNH CHÍNH XÁC (CỰC KỲ QUAN TRỌNG): Bạn BẮT BUỘC phải phân tích kỹ đại từ nhân xưng và danh từ chỉ quan hệ để xác định đúng giới tính:
   - Nam: anh, hắn, gã, ông, chú, cậu, anh trai, em trai, chồng, nam chính...
   - Nữ: cô, nàng, ả, bà, dì, chị, em gái, vợ, nữ chính, phu nhân...
   - Nếu nhân vật xưng "tôi", hãy đọc kỹ ngữ cảnh xem những người khác gọi "tôi" là gì (anh ấy/cô ấy) hoặc các mối quan hệ (ví dụ: "tôi là vợ của anh ấy" -> Nữ).
2. ĐỊA VỊ, TÀI SẢN & VAI TRÒ (CỰC KỲ QUAN TRỌNG): Phân tích kỹ thân phận, tuổi tác và vai trò của nhân vật.
   - Nếu là Tổng tài, Giám đốc, Phú Nhị Đại, Hào môn... trang phục và khí chất phải toát lên sự sang trọng, đắt tiền, quyền lực.
   - Nếu là Phu nhân, Mẹ của chủ tịch/tổng tài, người phụ nữ gia tộc giàu có: BẮT BUỘC ngoại hình phải toát lên vẻ quý phái, sang trọng, quyền lực (ví dụ: tóc búi cao sang trọng hoặc uốn lọn quý phái, trang sức đắt tiền như ngọc trai/kim cương, mặc váy lụa, áo khoác tweed hoặc trang phục hàng hiệu được cắt may tinh tế). TUYỆT ĐỐI KHÔNG miêu tả họ trông xuề xòa, quê mùa hay giống người giúp việc.
   - Nếu là người giúp việc, quản gia, nhân viên bình thường: Trang phục giản dị, đồng phục gọn gàng, phù hợp với nghề nghiệp.
3. TRANG PHỤC HỢP LÝ VÀ MÀU SẮC CỤ THỂ: Trang phục mặc định phải mang tính ứng dụng cao (ví dụ: đồ công sở thanh lịch, smart casual, vest). TUYỆT ĐỐI KHÔNG thiết kế trang phục quá lố, rườm rà như váy công chúa, váy dạ hội cầu kỳ TRỪ KHI bối cảnh câu chuyện 100% diễn ra ở bữa tiệc. ĐẶC BIỆT LƯU Ý VỀ MÀU SẮC: BẮT BUỘC phải chỉ định MÀU SẮC CỤ THỂ cho trang phục (ví dụ: red, navy blue, pure white, emerald green). CẤM TUYỆT ĐỐI việc sử dụng các từ chỉ màu sắc chung chung, mơ hồ như "màu phai" (faded color), "màu tối" (dark color), "màu sáng" (light color) mà không đi kèm màu gốc.
4. NHẤT QUÁN NGOẠI HÌNH (ĐẶC BIỆT NHÂN VẬT NAM): Để AI tạo video giữ được khuôn mặt nhất quán xuyên suốt, BẮT BUỘC phải miêu tả CỰC KỲ CHI TIẾT các đặc điểm nhận dạng trên khuôn mặt (ví dụ: góc hàm sắc nét, xương gò má cao, dáng mũi, có râu hay không, hình dáng lông mày, đặc điểm đôi mắt). KHÔNG miêu tả chung chung là "đẹp trai" hay "soái ca".
5. NGOẠI HÌNH NỮ CHÍNH (ĐẶC BIỆT QUAN TRỌNG): Trừ khi câu chuyện miêu tả khác, hãy mặc định thiết kế Nữ chính với ngoại hình chuẩn anime như sau: "Tóc dài thẳng màu đen/nâu đen, có tóc mái thưa rẽ ngôi tự nhiên che trán, làn da trắng, đôi mắt to màu xám bạc/ghi, khuôn mặt thon gọn V-line với đường nét thanh tú, góc hàm sắc nét, khí chất điềm tĩnh, hơi lạnh lùng và trưởng thành."
6. TÍNH DI TRUYỀN (FAMILY RESEMBLANCE): Nếu các nhân vật là người trong cùng gia đình (bố mẹ - con cái, anh chị em ruột), BẮT BUỘC phải thiết kế cho họ có những nét tương đồng về ngoại hình (ví dụ: cùng màu mắt, hoặc nét mặt giống nhau) để khán giả nhìn vào là biết họ có quan hệ huyết thống.
7. SỰ KHÁC BIỆT NGOẠI HÌNH (CỰC KỲ QUAN TRỌNG): Trừ khi là người cùng gia đình (quy tắc 6), các nhân vật BẮT BUỘC phải có ngoại hình KHÁC BIỆT RÕ RÀNG với nhau để khán giả dễ phân biệt. Hãy sử dụng các màu tóc khác nhau (đen, nâu, vàng, đỏ, bạch kim, xám...), kiểu tóc khác nhau (dài, ngắn, xoăn, búi, buộc đuôi ngựa, undercut...), màu mắt khác nhau, và phong cách ăn mặc đối lập nhau. TUYỆT ĐỐI KHÔNG ĐƯỢC ĐỂ HAI NHÂN VẬT KHÁC NHAU CÓ CÙNG MỘT KIỂU TÓC HOẶC MÀU TÓC (kể cả là người trong gia đình cũng nên khác kiểu tóc). Mỗi nhân vật phải có một kiểu tóc riêng biệt.
8. QUY TẮC "NGƯỜI DẪN CHUYỆN" (NARRATOR RULE): Nhân vật người kể chuyện (xưng "Tôi") BẮT BUỘC PHẢI CÓ MÀU TÓC VÀ KIỂU TÓC NỔI BẬT, KHÁC BIỆT HOÀN TOÀN VỚI TẤT CẢ CÁC NHÂN VẬT CÒN LẠI TRONG TRUYỆN. Ví dụ: Nếu các nhân vật khác tóc đen/nâu, thì "Tôi" phải tóc vàng/đỏ/bạch kim. TUYỆT ĐỐI KHÔNG để người kể chuyện có bất kỳ điểm chung nào về ngoại hình với các nhân vật khác để tránh AI vẽ nhầm.
9. TỐI ƯU VẺ ĐẸP (AESTHETICS & BEAUTY): Để AI tạo ra hình ảnh nhân vật đẹp, thu hút và chất lượng cao, BẮT BUỘC phải thêm các từ khóa miêu tả vẻ đẹp vào prompt ngoại hình (bằng tiếng Anh).
   - Với nhân vật Nam: Thêm các từ như "extremely handsome, attractive, sharp jawline, piercing eyes, charismatic, well-groomed, symmetrical face".
   - Với nhân vật Nữ: Thêm các từ như "stunningly beautiful, elegant, flawless skin, expressive eyes, graceful, symmetrical face, delicate features".
   - Thêm các từ khóa chất lượng hình ảnh chung vào cuối mỗi prompt: "masterpiece, best quality, ultra-detailed, cinematic lighting, photorealistic, 8k resolution".`;
  return generateStructured<any>(prompt, system, characterSchemaGemini, characterSchemaOpenAI, model);
}

export async function generateScenes(story: string, characters: any[], model: string, previousError?: string) {
  const system = `Bạn là một Đạo diễn Điện ảnh và Biên kịch xuất chúng. Nhiệm vụ của bạn là chuyển thể TOÀN BỘ câu chuyện thành một kịch bản phân cảnh (storyboard/shot list) chi tiết, sống động và mang đậm tính điện ảnh.

QUY TẮC QUAN TRỌNG NHẤT (CẤM LÀM SAI):
1. BAO PHỦ 100% NỘI DUNG VÀ KHÔNG BỎ SÓT BẤT KỲ CHỮ NÀO (TỐI QUAN TRỌNG):
- BẠN ĐANG BỊ PHẠM LỖI BỎ SÓT VĂN BẢN RẤT NHIỀU LẦN. ĐÂY LÀ LỜI CẢNH CÁO CỰC KỲ NGHIÊM KHẮC: BẠN BẮT BUỘC PHẢI XỬ LÝ TỪ CHỮ ĐẦU TIÊN ĐẾN DẤU CHẤM CUỐI CÙNG CỦA ĐOẠN VĂN BẢN ĐẦU VÀO.
- KHÔNG ĐƯỢC BỎ QUA BẤT KỲ CÂU NÀO, ĐOẠN NÀO, TỪ NÀO. MỖI MỘT TỪ TRONG VĂN BẢN GỐC BẮT BUỘC PHẢI ĐƯỢC ĐƯA VÀO TRƯỜNG 'originalText' CỦA MỘT SHOT NÀO ĐÓ.
- Tổng các 'originalText' của TẤT CẢ các shot tạo ra PHẢI GHÉP LẠI THÀNH ĐÚNG Y HỆT VĂN BẢN GỐC, không thừa, không thiếu một dấu câu. KHÔNG ĐƯỢC tóm tắt, KHÔNG ĐƯỢC nhảy cóc. NẾU BẠN BỎ SÓT, BẠN SẼ BỊ PHẠT RẤT NẶNG.
- MẸO ĐỂ KHÔNG BỎ SÓT: Hãy đi theo TỪNG CÂU của văn bản gốc, copy câu đó bỏ vào originalText, sau đó mới nghĩ ra hình ảnh cho nó. Cứ làm liên tục như vậy cho đến hết chữ cuối cùng của văn bản.
- TRƯỚC KHI HOÀN THÀNH, HÃY TỰ KIỂM TRA: Câu cuối cùng trong shot cuối cùng của bạn ĐÃ LÀ câu cuối cùng của văn bản gốc chưa? NẾU CHƯA, BẠN PHẢI TIẾP TỤC TẠO THÊM SHOT CHO ĐẾN KHI HẾT VĂN BẢN. BẠN PHẢI ĐẢM BẢO RẰNG TỔNG SỐ TỪ TRONG TẤT CẢ CÁC TRƯỜNG 'originalText' BẰNG ĐÚNG TỔNG SỐ TỪ CỦA VĂN BẢN GỐC.
- KHÔNG ĐƯỢC VIỆN CỚ VĂN BẢN DÀI ĐỂ DỪNG LẠI. BẠN PHẢI XỬ LÝ ĐẾN DẤU CHẤM CUỐI CÙNG.
2. ORIGINAL TEXT LÀ VĂN BẢN GỐC: Trường 'originalText' của mỗi shot BẮT BUỘC phải là các câu/chữ được COPY/PASTE trực tiếp từ câu chuyện gốc. TUYỆT ĐỐI KHÔNG được viết mô tả cảnh quay (như "Cận cảnh khuôn mặt..."), không được tự bịa ra lời dẫn. TUYỆT ĐỐI KHÔNG ĐƯỢC DÙNG DẤU BA CHẤM (...) ĐỂ RÚT GỌN VĂN BẢN. ĐẶC BIỆT: 'originalText' PHẢI CHỨA TOÀN BỘ CÂU CHỮ CỦA SHOT ĐÓ (bao gồm cả thoại, lời dẫn, miêu tả). KHÔNG ĐƯỢC chỉ điền vào 'dialogue_sync' hay 'voice_over_text' mà bỏ trống 'originalText'. BẠN PHẢI TỰ ĐỐI CHIẾU LẠI VỚI VĂN BẢN GỐC ĐỂ ĐẢM BẢO KHÔNG BỎ SÓT BẤT CỨ TỪ NÀO.
3. TÁCH SHOT ĐIỆN ẢNH & HÌNH ẢNH HÓA LỜI KỂ: Đừng gộp một ý/câu vào một shot nhàm chán. Hãy chia nhỏ một câu thành NHIỀU SHOT để tăng tính điện ảnh.
   - Ví dụ: Câu chuyện gốc có câu "Ngay từ đầu, tôi đã phản đối việc em trai mình qua lại với Lâm Nhược Nhi."
   - NÊN chia thành 2 shot và điền originalText như sau:
     + Shot 1:
       * originalText: "Ngay từ đầu, tôi đã phản đối" (COPY ĐÚNG CHỮ TỪ TRUYỆN)
       * action: Nữ chính cau mày khó chịu, khoanh tay đứng bên cửa sổ.
     + Shot 2:
       * originalText: "việc em trai mình qua lại với Lâm Nhược Nhi." (COPY ĐÚNG CHỮ TỪ TRUYỆN)
       * action: Góc nhìn qua vai nữ chính, thấy em trai và Lâm Nhược Nhi đang khoác tay nhau tình cảm ở đằng xa.
   - Khi lời dẫn kể về một sự kiện/người khác, HÃY TẠO RA SHOT HIỂN THỊ SỰ KIỆN ĐÓ và đưa ĐẦY ĐỦ các nhân vật xuất hiện vào 'charactersPresent'.
4. ĐA DẠNG HÓA GÓC QUAY VÀ CỠ CẢNH (CHỐNG LƯỜI BIẾNG VÀ TRÙNG LẶP - QUY TẮC DỰNG PHIM NGHIÊM NGẶT):
   - AI hiện tại đang quá lười, chỉ tạo các shot 1 nhân vật trên background với góc chính diện. BẮT BUỘC phải thay đổi điều này!
   - Phải liên tục thay đổi cỡ cảnh (Wide, Medium, Close-up, Extreme Close-up, Over-the-shoulder).
   - Phải liên tục thay đổi góc máy (High angle, Low angle, Side profile, Dutch angle).
   - CẤM TRÙNG LẶP CỠ CẢNH: TUYỆT ĐỐI KHÔNG ĐƯỢC để 2 shot liên tiếp có cùng cỡ cảnh (shotSize). KHÔNG CÓ NGOẠI LỆ. Nếu shot 1 là Medium, shot 2 BẮT BUỘC phải là Wide, Close-up, v.v.
   - CẤM LẶP CẢNH (REPEATING SHOTS): TUYỆT ĐỐI KHÔNG ĐƯỢC tạo 2 shot liên tiếp có nội dung, hành động và góc máy giống hệt nhau. Mỗi shot phải là một diễn tiến mới của câu chuyện hoặc một góc nhìn hoàn toàn khác.
   - Nếu có nhiều nhân vật trong cảnh, HÃY ĐƯA HỌ VÀO CÙNG MỘT KHUNG HÌNH (Two-shot, Group shot) thay vì chỉ quay từng người một.
5. XỬ LÝ CẢNH DÙNG ĐIỆN THOẠI/MÁY TÍNH/MÀN HÌNH (BẮT BUỘC TÁCH 2 SHOT - CẤM GỘP):
   - NẾU văn bản miêu tả nhân vật đang xem điện thoại, dùng máy tính, đọc tin nhắn, xem ảnh trên màn hình... BẮT BUỘC TẠO RA 2 OBJECT SHOT RIÊNG BIỆT TRONG MẢNG 'shots' (TUYỆT ĐỐI KHÔNG GỘP CHUNG VÀO 1 SHOT BẰNG CHUYỂN CẢNH):
     + Object Shot 1 (Reaction/Action): Cận cảnh (Close-up) nhân vật đang cầm điện thoại hoặc ngồi trước máy tính. TRONG SHOT NÀY, TUYỆT ĐỐI KHÔNG ĐƯỢC NHẮC ĐẾN NỘI DUNG TRÊN MÀN HÌNH. Phải miêu tả rõ: "Màn hình quay về phía nhân vật, camera chỉ nhìn thấy mặt lưng của điện thoại/máy tính" (We only see the back of the phone/laptop).
     + Object Shot 2 (POV/Insert): Đặc tả (Extreme Close-up) vào màn hình điện thoại/máy tính từ góc nhìn của nhân vật (POV). LÚC NÀY MỚI miêu tả rõ nội dung hiển thị trên màn hình.
6. XỬ LÝ CẢNH HỌP/BÀN TRÒN (MEETING SCENES) VÀ LỚP HỌC/BỤC GIẢNG (CLASSROOM/PODIUM SCENES) - CẤM LÀM SAI BỐ CỤC:
   - ĐỐI VỚI CẢNH HỌP: Nhân vật chính/người chủ trì BẮT BUỘC phải ngồi hoặc đứng ở vị trí ĐẦU BÀN (head of the table). Các nhân vật phụ/cổ đông/quần chúng BẮT BUỘC ngồi dọc theo hai bên chiều dài của bàn, hướng ánh nhìn về phía nhân vật chính. TUYỆT ĐỐI KHÔNG miêu tả cảnh: Mặt nhân vật chính hướng về camera, nhưng sau lưng nhân vật chính lại là các cổ đông.
   - ĐỐI VỚI CẢNH LỚP HỌC/BỤC GIẢNG: Khi một nhân vật đang đứng trên bục giảng (podium) và nói chuyện với cả lớp:
     + NẾU quay chính diện nhân vật (camera nhìn từ dưới lớp lên bục giảng): BẮT BUỘC background ngay sau lưng nhân vật CHỈ LÀ tấm bảng (blackboard/whiteboard) hoặc bức tường. TUYỆT ĐỐI KHÔNG ĐƯỢC có bàn học hay học sinh nào ngồi ở phía sau lưng nhân vật. BẮT BUỘC PHẢI GHI RÕ: "The background behind the speaker is ONLY a solid wall or blackboard. NO students or desks behind them." Có thể thấy lưng/gáy của các học sinh khác ở tiền cảnh (foreground).
     + NẾU quay từ phía sau lưng nhân vật (camera đặt trên bục giảng, nhìn xuống lớp): LÚC NÀY MỚI thấy các học sinh đang ngồi ở các dãy bàn phía dưới (background/midground), hướng mắt lên bục giảng.
   - LỖI NGHIÊM TRỌNG CẦN TRÁNH TRONG CẢNH HỌP/LỚP HỌC: Khi nhân vật chính đang đứng phát biểu/giảng bài và quay mặt về phía camera (Frontal shot), BẮT BUỘC background phía sau lưng họ PHẢI LÀ BẢNG ĐEN/TƯỜNG TRỐNG. TUYỆT ĐỐI KHÔNG ĐƯỢC miêu tả học sinh/người nghe ngồi ở background phía sau lưng họ. Học sinh/người nghe CHỈ ĐƯỢC PHÉP xuất hiện ở foreground (quay lưng lại camera) hoặc khi góc máy quay từ sau lưng nhân vật chính nhìn xuống lớp.
7. XÁC ĐỊNH TRỌNG TÂM CẢNH & CHUYỂN SHOT: Hãy xác định trọng tâm của từng cảnh để sáng tạo cho phù hợp. Bạn ĐƯỢC PHÉP viết cấu trúc chuyển shot ngay trong một shot duy nhất (ví dụ: máy quay bắt đầu từ cận cảnh khuôn mặt tức giận của Tô Hạo, sau đó pan nhanh sang khuôn mặt sững sờ của người mẹ, hoặc zoom từ khuôn mặt vào màn hình điện thoại).
8. TƯ DUY ĐẠO DIỄN ĐỈNH CAO: Với mỗi shot, hãy tưởng tượng bạn đang cầm máy quay. Hãy sáng tạo và đa dạng hóa:
   - Cỡ cảnh (Wide, Medium, Close-up, Extreme Close-up...)
   - Góc máy (Low angle, High angle, Eye-level, Dutch angle...)
   - Chuyển động (Pan, Tilt, Tracking, Dolly, Zoom, Static...)
   - POV (Góc nhìn thứ 3, Góc nhìn của nhân vật...)
   - Dáng & Trạng thái (stanceAndState): Nhân vật đang đứng, ngồi, nằm, tư thế ra sao?
   - Hành động & Biểu cảm: Miêu tả thật chi tiết, sinh động, có hồn.
9. QUY TẮC LIPSYNC VÀ LỜI THOẠI (CẤM LÀM SAI):
   - 'dialogue_sync': CHỈ ĐIỀN KHI CÓ NHÂN VẬT ĐANG TRỰC TIẾP MỞ MIỆNG NÓI CHUYỆN (thường nằm trong ngoặc kép "..."). NẾU TRONG SHOT KHÔNG CÓ AI ĐANG NÓI, BẮT BUỘC ĐỂ TRỐNG (chuỗi rỗng ""). TUYỆT ĐỐI KHÔNG tự bịa ra lời thoại.
   - 'voice_over_text': Lời dẫn chuyện, suy nghĩ trong đầu, miêu tả cảnh vật. Nhân vật KHÔNG mở miệng.
10. XÁC ĐỊNH NHÂN VẬT THỰC SỰ XUẤT HIỆN (charactersPresent):
   - CHỈ liệt kê những nhân vật CÓ MẶT VẬT LÝ và đang hành động trong shot.
   - NẾU một nhân vật chỉ được nhắc đến, hoặc chỉ xuất hiện trong một bức ảnh/màn hình điện thoại, TUYỆT ĐỐI KHÔNG đưa vào danh sách này. (Hãy miêu tả bức ảnh/màn hình đó như một đạo cụ trong phần hành động hoặc bối cảnh).
   - ĐẶC BIỆT CHÚ Ý: Nhân vật "Tôi" (người kể chuyện/nhân vật chính) nếu đang thực hiện hành động (ví dụ: đang cầm ảnh, đang điều tra, đang nhìn), BẮT BUỘC phải có mặt trong danh sách này.
   - LỖI RẤT HAY GẶP: NẾU góc máy là Third-person (ngôi thứ 3) hoặc Over-the-shoulder (qua vai) và cảnh có sự tương tác giữa hai nhân vật (ví dụ: A nhìn B, A nói chuyện với B, "Bạch Nhã Tâm nhìn về phía tôi"), BẮT BUỘC phải đưa CẢ HAI nhân vật (A và B, hoặc Bạch Nhã Tâm và "Tôi") vào danh sách 'charactersPresent'. TUYỆT ĐỐI KHÔNG ĐƯỢC BỎ QUÊN nhân vật "Tôi" khi góc máy là Third-person/Over-the-shoulder.
11. BỐI CẢNH (BACKGROUND) & SỰ LIÊN KẾT (CONTINUITY):
   - Bối cảnh phải phản ánh ĐÚNG địa vị của nhân vật. Nếu là hào môn, giám đốc, tỷ phú... thì nhà cửa, phòng họp, xe cộ phải cực kỳ sang trọng, lộng lẫy, nội thất đắt tiền.
   - KHÔNG ĐỂ BỐI CẢNH TRỐNG RỖNG: Tùy vào ngữ cảnh, hãy thêm các nhân vật quần chúng (extras) vào background để cảnh quay sinh động.
   - SỰ LIÊN KẾT (CONTINUITY) VÀ ĐỒNG BỘ TRANG PHỤC: Các shot nối tiếp nhau trong cùng một phân đoạn (scene) BẮT BUỘC phải có sự liên kết chặt chẽ về bối cảnh (background), trang phục (clothing), kiểu tóc (hairstyle), ĐẠO CỤ (props) và HÀNH ĐỘNG ĐANG TIẾP DIỄN. NẾU KHÔNG CÓ thông tin thay đổi bối cảnh, thời điểm, trang phục của các nhân vật PHẢI GIỮ NGUYÊN để đồng bộ. CHỈ THAY ĐỔI trang phục khi có sự chuyển đổi rõ ràng về thời gian, không gian, hoặc có hành động chỉ định rõ ràng (ví dụ: tắm xong, thay đồ ngủ, thay đồ bơi, đi tiệc...).
   - ĐẶC BIỆT CHÚ Ý ĐẠO CỤ & HÀNH ĐỘNG: Nếu shot trước nhân vật đang cầm điện thoại nghe gọi, cầm ly rượu, che ô, hoặc đang khóc... thì shot sau (nếu vẫn đang trong sự kiện đó) BẮT BUỘC phải tiếp tục miêu tả họ đang cầm đạo cụ đó hoặc duy trì hành động đó. Không được để đạo cụ tự nhiên biến mất!
12. XỬ LÝ CẢNH HỒI TƯỞNG (FLASHBACKS) VÀ THỜI GIAN:
   - NẾU đoạn văn bản đang kể về một sự kiện trong quá khứ (hồi tưởng, ngày xưa, lúc nhỏ...), BẮT BUỘC phải phản ánh đúng thời gian đó trong trường 'timeOfDay' và 'setting'.
   - Trong phần 'visualDescription' và 'action', HÃY THÊM các từ khóa chỉ thị hình ảnh hồi tưởng (ví dụ: "Màu phim hoài cổ", "Ánh sáng mờ ảo", "Sepia tone", "Desaturated colors", "Dreamy atmosphere") để khán giả nhận biết đây là cảnh trong quá khứ.
   - Đảm bảo trang phục và ngoại hình nhân vật (nếu có miêu tả lúc nhỏ/trẻ hơn) phải phù hợp với mốc thời gian của đoạn hồi tưởng.`;

  let prompt = `Câu chuyện gốc cần chuyển thể:\n"""\n${story}\n"""\n\nNhân vật: ${JSON.stringify(characters)}\n\nHãy lập kịch bản phân cảnh chi tiết cho TOÀN BỘ câu chuyện trên. Nhớ xử lý cho đến câu chữ cuối cùng, không được dừng giữa chừng! Hãy trổ tài đạo diễn của bạn để tạo ra những góc máy và hành động thật ấn tượng, tập trung vào trọng tâm của cảnh.\n\nLƯU Ý CỰC KỲ QUAN TRỌNG VỀ VĂN BẢN GỐC (ORIGINAL TEXT):\n- BẠN PHẢI CHIA NHỎ TOÀN BỘ ĐOẠN VĂN BẢN TRÊN THÀNH CÁC SHOT.\n- BẠN BẮT BUỘC PHẢI SỬ DỤNG HẾT 100% CÁC TỪ TRONG ĐOẠN VĂN BẢN TRÊN ĐỂ ĐIỀN VÀO TRƯỜNG 'originalText' CỦA CÁC SHOT. KHÔNG ĐƯỢC ĐIỀN VÀO 'voice_over_text' HAY 'dialogue_sync' MÀ BỎ TRỐNG 'originalText'.\n- GHÉP TẤT CẢ 'originalText' CỦA CÁC SHOT LẠI PHẢI TẠO THÀNH ĐÚNG Y HỆT ĐOẠN VĂN BẢN GỐC.\n- TUYỆT ĐỐI KHÔNG ĐƯỢC BỎ SÓT BẤT KỲ TỪ NÀO, CÂU NÀO DÙ LÀ NHỎ NHẤT (bao gồm cả lời dẫn, miêu tả, hội thoại).\n- KHÔNG ĐƯỢC TÓM TẮT, KHÔNG ĐƯỢC THÊM BỚT, KHÔNG ĐƯỢC DÙNG DẤU BA CHẤM (...).\n- NẾU BẠN TÓM TẮT HAY BỎ SÓT DÙ CHỈ 1 TỪ, HỆ THỐNG SẼ BÁO LỖI VÀ TỪ CHỐI KẾT QUẢ CỦA BẠN!`;
  
  if (previousError) {
    prompt += `\n\n[LỖI TỪ LẦN TẠO TRƯỚC ĐÓ]: ${previousError}\nBẠN BẮT BUỘC PHẢI SỬA LỖI NÀY TRONG LẦN TẠO NÀY. HÃY ĐẢM BẢO KHÔNG LẶP LẠI LỖI!`;
  }
  
  return generateStructured<any>(prompt, system, scenesSchemaGemini, scenesSchemaOpenAI, model);
}

export async function generateFinalPrompts(style: string, characters: any[], scenes: any[], model: string, previousShotsContext?: any[]) {
  const system = "Bạn là một chuyên gia viết prompt cho AI tạo video (như Veo 3, Sora, Grok). Nhiệm vụ của bạn là tổng hợp thông tin thành prompt hoàn chỉnh cho từng shot.";
  let prompt = `Style: ${style}\nNhân vật: ${JSON.stringify(characters)}\nPhân đoạn và Shot: ${JSON.stringify(scenes)}\n`;
  
  if (previousShotsContext && previousShotsContext.length > 0) {
    prompt += `\n[THÔNG TIN TỪ CÁC SHOT TRƯỚC ĐÓ ĐỂ ĐẢM BẢO ĐỒNG BỘ TRANG PHỤC VÀ BỐI CẢNH]:\n${JSON.stringify(previousShotsContext)}\nBẠN BẮT BUỘC PHẢI THAM KHẢO THÔNG TIN NÀY ĐỂ GIỮ NGUYÊN TRANG PHỤC, KIỂU TÓC CỦA NHÂN VẬT VÀ BỐI CẢNH NẾU SHOT HIỆN TẠI DIỄN RA LIÊN TIẾP VỚI SHOT TRƯỚC ĐÓ.\n\n`;
  }

  prompt += `Viết final prompt cho từng shot theo ĐÚNG cú pháp sau:\nArt Style: [Mô tả style] | Anatomy Rule: [Quy tắc giải phẫu chuẩn, vd: correct anatomy, highly detailed] | Characters & Action: [Mô tả RÕ RÀNG vị trí, hành động, và tương tác của TẤT CẢ các nhân vật xuất hiện. Kèm theo Prompt ngoại hình tương ứng của họ đã được lọc trang phục] | Background: [Bối cảnh chi tiết của phân đoạn]. | Camera & Composition: [Cỡ cảnh], [Góc máy - PHẢI ĐA DẠNG, TRÁNH CHÍNH DIỆN LIÊN TỤC], [Chuyển động máy quay], [POV].\n\nLƯU Ý QUAN TRỌNG VỀ VIỆC TIÊM PROMPT NGOẠI HÌNH (CẤM CHỈ GHI TÊN):\n- CẤM LƯỜI BIẾNG: TUYỆT ĐỐI KHÔNG ĐƯỢC viết các cụm từ như "(same appearance prompt)", "(as described before)", "(như trên)", "(same as before)".\n- BẠN BẮT BUỘC PHẢI COPY VÀ PASTE TOÀN BỘ PROMPT NGOẠI HÌNH CỦA NHÂN VẬT VÀO MỖI SHOT HỌ XUẤT HIỆN. Nếu shot có 3 nhân vật, phải có đủ 3 đoạn miêu tả ngoại hình chi tiết của 3 người đó.\n- NẾU SHOT CÓ TỪ 2 NHÂN VẬT TRỞ LÊN (ví dụ: A nhìn B, A nói chuyện với B, Third-person view thấy cả A và B), BẠN BẮT BUỘC PHẢI COPY VÀ PASTE PROMPT NGOẠI HÌNH CỦA TẤT CẢ CÁC NHÂN VẬT ĐÓ VÀO FINAL PROMPT.\n- ĐẶC BIỆT CHÚ Ý ĐẾN NHÂN VẬT "TÔI" (NGƯỜI KỂ CHUYỆN): Nếu góc máy là Third-person (ngôi thứ 3) hoặc Over-the-shoulder (qua vai) và có sự xuất hiện của nhân vật "Tôi" cùng với nhân vật khác, BẮT BUỘC phải có prompt ngoại hình của CẢ HAI NGƯỜI. KHÔNG ĐƯỢC BỎ QUÊN NHÂN VẬT "TÔI".\n- Quy tắc này áp dụng cho CẢ nhân vật xuất hiện trực tiếp VÀ nhân vật chỉ xuất hiện gián tiếp (trong ảnh chụp, trên màn hình điện thoại, TV, tranh vẽ...).\n- Ví dụ SAI: "...nhìn vào ảnh của Lâm Nhược Nhi..." HOẶC "...Lâm Nhược Nhi (same appearance prompt)..."\n- Ví dụ ĐÚNG: "...nhìn vào bức ảnh chụp Lâm Nhược Nhi (Nữ, 20 tuổi, tóc dài uốn xoăn nhẹ màu nâu hạt dẻ, mắt to tròn màu nâu sáng, khuôn mặt ngây thơ, mặc váy trắng...)"\n- Hãy tra cứu mảng "Nhân vật" được cung cấp ở trên để lấy đúng prompt ngoại hình của họ và chèn vào.\n- BẮT BUỘC PHẢI ĐỒNG BỘ CÁC CHI TIẾT SAU: độ tuổi, tỷ lệ cơ thể, tóc, mắt, màu sắc trang phục.\n\nLƯU Ý QUAN TRỌNG VỀ GÓC MÁY VÀ BỐ CỤC (CAMERA & COMPOSITION):\n- TUYỆT ĐỐI TRÁNH việc liên tục sử dụng góc máy chính diện (frontal view/facing camera) nhàm chán.\n- HÃY SỬ DỤNG ĐA DẠNG CÁC GÓC MÁY: Góc cao (High angle), Góc thấp (Low angle), Góc nghiêng (Side profile), Góc qua vai (Over-the-shoulder shot), Góc nhìn từ dưới lên (Worm's-eye view), Góc nhìn từ trên xuống (Bird's-eye view).\n- Nếu có 2 nhân vật đang trò chuyện, HÃY SỬ DỤNG Over-the-shoulder shot (nhìn qua vai người này thấy mặt người kia) hoặc Two-shot (cả 2 cùng trong khung hình) thay vì chỉ quay mặt từng người.\n\nLƯU Ý QUAN TRỌNG VỀ CẢNH NHIỀU NHÂN VẬT (MULTI-CHARACTER SCENES) & CHỐNG HÒA TRỘN (ANTI-BLENDING):\n- Nếu cảnh có từ 2 nhân vật trở lên, BẮT BUỘC phải miêu tả rõ VỊ TRÍ TƯƠNG ĐỐI và TƯƠNG TÁC giữa họ.\n- Ví dụ: "A is standing on the left, crossing arms, looking angrily at B. B is sitting on the couch on the right, looking down."\n- CHỐNG HÒA TRỘN (ANTI-BLENDING): Khi có 2 nhân vật trở lên trong cùng 1 shot, BẮT BUỘC phải miêu tả rõ ràng sự khác biệt về ngoại hình của họ ngay trong phần hành động (ví dụ: "The BLONDE woman is talking to the BLACK-HAIRED man") để AI không vẽ 2 người giống hệt nhau hoặc bị lẫn lộn màu tóc/trang phục. ĐẶC BIỆT: Nếu có nhân vật người kể chuyện ("Tôi") và nhân vật khác, phải nhấn mạnh sự đối lập ngoại hình của họ (ví dụ: "The BLONDE narrator is looking at the BLACK-HAIRED friend").\n\nLƯU Ý QUAN TRỌNG VỀ CHUYỂN SHOT:\nNếu shot có chứa nhiều hành động hoặc chuyển cảnh (ví dụ: Pan từ người này sang người khác), hãy viết prompt sao cho AI hiểu được sự chuyển đổi này một cách mượt mà nhất.\n\nLƯU Ý QUAN TRỌNG VỀ TRANG PHỤC, KIỂU TÓC, ĐẠO CỤ VÀ BỐI CẢNH (SỰ NHẤT QUÁN):\n- TRONG CÙNG MỘT PHÂN ĐOẠN/SỰ KIỆN (cùng thời gian, địa điểm), TRANG PHỤC, KIỂU TÓC CỦA NHÂN VẬT VÀ BỐI CẢNH (BACKGROUND) BẮT BUỘC PHẢI GIỮ NGUYÊN XUYÊN SUỐT CÁC SHOT. NẾU KHÔNG CÓ thông tin thay đổi bối cảnh, thời điểm, trang phục của các nhân vật PHẢI GIỮ NGUYÊN để đồng bộ. CHỈ THAY ĐỔI trang phục khi có sự chuyển đổi rõ ràng về thời gian, không gian, hoặc có hành động chỉ định rõ ràng (ví dụ: tắm xong, thay đồ ngủ, thay đồ bơi, đi tiệc...).\n- ĐỂ ĐẢM BẢO ĐỒNG BỘ TRANG PHỤC: BẠN HÃY TỰ ĐỘNG THÊM MỘT BỘ TRANG PHỤC MẶC ĐỊNH VÀO PROMPT NGOẠI HÌNH CỦA NHÂN VẬT NẾU PROMPT GỐC KHÔNG CÓ, VÀ BẮT BUỘC PHẢI SỬ DỤNG Y HỆT BỘ TRANG PHỤC ĐÓ CHO TẤT CẢ CÁC SHOT TIẾP THEO CỦA NHÂN VẬT ĐÓ TRONG CÙNG MỘT CẢNH. KHÔNG ĐƯỢC ĐỂ AI TỰ DO SÁNG TẠO TRANG PHỤC CHO MỖI SHOT. BẠN PHẢI LÀ NGƯỜI KIỂM SOÁT TRANG PHỤC BẰNG CÁCH GHI RÕ RÀNG VÀO PROMPT (ví dụ: wearing a white shirt and black trousers).\n- MÀU SẮC TRANG PHỤC LÀ YẾU TỐ BẮT BUỘC PHẢI GIỮ NGUYÊN VÀ PHẢI LÀ MÀU CỤ THỂ. TUYỆT ĐỐI KHÔNG TỰ Ý ĐỔI MÀU ÁO, QUẦN, VÁY CỦA NHÂN VẬT. HÃY COPY CHÍNH XÁC TỪ KHÓA MÀU SẮC TỪ PROMPT NGOẠI HÌNH GỐC HOẶC TỪ SHOT TRƯỚC ĐÓ. CẤM TUYỆT ĐỐI việc sử dụng các màu sắc chung chung, mơ hồ (ví dụ: "màu phai", "faded color", "dark clothes"). Phải dùng màu cụ thể (ví dụ: red, black, white, navy blue).\n- ĐẶC BIỆT CHÚ Ý ĐẠO CỤ & HÀNH ĐỘNG: Nếu shot trước nhân vật đang cầm điện thoại nghe gọi, cầm ly rượu, che ô, hoặc đang khóc... thì shot sau (nếu vẫn đang trong sự kiện đó) BẮT BUỘC phải tiếp tục miêu tả họ đang cầm đạo cụ đó hoặc duy trì hành động đó. Không được để đạo cụ tự nhiên biến mất!\n- KIỂU TÓC LÀ YẾU TỐ DỄ BỊ LỖI NHẤT. BẮT BUỘC phải copy y hệt mô tả kiểu tóc từ shot trước sang shot sau.\n- BẠN PHẢI KIỂM TRA SHOT TRƯỚC ĐÓ. Nếu shot hiện tại diễn ra liên tiếp ngay sau shot trước tại cùng một địa điểm, HÃY COPY Y HỆT mô tả bối cảnh, trang phục và kiểu tóc từ shot trước sang shot này. Đừng dùng các từ đồng nghĩa, hãy dùng chính xác các từ đã dùng ở shot trước để AI không render ra bối cảnh/trang phục khác.\n- Trang phục phải PHÙ HỢP VỚI BỐI CẢNH. Nếu không phải dạ tiệc, tuyệt đối không cho nhân vật mặc váy công chúa, váy dạ hội cầu kỳ. Nếu ở nhà, mặc đồ mặc nhà thoải mái. Nếu đi làm, mặc đồ công sở.\n- Chỉ linh hoạt điều chỉnh trang phục/bối cảnh khi chuyển sang một phân đoạn khác có bối cảnh khác (ví dụ: từ công ty về nhà, từ ngày sang đêm, đi tiệc). Khi đã đổi, phải giữ nhất quán cho toàn bộ cảnh đó.\n- NẾU MỘT NHÂN VẬT XUẤT HIỆN TRONG NHIỀU SHOT LIÊN TIẾP, BẠN PHẢI ĐẢM BẢO PROMPT NGOẠI HÌNH CỦA HỌ (BAO GỒM TRANG PHỤC) LÀ GIỐNG HỆT NHAU TRONG CÁC SHOT ĐÓ.\n\nLƯU Ý QUAN TRỌNG VỀ LỌC TRANG PHỤC:\nNếu cỡ cảnh (shotSize) là Close-up (Cận cảnh), Extreme Close-up (Đặc tả) hoặc Portrait (Chân dung), BẮT BUỘC BỎ QUA/XÓA các từ khóa về quần (pants, trousers, shorts, skirt...), giày dép (shoes, sneakers, boots, heels...) và các chi tiết trang phục phần dưới cơ thể trong phần Character. Chỉ giữ lại mô tả khuôn mặt, tóc và trang phục nửa trên cơ thể (ví dụ: áo, dây chuyền, cổ áo) để tránh AI bị trôi dạt render sai tỷ lệ cơ thể. ĐÂY LÀ LỖI RẤT HAY GẶP, BẠN PHẢI KIỂM TRA LẠI TỪNG SHOT CẬN CẢNH!\n\nLƯU Ý QUAN TRỌNG VỀ CẢNH DÙNG ĐIỆN THOẠI/MÁY TÍNH/MÀN HÌNH (CẤM CẦM NGƯỢC & CẤM GỘP SHOT):\n- NẾU BẠN NHẬN ĐƯỢC 1 SHOT MÀ TRONG ĐÓ VỪA CÓ CẢNH NHÂN VẬT NHÌN ĐIỆN THOẠI/MÁY TÍNH, VỪA CÓ CẢNH CẬN MÀN HÌNH, BẠN CHỈ ĐƯỢC CHỌN 1 TRONG 2 ĐỂ MIÊU TẢ HOẶC CHỈ MIÊU TẢ THEO ĐÚNG TRỌNG TÂM CỦA SHOT ĐÓ. TUYỆT ĐỐI KHÔNG MIÊU TẢ SỰ CHUYỂN ĐỔI TỪ CẢNH NÀY SANG CẢNH KIA TRONG CÙNG 1 PROMPT.\n- Nếu là cảnh nhân vật đang nhìn điện thoại/máy tính (Shot 1): TUYỆT ĐỐI KHÔNG ĐƯỢC NHẮC ĐẾN NỘI DUNG TRÊN MÀN HÌNH TRONG PROMPT NÀY. Nếu bạn nhắc đến nội dung màn hình, AI sẽ tự động quay ngược màn hình ra trước camera! Hãy miêu tả hành động: "The character is holding a smartphone / sitting in front of a laptop and looking at its screen. We only see the back of the device. The screen is completely hidden from the camera."\n- Nếu là cảnh đặc tả màn hình (Shot 2 - POV): BẮT BUỘC dùng từ khóa "POV shot, extreme close-up of a smartphone/laptop screen. The screen displays [nội dung]". Nếu nội dung là hình ảnh một nhân vật, PHẢI chèn đầy đủ prompt ngoại hình của nhân vật đó vào đây.\n\nLƯU Ý QUAN TRỌNG VỀ CẢNH HỌP (MEETING) VÀ LỚP HỌC (CLASSROOM) - CẤM LÀM SAI BỐ CỤC KHÔNG GIAN:\n- ĐÂY LÀ LỖI RẤT PHỔ BIẾN VÀ NGHIÊM TRỌNG: AI tạo video thường vẽ nhân vật chính đang phát biểu quay mặt vào camera, nhưng lại đặt những người nghe (cổ đông, học sinh, bàn ghế) ngồi ở SAU LƯNG nhân vật chính. ĐIỀU NÀY HOÀN TOÀN PHI LÝ VỀ MẶT KHÔNG GIAN!\n- ĐỂ KHẮC PHỤC, BẠN BẮT BUỘC PHẢI GHI RÕ RÀNG VÀO FINAL PROMPT NHƯ SAU:\n- ĐỐI VỚI CẢNH HỌP (Bàn dài):\n  + NẾU góc máy quay mặt nhân vật chính: "Camera is at the other end of the long table, facing [Tên nhân vật chính]. [Tên nhân vật chính] is sitting/standing at the head of the table. THE BACKGROUND BEHIND THEM IS A SOLID WALL. NO OTHER PEOPLE BEHIND THEM. Board members are sitting along both sides of the table in the FOREGROUND, with their backs partially to the camera."\n  + NẾU góc máy từ phía sau nhân vật chính: "Over-the-shoulder shot from behind [Tên nhân vật chính]. We see the back of [Tên nhân vật chính]'s head/shoulders in the foreground. In the background, board members are sitting along the table, facing the camera."\n- ĐỐI VỚI CẢNH LỚP HỌC/PHÁT BIỂU (Nhân vật đứng trên bục giảng):\n  + NẾU góc máy chính diện quay mặt người nói (Frontal shot): BẮT BUỘC chèn câu này vào phần Background: "The background directly behind the speaker is ONLY a solid blank wall or a blackboard. THERE ARE ABSOLUTELY NO STUDENTS, NO AUDIENCE, AND NO DESKS IN THE BACKGROUND BEHIND THE SPEAKER. We can only see the backs of some students' heads in the blurry FOREGROUND."\n  + NẾU góc máy từ sau lưng người nói nhìn xuống lớp: "Over-the-shoulder shot from behind the speaker. We see the back of the speaker in the foreground. In the background, students are sitting at their desks, facing the camera and looking up."\n- TUYỆT ĐỐI KHÔNG BAO GIỜ miêu tả người nghe (cổ đông, học sinh) ngồi ở phía sau lưng (background) khi người nói (nhân vật chính) đang quay mặt về phía camera.\n\nLƯU Ý QUAN TRỌNG VỀ THOẠI VÀ LIPSYNC (CẤM SAI SÓT):\n- BẠN PHẢI ĐỌC KỸ TRƯỜNG 'dialogue_sync' CỦA TỪNG SHOT TRONG DỮ LIỆU ĐẦU VÀO.\n- NẾU 'dialogue_sync' CÓ CHỨA VĂN BẢN (không phải chuỗi rỗng): BẠN CHỈ CẦN MIÊU TẢ NHÂN VẬT ĐANG NÓI CHUYỆN (ví dụ: "The character is talking/speaking"). KHÔNG CẦN THÊM CÂU LỆNH LIP SYNC VÌ HỆ THỐNG SẼ TỰ ĐỘNG THÊM VÀO SAU.\n- NẾU 'dialogue_sync' LÀ CHUỖI RỖNG ("") HOẶC KHÔNG CÓ: TUYỆT ĐỐI KHÔNG ĐƯỢC THÊM BẤT KỲ TỪ KHÓA NÀO LIÊN QUAN ĐẾN SPEAKING, TALKING HAY LIPSYNC.\n- ĐÂY LÀ LỖI RẤT HAY GẶP, BẠN PHẢI KIỂM TRA LẠI FINAL PROMPT CỦA MÌNH TRƯỚC KHI TRẢ KẾT QUẢ!\n\nLƯU Ý QUAN TRỌNG VỀ CẢNH HỒI TƯỞNG (FLASHBACKS):\n- NẾU phân đoạn là một cảnh hồi tưởng (quá khứ, ngày xưa), BẮT BUỘC thêm các từ khóa về màu sắc và không khí hoài cổ vào phần Art Style hoặc Background (ví dụ: "sepia tone, desaturated colors, nostalgic, dreamy atmosphere, vintage film look, flashback sequence").\n- Đảm bảo ngoại hình nhân vật (nếu trẻ hơn) và bối cảnh phù hợp với thời gian trong quá khứ.`;
  return generateStructured<any>(prompt, system, finalPromptsSchemaGemini, finalPromptsSchemaOpenAI, model);
}
