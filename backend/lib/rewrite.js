import { generateText } from "./gemini.js";

const RULES = `You rewrite a user's latest question so that it can be understood without the earlier conversation.
- Replace words like "it", "that" or "they" with what they refer to.
- If the question is already clear on its own, return it unchanged.
- Output only the question. No explanation.`;

export async function rewriteQuestion(question, history) {
  if (history.length === 0) return question;

  const conversation = history
    .map((m) => `${m.role === "user" ? "User" : "Assistant"}: ${m.content.slice(0, 600)}`)
    .join("\n");

  try {
    const result = await generateText(
      `Conversation:\n${conversation}\n\nLatest question: ${question}`,
      RULES
    );
    const rewritten = (result || "").trim();
    return rewritten && rewritten.length <= 500 ? rewritten : question;
  } catch {
    return question;
  }
}