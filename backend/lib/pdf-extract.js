import { readFile } from "fs/promises";
import path from "path";
import { fileURLToPath, pathToFileURL } from "url";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PDFJS_DIR = path.join(__dirname, "..", "node_modules", "pdfjs-dist");

const standardFontDataUrl = pathToFileURL(path.join(PDFJS_DIR, "standard_fonts") + path.sep).href;
const cMapUrl = pathToFileURL(path.join(PDFJS_DIR, "cmaps") + path.sep).href;

export async function extractPages(input) {
  const bytes = typeof input === "string" ? await readFile(input) : input;
  const data = new Uint8Array(bytes);
    const loadingTask = getDocument({
    data,
    standardFontDataUrl,
    cMapUrl,
    cMapPacked: true,
  });
  const pdf = await loadingTask.promise;

  const pages = [];
  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const text = content.items
      .filter((item) => "str" in item)
      .map((item) => item.str + (item.hasEOL ? "\n" : " "))
      .join("")
      .trim();
    pages.push({ pageNumber: i, text });
  }

  await loadingTask.destroy();
  return pages;
}