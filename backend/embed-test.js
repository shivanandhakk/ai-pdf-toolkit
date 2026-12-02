import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

const response = await ai.models.embedContent({
  model: "gemini-embedding-001",
  contents: "Hello world",
  config: { outputDimensionality: 1536 },
});

const numbers = response.embeddings[0].values;
console.log("Numbers in the embedding:", numbers.length);
console.log("First 5 numbers:", numbers.slice(0, 5));