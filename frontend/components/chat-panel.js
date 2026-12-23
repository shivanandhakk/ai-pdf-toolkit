"use client";

import { useEffect, useRef, useState } from "react";
import { Bot, LoaderCircle, Plus, SendHorizontal } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import FormMessage from "@/components/form-message";
import FormattedText from "@/components/formatted-text";

const SUGGESTIONS = [
  "What is this document about?",
  "List the main points",
  "Are there any dates or deadlines?",
];

export default function ChatPanel({ documentId }) {
  const [messages, setMessages] = useState([]);
  const [conversationId, setConversationId] = useState(null);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [restoring, setRestoring] = useState(true);
  const listRef = useRef(null);

  // Bring back the last conversation about this document
  useEffect(() => {
    let cancelled = false;
    api(`/api/documents/${documentId}/chat`)
      .then((data) => {
        if (cancelled) return;
        setConversationId(data.conversationId);
        setMessages(data.messages);
      })
      .catch(() => {
        if (!cancelled) setError("Could not load your earlier chat. You can still ask questions.");
      })
      .finally(() => {
        if (!cancelled) setRestoring(false);
      });
    return () => {
      cancelled = true;
    };
  }, [documentId]);

  function startNewChat() {
    setMessages([]);
    setConversationId(null);
    setError("");
  }

  // Scroll only the message list (not the whole page) to the newest message
  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function ask(text) {
    text = text.trim();
    if (!text || loading || restoring) return;

    setError("");
    setQuestion("");
    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setLoading(true);

    try {
      const body = { question: text };
      if (conversationId) body.conversationId = conversationId;

      const data = await api(`/api/documents/${documentId}/chat`, {
        method: "POST",
        body,
      });

      setConversationId(data.conversationId);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.answer, sources: data.sources },
      ]);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    ask(question);
  }

  if (restoring) {
    return (
      <div className="grid h-[65vh] place-items-center text-muted-foreground">
        <LoaderCircle className="size-6 animate-spin" aria-label="Loading chat" />
      </div>
    );
  }

  return (
    <div className="flex h-[65vh] flex-col">
      {messages.length > 0 && (
        <div className="mb-2 flex justify-end">
          <Button variant="ghost" size="sm" onClick={startNewChat} disabled={loading}>
            <Plus />
            New chat
          </Button>
        </div>
      )}
      <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto pr-1">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center">
            <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Bot className="size-6" />
            </span>
            <p className="mt-3 font-medium">Ask anything about this PDF</p>
            <p className="mt-1 text-sm text-muted-foreground">Try one of these:</p>
            <div className="mt-4 flex flex-wrap justify-center gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => ask(s)}
                  className="rounded-full border bg-background px-3 py-1.5 text-sm transition-colors hover:border-primary/40 hover:bg-accent hover:text-accent-foreground"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) =>
          message.role === "user" ? (
            <div key={index} className="flex justify-end">
              <div className="max-w-[85%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-[0.9375rem] text-primary-foreground shadow-sm">
                <p className="whitespace-pre-wrap">{message.content}</p>
              </div>
            </div>
          ) : (
            <div key={index} className="flex items-start gap-2.5">
              <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                <Bot className="size-4" />
              </span>
              <div className="max-w-[85%] rounded-2xl rounded-tl-md bg-muted px-4 py-2.5 text-[0.9375rem] leading-relaxed">
                <FormattedText>{message.content}</FormattedText>
                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-border/70 pt-2.5">
                    <span className="text-xs text-muted-foreground">Sources:</span>
                    {message.sources.map((page) => (
                      <span
                        key={page}
                        className="rounded-md bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground ring-1 ring-border"
                      >
                        p.{page}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )
        )}

        {loading && (
          <div className="flex items-start gap-2.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
              <Bot className="size-4" />
            </span>
            <div className="flex gap-1 rounded-2xl rounded-tl-md bg-muted px-4 py-3.5" aria-label="Thinking">
              {[0, 150, 300].map((delay) => (
                <span
                  key={delay}
                  className="size-1.5 animate-bounce rounded-full bg-muted-foreground/60"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="mt-3">
          <FormMessage>{error}</FormMessage>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-4 flex gap-2 rounded-xl border bg-background p-1.5 focus-within:ring-3 focus-within:ring-ring/30"
      >
        <Input
          value={question}
          onChange={(e) => setQuestion(e.target.value)}
          placeholder="Ask a question..."
          maxLength={500}
          disabled={loading}
          className="h-9 border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent"
        />
        <Button type="submit" size="icon" disabled={loading || !question.trim()} aria-label="Send">
          <SendHorizontal />
        </Button>
      </form>
    </div>
  );
}
