// Test merge and split against the running backend (http://localhost:4000).
// Uses a throwaway user and generated PDFs.
import { PDFDocument } from "pdf-lib";

const BASE = "http://localhost:4000";

async function makePdf(pages) {
  const doc = await PDFDocument.create();
  for (let i = 0; i < pages; i++) doc.addPage();
  return new Blob([await doc.save()], { type: "application/pdf" });
}

async function pageCount(res) {
  const bytes = new Uint8Array(await res.arrayBuffer());
  return (await PDFDocument.load(bytes)).getPageCount();
}

const email = `tools-test-${Date.now()}@example.com`;
const password = "TestPass12345";

let res = await fetch(`${BASE}/api/auth/register`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ name: "Tools Test", email, password }),
});
console.log("register:", res.status);

res = await fetch(`${BASE}/api/auth/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password }),
});
const { token } = await res.json();
console.log("login:", res.status, token ? "(token received)" : "(NO TOKEN)");
const auth = { Authorization: `Bearer ${token}` };

// 1. no token
res = await fetch(`${BASE}/api/tools/merge`, { method: "POST" });
console.log("merge without login (expect 401):", res.status);

// 2. merge 3 + 2 pages
let form = new FormData();
form.append("files", await makePdf(3), "a.pdf");
form.append("files", await makePdf(2), "b.pdf");
res = await fetch(`${BASE}/api/tools/merge`, { method: "POST", headers: auth, body: form });
console.log("merge 3+2 (expect 200, 5 pages):", res.status, res.ok ? await pageCount(res) + " pages" : await res.text());

// 3. merge with one file only
form = new FormData();
form.append("files", await makePdf(1), "a.pdf");
res = await fetch(`${BASE}/api/tools/merge`, { method: "POST", headers: auth, body: form });
console.log("merge 1 file (expect 400):", res.status);

// 4. fake PDF
form = new FormData();
form.append("files", new Blob(["hello"], { type: "application/pdf" }), "x.pdf");
form.append("files", await makePdf(1), "b.pdf");
res = await fetch(`${BASE}/api/tools/merge`, { method: "POST", headers: auth, body: form });
console.log("merge with fake pdf (expect 400):", res.status);

// 5. split
form = new FormData();
form.append("file", await makePdf(5), "five.pdf");
form.append("pages", "1-2,5");
res = await fetch(`${BASE}/api/tools/split`, { method: "POST", headers: auth, body: form });
console.log("split 1-2,5 (expect 200, 3 pages):", res.status, res.ok ? await pageCount(res) + " pages" : await res.text());

// 6. bad range
form = new FormData();
form.append("file", await makePdf(5), "five.pdf");
form.append("pages", "999");
res = await fetch(`${BASE}/api/tools/split`, { method: "POST", headers: auth, body: form });
console.log("split page 999 (expect 400):", res.status, (await res.json()).error);
