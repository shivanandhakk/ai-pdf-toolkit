import { Router } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import { writeFile, unlink, mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";
import { extractPages } from "../lib/pdf-extract.js";
import { indexDocument } from "../lib/indexer.js";
import { searchChunks } from "../lib/search.js";
import { answerFromChunks } from "../lib/answer.js";
import { summarizeDocument } from "../lib/summarize.js";
import { rewriteQuestion } from "../lib/rewrite.js";
import { aiLimiter } from "../middleware/rate-limit.js";
import { readStoredFile } from "../lib/storage.js";

const router = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const MAX_SIZE = 5 * 1024 * 1024;
const MAX_DOCUMENTS = 5;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
});

// Documents being indexed by this server right now
const activeJobs = new Set();

// Index in the background. The document's status shows the progress.
function startIndexing(id) {
  activeJobs.add(id);
  indexDocument({ id })
    .catch(async (err) => {
      console.error("Indexing failed:", err.message);
      await prisma.document
        .update({ where: { id }, data: { status: "index_failed" } })
        .catch(() => {});
    })
    .finally(() => activeJobs.delete(id));
}

router.post("/", requireAuth, upload.single("file"), async (req, res) => {
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded. Use the field name 'file'" });
    }

        const documentCount = await prisma.document.count({ where: { userId: req.userId } });
    if (documentCount >= MAX_DOCUMENTS) {
      return res.status(403).json({
        error: `You can keep up to ${MAX_DOCUMENTS} documents. Delete one to upload another.`,
      });
    }

    const header = file.buffer.subarray(0, 5).toString("latin1");
    if (header !== "%PDF-") {
      return res.status(400).json({ error: "File is not a valid PDF" });
    }

    let pageCount = null;
    let status = "uploaded";
    try {
      const pages = await extractPages(file.buffer);
      pageCount = pages.length;
      const totalChars = pages.reduce((sum, p) => sum + p.text.length, 0);
      status = totalChars > 0 ? "indexing" : "no_text";
    } catch (err) {
      console.error("Extraction failed:", err.message);
      status = "failed";
    }

    const document = await prisma.document.create({
      data: {
        userId: req.userId,
        originalName: path.basename(file.originalname).slice(0, 255),
        storedName: randomUUID() + ".pdf",
        sizeBytes: file.size,
        pageCount,
        status,
        file: { create: { data: file.buffer } },
      },
      select: {
        id: true,
        originalName: true,
        sizeBytes: true,
        pageCount: true,
        status: true,
        createdAt: true,
      },
    });

    if (status === "indexing") {
      startIndexing(document.id);
    }

    res.status(201).json(document);
  } catch (err) {
    console.error("Upload failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  try {
    const documents = await prisma.document.findMany({
      where: { userId: req.userId },
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        originalName: true,
        sizeBytes: true,
        pageCount: true,
        status: true,
        createdAt: true,
      },
    });
    res.json(documents);
  } catch (err) {
    console.error("List failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.delete("/:id", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    await prisma.document.delete({ where: { id: document.id } });

    res.json({ deleted: true });
  } catch (err) {
    console.error("Delete failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/:id/index", requireAuth, aiLimiter, async (req, res) => {  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (document.status === "no_text") {
      return res.status(400).json({ error: "This PDF has no readable text (it may need OCR)" });
    }

    if (document.status === "failed") {
      return res.status(400).json({ error: "This PDF could not be read" });
    }
    if (activeJobs.has(document.id)) {
      return res.status(409).json({ error: "This document is already being prepared" });
    }

    await prisma.document.update({
      where: { id: document.id },
      data: { status: "indexing" },
    });
    startIndexing(document.id);
    res.status(202).json({ id: document.id, status: "indexing" });
  } catch (err) {
    console.error("Index failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/:id/search", requireAuth, aiLimiter, async (req, res) => {  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const { query } = req.body;
    if (typeof query !== "string" || !query.trim() || query.length > 500) {
      return res.status(400).json({ error: "Send a question of 1 to 500 characters" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    const results = await searchChunks(document.id, query.trim(), 5);
    res.json({ results });
  } catch (err) {
    console.error("Search failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

// The latest conversation about a document, so a page reload keeps the chat
router.get("/:id/chat", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
      select: { id: true },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    const conversation = await prisma.conversation.findFirst({
      where: { documentId: document.id, userId: req.userId, messages: { some: {} } },
      orderBy: { id: "desc" },
      select: {
        id: true,
        messages: {
          orderBy: { id: "asc" },
          select: { role: true, content: true, sources: true },
        },
      },
    });

    res.json({
      conversationId: conversation?.id ?? null,
      messages: conversation?.messages ?? [],
    });
  } catch (err) {
    console.error("Chat history failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.post("/:id/chat", requireAuth, aiLimiter, async (req, res) => {  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const { question, conversationId } = req.body;
    if (typeof question !== "string" || !question.trim() || question.length > 500) {
      return res.status(400).json({ error: "Send a question of 1 to 500 characters" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }
    if (document.status !== "indexed") {
      return res.status(400).json({ error: "Document is not indexed yet" });
    }

    let conversation;
    if (conversationId !== undefined) {
      const convId = Number(conversationId);
      if (!Number.isInteger(convId)) {
        return res.status(400).json({ error: "Invalid conversation id" });
      }
      conversation = await prisma.conversation.findFirst({
        where: { id: convId, userId: req.userId, documentId: document.id },
      });
      if (!conversation) {
        return res.status(404).json({ error: "Conversation not found" });
      }
    } else {
      conversation = await prisma.conversation.create({
        data: { userId: req.userId, documentId: document.id },
      });
    }

        const cleanQuestion = question.trim();

    const previous = await prisma.message.findMany({
      where: { conversationId: conversation.id },
      orderBy: { id: "desc" },
      take: 6,
      select: { role: true, content: true },
    });
    const history = previous.reverse();

    const searchQuestion = await rewriteQuestion(cleanQuestion, history);
    const chunks = await searchChunks(document.id, searchQuestion, 5);
    const answer = await answerFromChunks(cleanQuestion, chunks, history);
    const sources = [...new Set(chunks.map((c) => c.pageNumber))].sort((a, b) => a - b);

    await prisma.message.createMany({
      data: [
        { conversationId: conversation.id, role: "user", content: cleanQuestion },
        { conversationId: conversation.id, role: "assistant", content: answer, sources },
      ],
    });

    res.json({ conversationId: conversation.id, answer, sources });
  } catch (err) {
    console.error("Chat failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(413).json({ error: "File too large (max 5 MB)" });
    }
    return res.status(400).json({ error: "Upload failed" });
  }
  next(err);
});

router.post("/:id/summary", requireAuth, aiLimiter, async (req, res) => {  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const length = req.body.length ?? "short";
    if (!["short", "detailed", "keypoints"].includes(length)) {
      return res.status(400).json({ error: "length must be short, detailed or keypoints" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    const summary = await summarizeDocument(document, length);
    if (!summary) {
      return res.status(400).json({ error: "This PDF has no readable text (it may need OCR)" });
    }

    res.json({ length, summary });
  } catch (err) {
    console.error("Summary failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.get("/:id/file", requireAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id)) {
      return res.status(400).json({ error: "Invalid document id" });
    }

    const document = await prisma.document.findFirst({
      where: { id, userId: req.userId },
      select: { id: true },
    });
    if (!document) {
      return res.status(404).json({ error: "Document not found" });
    }

    const data = await readStoredFile(document.id);
    if (!data) {
      return res.status(404).json({ error: "File not found" });
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader("Content-Disposition", `inline; filename="document-${document.id}.pdf"`);
    res.setHeader("X-Content-Type-Options", "nosniff");
    res.send(Buffer.from(data));
  } catch (err) {
    console.error("File failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});


export default router;