import path from "path";
import { fileURLToPath } from "url";
import { prisma } from "./prisma.js";
import { extractPages } from "./pdf-extract.js";
import { chunkText } from "./chunk.js";
import { embedDocuments } from "./embeddings.js";
import { readStoredFile } from "./storage.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");

export async function indexDocument(document) {
    const data = await readStoredFile(document.id);
  if (!data) throw new Error("File data not found");
  const pages = await extractPages(data);
  
  const chunks = [];
  for (const page of pages) {
    for (const content of chunkText(page.text)) {
      chunks.push({
        pageNumber: page.pageNumber,
        chunkIndex: chunks.length,
        content: content.replace(/\u0000/g, ""),
      });
    }
  }
  if (chunks.length === 0) {
    throw new Error("No text found in document");
  }

  const vectors = await embedDocuments(chunks.map((c) => c.content));

  await prisma.chunk.deleteMany({ where: { documentId: document.id } });

  for (let i = 0; i < chunks.length; i++) {
    const c = chunks[i];
    const vector = JSON.stringify(vectors[i]);
    await prisma.$executeRaw`
      INSERT INTO "Chunk" ("documentId", "pageNumber", "chunkIndex", "content", "embedding")
      VALUES (${document.id}, ${c.pageNumber}, ${c.chunkIndex}, ${c.content}, ${vector}::vector)
    `;
  }

  await prisma.document.update({
    where: { id: document.id },
    data: { status: "indexed", pageCount: pages.length },
  });

  return chunks.length;
}