import { PDFDocument } from "pdf-lib";
import { mergePdfs, pickPages } from "/sessions/rcw-01jrqf7soxgvoi8qvxyyfewx/mnt/ai-pdf-toolkit/backend/lib/pdf-tools.js";
async function make(n){const d=await PDFDocument.create();for(let i=0;i<n;i++)d.addPage();return Buffer.from(await d.save());}
const a=await make(3), b=await make(2);
const m=await mergePdfs([a,b]);
console.log("merged pages:",(await PDFDocument.load(m)).getPageCount());
const p=await pickPages(m,"1-2,5");
console.log("picked pages:",(await PDFDocument.load(p)).getPageCount());
try{await pickPages(m,"9")}catch(e){console.log("bad range:",e.message)}
