import test from "node:test";
import assert from "node:assert/strict";
import { PDFDocument } from "pdf-lib";
import { mergePdfs, parseRanges, pickPages } from "../lib/pdf-tools.js";
import { chunkText } from "../lib/chunk.js";

// Each page gets its own width, so we can check the page order
async function makePdf(widths) {
  const doc = await PDFDocument.create();
  widths.forEach((w) => doc.addPage([w, 500]));
  return Buffer.from(await doc.save());
}

async function widthsOf(bytes) {
  const doc = await PDFDocument.load(bytes);
  return doc.getPages().map((p) => p.getWidth());
}

test("merge keeps the files in order", async () => {
  const merged = await mergePdfs([await makePdf([100, 101]), await makePdf([200])]);
  assert.deepEqual(await widthsOf(merged), [100, 101, 200]);
});

test("pickPages keeps only the chosen pages", async () => {
  const picked = await pickPages(await makePdf([101, 102, 103, 104, 105]), "1-2, 5");
  assert.deepEqual(await widthsOf(picked), [101, 102, 105]);
});

test("parseRanges rejects bad input", () => {
  for (const text of [undefined, "", "abc", "0", "6", "3-1", "1,,2", "-2"]) {
    assert.throws(() => parseRanges(text, 5), Error, `should reject ${text}`);
  }
});

test("parseRanges limits how many pages can be repeated", () => {
  assert.equal(parseRanges("1-500,1-500", 500).length, 1000);
  assert.throws(() => parseRanges("1-500,1-500,1", 500), /^Error: Pages must not/);
});

test("chunkText covers the whole text and respects the size", () => {
  const words = Array.from({ length: 1000 }, (_, i) => `word${i}`);
  const chunks = chunkText(words.join(" "));
  assert.ok(chunks.every((c) => c.length <= 1000));
  assert.ok(words.every((w) => chunks.some((c) => c.split(" ").includes(w))));
  assert.deepEqual(chunkText("  \n "), []);
});
