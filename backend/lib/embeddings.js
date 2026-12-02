import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
const MODEL = "gemini-embedding-001";
const BATCH_SIZE = 20;

async function embedBatch(texts, taskType) {
  const response = await ai.models.embedContent({
    model: MODEL,
    contents: texts,
    config: { outputDimensionality: 1536, taskType },
  });
  return response.embeddings.map((e) => e.values);
}

export async function embedDocuments(texts) {
  const all = [];
  for (let i = 0; i < texts.length; i += BATCH_SIZE) {
    const batch = texts.slice(i, i + BATCH_SIZE);
    all.push(...(await embedBatch(batch, "RETRIEVAL_DOCUMENT")));
    if (i + BATCH_SIZE < texts.length) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  }
  return all;
}

export async function embedQuery(text) {
  const [vector] = await embedBatch([text], "RETRIEVAL_QUERY");
  return vector;
}