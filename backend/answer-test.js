import { searchChunks } from "./lib/search.js";
import { answerFromChunks } from "./lib/answer.js";
import { prisma } from "./lib/prisma.js";

const question = process.argv[2];
const chunks = await searchChunks(3, question, 5);
const answer = await answerFromChunks(question, chunks);

console.log("Pages used for context:", chunks.map((c) => c.pageNumber).join(", "));
console.log("\nAnswer:\n" + answer);

await prisma.$disconnect();