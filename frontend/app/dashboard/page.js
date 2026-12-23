"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { CloudUpload, FileText, LoaderCircle, Trash2, ArrowRight } from "lucide-react";
import { api } from "@/lib/api";
import { useUser } from "@/lib/use-user";
import { Button } from "@/components/ui/button";
import AppHeader from "@/components/app-header";
import StatusBadge from "@/components/status-badge";
import FormMessage from "@/components/form-message";
import PageError from "@/components/page-error";
import PageLoader from "@/components/page-loader";

const MAX_SIZE = 5 * 1024 * 1024;

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function DashboardPage() {
  const { user, error: userError, logout } = useUser();
  const fileInput = useRef(null);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      const data = await api("/api/documents");
      setDocuments(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!user) return;
    api("/api/documents")
      .then(setDocuments)
      .catch((err) => setError(err.message));
  }, [user]);

  const hasIndexing = documents.some((d) => d.status === "indexing");

  useEffect(() => {
    if (!hasIndexing) return;
    const timer = setInterval(loadDocuments, 4000);
    return () => clearInterval(timer);
  }, [hasIndexing, loadDocuments]);

  // Shared by the file picker and drag-and-drop
  async function uploadFile(file) {
    if (!file) return;
    setError("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File is too large (maximum 5 MB)");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setUploading(true);
    try {
      await api("/api/documents", { method: "POST", body: formData });
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    } finally {
      setUploading(false);
    }
  }

  function handleFileChange(event) {
    const file = event.target.files[0];
    event.target.value = "";
    uploadFile(file);
  }

  function handleDrop(event) {
    event.preventDefault();
    setDragging(false);
    if (uploading) return;
    uploadFile(event.dataTransfer.files[0]);
  }

  async function handleDelete(id) {
    if (!window.confirm("Delete this document?")) return;
    setError("");
    try {
      await api(`/api/documents/${id}`, { method: "DELETE" });
      await loadDocuments();
    } catch (err) {
      setError(err.message);
    }
  }

  if (userError) return <PageError message={userError} />;
  if (!user) return <PageLoader />;

  const readyCount = documents.filter((d) => d.status === "indexed").length;
  const totalPages = documents.reduce((sum, d) => sum + (d.pageCount || 0), 0);
  const stats = [
    { label: "Documents", value: documents.length },
    { label: "Ready to chat", value: readyCount },
    { label: "Pages indexed", value: totalPages },
  ];

  return (
    <div className="min-h-screen">
      <AppHeader user={user} onLogout={logout}>
        <Link href="/tools" className="text-sm text-muted-foreground hover:text-foreground">
          PDF tools
        </Link>
      </AppHeader>

      <main className="mx-auto max-w-6xl px-4 py-10">
        {/* Greeting */}
        <div>
          <p className="text-sm text-muted-foreground">Dashboard</p>
          <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">
            Welcome, {user.name?.split(" ")[0] || "there"} 👋
          </h1>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-3 gap-3 sm:gap-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-2xl border bg-card px-4 py-4 sm:px-5">
              <p className="font-heading text-2xl font-semibold sm:text-3xl">{s.value}</p>
              <p className="mt-1 text-[0.8125rem] text-muted-foreground sm:text-sm">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Upload drop zone */}
        <div
          role="button"
          tabIndex={0}
          onClick={() => !uploading && fileInput.current.click()}
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && !uploading && fileInput.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          className={`mt-6 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors ${
            dragging
              ? "border-primary bg-primary/5"
              : "border-input bg-card/60 hover:border-primary/50 hover:bg-accent/40"
          } ${uploading ? "pointer-events-none opacity-70" : ""}`}
        >
          <span className="grid size-12 place-items-center rounded-2xl bg-primary/10 text-primary">
            {uploading ? <LoaderCircle className="size-6 animate-spin" /> : <CloudUpload className="size-6" />}
          </span>
          <p className="mt-4 text-base font-medium">
            {uploading ? "Uploading..." : "Drop a PDF here, or click to browse"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">PDF only · up to 5 MB</p>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {error && (
          <div className="mt-4">
            <FormMessage>{error}</FormMessage>
          </div>
        )}

        {/* Document list */}
        <div className="mb-4 mt-12 flex items-end justify-between">
          <h2 className="text-xl font-semibold">Your documents</h2>
          {hasIndexing && (
            <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <LoaderCircle className="size-3.5 animate-spin" />
              Refreshing...
            </span>
          )}
        </div>

        {documents.length === 0 ? (
          <div className="rounded-2xl border bg-card px-6 py-14 text-center">
            <FileText className="mx-auto size-10 text-muted-foreground/50" />
            <p className="mt-3 font-medium">No documents yet</p>
            <p className="mt-1 text-sm text-muted-foreground">Upload your first PDF to get started.</p>
          </div>
        ) : (
          <ul className="divide-y overflow-hidden rounded-2xl border bg-card">
            {documents.map((doc) => (
              <li
                key={doc.id}
                className="group flex items-center gap-4 px-4 py-4 transition-colors hover:bg-muted/50 sm:px-5"
              >
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-coral/12 text-coral">
                  <FileText className="size-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <Link
                    href={`/documents/${doc.id}`}
                    className="block truncate text-base font-medium hover:text-primary"
                  >
                    {doc.originalName}
                  </Link>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {formatSize(doc.sizeBytes)}
                    {doc.pageCount ? ` · ${doc.pageCount} pages` : ""}
                    {" · "}
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <StatusBadge status={doc.status} />
                  <Link
                    href={`/documents/${doc.id}`}
                    className="hidden size-9 place-items-center rounded-lg text-muted-foreground hover:bg-accent hover:text-accent-foreground sm:grid"
                    title="Open"
                    aria-label={`Open ${doc.originalName}`}
                  >
                    <ArrowRight className="size-4" />
                  </Link>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDelete(doc.id)}
                    className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive"
                    title="Delete"
                    aria-label={`Delete ${doc.originalName}`}
                  >
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
