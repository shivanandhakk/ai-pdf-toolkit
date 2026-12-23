import express from "express";
import multer from "multer";
import { requireAuth } from "../middleware/auth.js";
import { mergePdfs, pickPages } from "../lib/pdf-tools.js";

const router = express.Router();
const MAX_SIZE = 5 * 1024 * 1024;

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_SIZE, files: 5 },
});

function isPdf(file) {
  return file.buffer.subarray(0, 5).toString() === "%PDF-";
}

function sendPdf(res, bytes, name) {
  res.set({
    "Content-Type": "application/pdf",
    "Content-Disposition": `attachment; filename="${name}"`,
    "X-Content-Type-Options": "nosniff",
  });
  res.send(bytes);
}

router.post("/merge", requireAuth, upload.array("files", 5), async (req, res) => {
  try {
    const files = req.files || [];
    if (files.length < 2) {
      return res.status(400).json({ error: "Choose at least 2 PDFs" });
    }
    if (!files.every(isPdf)) {
      return res.status(400).json({ error: "All files must be real PDFs" });
    }
    const bytes = await mergePdfs(files.map((f) => f.buffer));
    sendPdf(res, bytes, "merged.pdf");
  } catch (err) {
    console.error(err);
    res.status(400).json({ error: "Could not read one of the PDFs. It may be locked." });
  }
});

router.post("/split", requireAuth, upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: "Choose a PDF" });
    if (!isPdf(req.file)) {
      return res.status(400).json({ error: "File must be a real PDF" });
    }
    const bytes = await pickPages(req.file.buffer, req.body.pages);
    sendPdf(res, bytes, "pages.pdf");
  } catch (err) {
    const known =
      err.message.startsWith("Pages must") ||
      err.message.startsWith("Bad page") ||
      err.message.startsWith("Enter pages");
    if (!known) console.error(err);
    res.status(400).json({
      error: known ? err.message : "Could not read the PDF. It may be locked.",
    });
  }
});

router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    const msg =
      err.code === "LIMIT_FILE_SIZE" ? "File too large (max 5 MB)" : "Too many files (max 5)";
    return res.status(400).json({ error: msg });
  }
  next(err);
});

export default router;
