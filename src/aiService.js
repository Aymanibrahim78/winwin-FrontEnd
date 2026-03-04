// src/services/aiService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(apiKey);

export const generateProductDetails = async (rawText) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    // 🌟 البرومبت الجديد المزدوج اللغة (Bilingual Prompt) 🌟
    const prompt = `
    You are an expert e-commerce copywriter.
    Analyze the language of this raw user input: "${rawText}"
    
    CRITICAL INSTRUCTION:
    1. If the input is in Arabic, write the "title", "description", and "specifications" in Arabic.
    2. If the input is in English, write them in English.
    3. However, "category" and "condition" MUST ALWAYS remain in exact English words from the provided lists.
    
    You MUST return ONLY a valid JSON object. Do not wrap it in \`\`\`json markdown blocks. Do not add any conversational text.
    
    The JSON must strictly follow this structure:
    {
      "title": "A catchy, clear product title (in the detected language)",
      "description": "A detailed, persuasive product description. Fix any spelling mistakes. Highlight the best features (in the detected language).",
      "category": "Match the best fit from this EXACT list ONLY: Mobiles, Electronics, Fashion, Home & Furniture, Vehicles, Gaming, Books, Kids, Accessories, Audio, Jobs, Services.",
      "condition": "Guess the condition (choose ONLY from: New, Like New, Good, Fair). Default to 'Good' if not mentioned.",
      "specifications": [
        { "key": "e.g., Brand, Color, RAM (in the detected language)", "value": "e.g., Apple, Black, 8GB (in the detected language)" }
      ]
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