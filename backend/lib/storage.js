import { prisma } from "./prisma.js";

export async function readStoredFile(documentId) {
  const row = await prisma.documentFile.findUnique({ where: { documentId } });
  return row ? row.data : null;
}