import { extractPages } from "./lib/pdf-extract.js";

const file = process.argv[2];
const pages = await extractPages(file);

console.log("Pages:", pages.length);
for (const p of pages.slice(0, 2)) {
  console.log("--- Page", p.pageNumber, "(" + p.text.length + " characters) ---");
  console.log(p.text.slice(0, 200));
}