"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { api } from "@/lib/api";
import FormMessage from "@/components/form-message";
import FormattedText from "@/components/formatted-text";

const OPTIONS = [
  { value: "short", label: "Short" },
  { value: "detailed", label: "Detailed" },
  { value: "keypoints", label: "Key points" },
];

export default function SummaryPanel({ documentId }) {
  const [summary, setSummary] = useState("");
  const [activeLength, setActiveLength] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleClick(length) {
    if (loading) return;
    setError("");
    setSummary("");
    setActiveLength(length);
    setLoading(true);

    try {
      const data = await api(`/api/documents/${documentId}/summary`, {
        method: "POST",
        body: { length },
      });
      setSummary(data.summary);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        {/* Segmented control */}
        <div className="inline-flex rounded-xl bg-muted p-1">
          {OPTIONS.map((option) => {
            const active = activeLength === option.value;
            return (
              <button
                key={option.value}
                type="button"
                aria-pressed={active}
                onClick={() => handleClick(option.value)}
                disabled={loading}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-all disabled:cursor-not-allowed ${
                  active
                    ? "bg-card text-foreground shadow-sm ring-1 ring-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
        {!activeLength && (
          <p className="text-sm text-muted-foreground">Pick a style to generate a summary.</p>
        )}
      </div>

      {loading && (
        <div className="mt-5 space-y-2.5">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <LoaderCircle className="size-4 animate-spin" />
            Writing the summary...
          </p>
          {["w-full", "w-11/12", "w-4/5", "w-2/3"].map((w) => (
            <div key={w} className={`h-3 animate-pulse rounded-full bg-muted ${w}`} />
          ))}
        </div>
      )}

      {error && (
        <div className="mt-5">
          <FormMessage>{error}</FormMessage>
        </div>
      )}

      {summary && (
        <div className="mt-5 rounded-xl border-l-4 border-primary bg-accent/40 p-5 text-[0.95rem] leading-relaxed">
          <FormattedText>{summary}</FormattedText>
        </div>
      )}
    </div>
  );
}
