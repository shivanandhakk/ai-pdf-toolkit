import { extractPages } from "./lib/pdf-extract.js";
import { chunkText } from "./lib/chunk.js";

const pages = await extractPages(process.argv[2]);

const chunks = [];
for (const page of pages) {
  for (const content of chunkText(page.text)) {
    chunks.push({ pageNumber: page.pageNumber, chunkIndex: chunks.length, content });
  }
}

console.log("Pages:", pages.length, "Chunks:", chunks.length);
for (const c of chunks.slice(0, 3)) {
  console.log("--- chunk", c.chunkIndex, "page", c.pageNumber, "(" + c.content.length + " chars) ---");
  console.log(c.content.slice(0, 150));
}