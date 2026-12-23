// Coloured label that shows where a document is in the pipeline
const STATUS = {
  indexing: {
    text: "Preparing",
    className: "bg-warning/15 text-[oklch(0.5_0.12_75)] ring-warning/40",
    dot: "bg-warning animate-pulse",
  },
  indexed: {
    text: "Ready",
    className: "bg-success/12 text-[oklch(0.45_0.12_155)] ring-success/35",
    dot: "bg-success",
  },
  index_failed: {
    text: "Failed",
    className: "bg-destructive/10 text-destructive ring-destructive/30",
    dot: "bg-destructive",
  },
  no_text: {
    text: "Scan · no text",
    className: "bg-muted text-muted-foreground ring-border",
    dot: "bg-muted-foreground/60",
  },
  failed: {
    text: "Unreadable",
    className: "bg-destructive/10 text-destructive ring-destructive/30",
    dot: "bg-destructive",
  },
};

const FALLBACK = {
  text: "Uploaded",
  className: "bg-muted text-muted-foreground ring-border",
  dot: "bg-muted-foreground/60",
};

export default function StatusBadge({ status }) {
  const s = STATUS[status] || FALLBACK;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset dark:text-foreground ${s.className}`}
    >
      <span className={`size-1.5 rounded-full ${s.dot}`} />
      {s.text}
    </span>
  );
}
