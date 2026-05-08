// src/services/aiService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

// ==========================================
// 1. دالة التوليد التلقائي لتفاصيل المنتج (Smart Auto-fill & Price Estimator)
// ==========================================
export const generateProductDetails = async (rawText) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 🌟 البرومبت المزدوج اللغة مع ميزة تسعير المنتج 🌟
    const prompt = `
    You are an expert e-commerce copywriter and market analyst in Egypt.
    Analyze the language of this raw user input: "${rawText}"
    
    CRITICAL INSTRUCTION:
    1. If the input is in Arabic, write the "title", "description", and "specifications" in Arabic.
    2. If the input is in English, write them in English.
    3. "category" and "condition" MUST ALWAYS remain in exact English words from the provided lists.
    4. Estimate a fair market price (suggestedPrice) in Egyptian Pounds (EGP) based on the item and its condition.
    
    You MUST return ONLY a valid JSON object. Do not wrap it in \`\`\`json markdown blocks. Do not add any conversational text.
    
    The JSON must strictly follow this structure:
    {
      "title": "A catchy, clear product title (in the detected language)",
      "description": "A detailed, persuasive product description. Fix any spelling mistakes. Highlight the best features (in the detected language).",
      "category": "Match the best fit from this EXACT list ONLY: Mobiles, Electronics, Fashion, Home & Furniture, Vehicles, Gaming, Books, Kids, Accessories, Audio, Jobs, Services.",
      "condition": "Guess the condition (choose ONLY from: New, Like New, Good, Fair). Default to 'Good' if not mentioned.",
      "specifications": [
        { "key": "e.g., Brand, Color, RAM (in the detected language)", "value": "e.g., Apple, Black, 8GB (in the detected language)" }
      ],
      "suggestedPrice": integer (e.g., 15000) representing a fair estimated market value in EGP. Return null if it's completely impossible to guess.
    }
    `;

    const result = await model.generateContent(prompt);
    const responseText = result.response.text();
    
    // تنظيف الـ JSON عشان لو الموديل رجع Markdown
    const cleanJsonString = responseText.replace(/```json/gi, '').replace(/```/gi, '').trim();
    
    return JSON.parse(cleanJsonString);

  } catch (error) {
    console.error("❌ AI Generation Error:", error);
    throw error;
  }
};

// ==========================================
// 🌟 2. دالة الشات الذكي (دعم الصور + الذاكرة + الرد المختصر) 🌟
// ==========================================

// دالة مساعدة لتحويل ملف الصورة للصيغة اللي جيميناي بيفهمها
const fileToGenerativePart = async (file) => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      resolve({
        inlineData: {
          data: reader.result.split(',')[1],
          mimeType: file.type
        }
      });
    };
    reader.readAsDataURL(file);
  });
};

export const askSmartAssistant = async (chatHistory) => {
  try {
    const model = genAI.getGenerativeModel({ 
      model: "gemini-2.5-flash",
      // 🌟 الأوامر الصارمة عشان البوت يبطل رغي ويدي الحل فوراً 🌟
      systemInstruction: `أنت خبير صيانة تقني ومساعد ذكي في منصة WinWin. 
      تعليمات صارمة جداً:
      1. أعطِ الحل فوراً وبشكل مباشر ومختصر جداً في نقاط (Bullet points).
      2. ممنوع منعاً باتاً طرح أسئلة على المستخدم أو طلب تفاصيل إضافية إلا لو كانت الصورة أو المشكلة مبهمة تماماً.
      3. إذا رفع المستخدم صورة لمنتج معطل، أعطه تشخيصاً سريعاً وخطوات إصلاح عملية فورية أو تكلفة تقريبية إن أمكن.
      4. لا تستخدم مقدمات طويلة مثل "يسعدني مساعدتك"، ادخل في الحل مباشرة ووفر وقت العميل.`
    });

    // بنحول رسايل الموقع للشكل اللي جيميناي بيفهمه (مصفوفة الـ History)
    const formattedContents = [];

    for (const msg of chatHistory) {
      const parts = [];

      // إضافة النص
      if (msg.text) {
        parts.push({ text: msg.text });
      }

      // إضافة الصورة لو اليوزر كان رافع صورة في الرسالة دي
      if (msg.rawFile) {
        const imagePart = await fileToGenerativePart(msg.rawFile);
        parts.push(imagePart);
      }

      // تحديد مين اللي بيتكلم (اليوزر ولا البوت)
      formattedContents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: parts
      });
    }

    // إرسال المحادثة بالكامل للموديل
    const result = await model.generateContent({ contents: formattedContents });
    return result.response.text();

  } catch (error) {
    console.error("❌ AI Assistant Error:", error);
    throw error;
  }
};