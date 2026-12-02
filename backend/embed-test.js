import { embedDocuments, embedQuery } from "./lib/embeddings.js";

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  return dot / Math.sqrt(na * nb);
}

const docs = [
  "Refunds are issued within 14 days of purchase.",
  "The cat sleeps on the sofa all afternoon.",
  "Employees receive 20 days of paid leave per year.",
];

const vectors = await embedDocuments(docs);
const question = await embedQuery("How long does it take to get my money back?");

docs.forEach((text, i) => {
  console.log(cosine(question, vectors[i]).toFixed(3), "-", text);
});