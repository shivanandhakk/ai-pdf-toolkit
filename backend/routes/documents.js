import { Router } from "express";
import multer from "multer";
import { randomUUID } from "crypto";
import { writeFile, unlink, mkdir } from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const UPLOAD_DIR = path.join(__dirname, "..", "uploads");
const MAX_SIZE = 10 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 1 },
});

router.post("/", requireAuth, upload.single("file"), async (req, res) => {
  let savedPath = null;
  try {
    const file = req.file;
    if (!file) {
      return res.status(400).json({ error: "No file uploaded. Use the field name 'file'" });
    }

    const header = file.buffer.subarray(0, 5).toString("latin1");
    if (header !== "%PDF-") {
      return res.status(400).json({ error: "File is not a valid PDF" });
    }

    const storedName = randomUUID() + ".pdf";
    await mkdir(UPLOAD_DIR, { recursive: true });
    savedPath = path.join(UPLOAD_DIR, storedName);
    await writeFile(savedPath, file.buffer);

    const document = await prisma.document.create({
      data: {
        userId: req.userId,
        originalName: path.basename(file.originalname).slice(0, 255),
        storedName,
        sizeBytes: file.size,
      },
      select: { id: true, originalName: true, sizeBytes: true, status: true, createdAt: true },
    });

    res.status(201).json(document);
  } catch (err) {
    if (savedPath) {
      await unlink(savedPath).catch(() => {});
    }
    console.error("Upload failed:", err.message);
    res.status(500).json({ error: "Something went wrong" });
  }
});

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(413).json({ error: "File too large (max 10 MB)" });
    }
    return res.status(400).json({ error: "Upload failed" });
  }
  next(err);
});

export default router;