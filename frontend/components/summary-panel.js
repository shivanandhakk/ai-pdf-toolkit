"use client";

import { useState } from "react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";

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
      if (err.message === "Failed to fetch") {
        setError("Cannot reach the server. Is the backend running?");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map((option) => (
          <Button
            key={option.value}
            variant={activeLength === option.value ? "default" : "outline"}
            onClick={() => handleClick(option.value)}
            disabled={loading}
          >
            {option.label}
          </Button>
        ))}
      </div>

      {loading && (
        <p className="mt-4 text-sm text-muted-foreground">Writing the summary...</p>
      )}
      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      {summary && (
        <div className="mt-4 whitespace-pre-wrap rounded-lg bg-muted p-4 text-sm">
          {summary}
        </div>
      )}
    </div>
  );
}