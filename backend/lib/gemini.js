import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = process.env.GEMINI_CHAT_MODEL || "gemini-3.5-flash-lite";

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function generateText(prompt, systemInstruction) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL,
        contents: prompt,
        config: { systemInstruction },
      });
      return response.text;
    } catch (err) {
      const busy = err.status === 503 || err.status === 429;
      if (!busy || attempt === 4) throw err;
      await sleep(attempt * 3000);
    }
  }
}