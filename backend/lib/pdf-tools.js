import { PDFDocument } from "pdf-lib";

// Join many PDFs into one. Takes a list of file bytes.
export async function mergePdfs(buffers) {
  const out = await PDFDocument.create();
  for (const buf of buffers) {
    const src = await PDFDocument.load(buf);
    const pages = await out.copyPages(src, src.getPageIndices());
    pages.forEach((p) => out.addPage(p));
  }
  return Buffer.from(await out.save());
}

const MAX_PICKED_PAGES = 1000;

// Turn text like "1-3,5" into page numbers [0,1,2,4] (0-based).
export function parseRanges(text, total) {
  if (typeof text !== "string" || !text.trim()) {
    throw new Error("Enter pages like 1-3,5");
  }
  const result = [];
  for (const part of text.split(",")) {
    const m = part.trim().match(/^(\d+)(?:-(\d+))?$/);
    if (!m) throw new Error("Bad page text. Use a format like 1-3,5");
    const a = Number(m[1]);
    const b = m[2] ? Number(m[2]) : a;
    if (a < 1 || b > total || a > b) {
      throw new Error(`Pages must be between 1 and ${total}`);
    }
    if (result.length + (b - a + 1) > MAX_PICKED_PAGES) {
      throw new Error(`Pages must not add up to more than ${MAX_PICKED_PAGES}`);
    }
    for (let i = a; i <= b; i++) result.push(i - 1);
  }
  return result;
}

// Make a new PDF that has only the chosen pages.
export async function pickPages(buffer, rangeText) {
  const src = await PDFDocument.load(buffer);
  const indexes = parseRanges(rangeText, src.getPageCount());
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, indexes);
  pages.forEach((p) => out.addPage(p));
  return Buffer.from(await out.save());
}
