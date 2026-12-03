import { prisma } from "./prisma.js";
import { embedQuery } from "./embeddings.js";

export async function searchChunks(documentId, question, limit = 5) {
  const vector = JSON.stringify(await embedQuery(question));
  const rows = await prisma.$queryRaw`
    SELECT "pageNumber", "content", 1 - ("embedding" <=> ${vector}::vector) AS score
    FROM "Chunk"
    WHERE "documentId" = ${documentId} AND "embedding" IS NOT NULL
    ORDER BY "embedding" <=> ${vector}::vector
    LIMIT ${limit}
  `;
  return rows;
}