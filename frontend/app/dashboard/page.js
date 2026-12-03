"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, getToken, clearToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";

const MAX_SIZE = 10 * 1024 * 1024;

const STATUS_LABELS = {
  indexing: { text: "Preparing...", style: "bg-yellow-100 text-yellow-800" },
  indexed: { text: "Ready", style: "bg-green-100 text-green-800" },
  index_failed: { text: "Failed", style: "bg-red-100 text-red-800" },
  no_text: { text: "No text (scan)", style: "bg-gray-100 text-gray-800" },
  failed: { text: "Unreadable", style: "bg-red-100 text-red-800" },
};

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return Math.round(bytes / 1024) + " KB";
  return (bytes / (1024 * 1024)).toFixed(1) + " MB";
}

export default function DashboardPage() {
  const router = useRouter();
  const fileInput = useRef(null);
  const [user, setUser] = useState(null);
  const [documents, setDocuments] = useState([]);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadDocuments = useCallback(async () => {
    try {
      const data = await api("/api/documents");
      setDocuments(data);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api("/api/auth/me")
      .then((data) => {
        setUser(data);
        loadDocuments();
      })
      .catch(() => {
        clearToken();
        router.replace("/login");
      });
  }, [router, loadDocuments]);

  const hasIndexing = documents.some((d) => d.status === "indexing");

  useEffect(() => {
    if (!hasIndexing) return;
    const timer = setInterval(loadDocuments, 4000);
    return () => clearInterval(timer);
  }, [hasIndexing, loadDocuments]);

  async function handleFileChange(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    setError("");

    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setError("Please choose a PDF file");
      return;
    }
    if (file.size > MAX_SIZE) {
      setError("File is too large (maximum 10 MB)");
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

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  if (!user) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold">AI PDF Toolkit</span>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">{user.email}</span>
            <Button variant="outline" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-10">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">Welcome, {user.name}</h1>
          <Button onClick={() => fileInput.current.click()} disabled={uploading}>
            {uploading ? "Uploading..." : "Upload PDF"}
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={handleFileChange}
          />
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <h2 className="mb-3 mt-8 text-lg font-semibold">Your documents</h2>
        {documents.length === 0 ? (
          <p className="text-muted-foreground">
            No documents yet. Upload your first PDF.
          </p>
        ) : (
          <div className="space-y-3">
            {documents.map((doc) => {
              const status = STATUS_LABELS[doc.status] || {
                text: "Uploaded",
                style: "bg-gray-100 text-gray-800",
              };
              return (
                <Card key={doc.id}>
                  <CardContent className="flex items-center justify-between gap-4 py-4">
                    <div className="min-w-0">
                                              <Link
                        href={`/documents/${doc.id}`}
                        className="block truncate font-medium hover:underline"
                      >
                        {doc.originalName}
                      </Link>                      <p className="text-sm text-muted-foreground">
                        {formatSize(doc.sizeBytes)}
                        {doc.pageCount ? ` · ${doc.pageCount} pages` : ""}
                        {" · "}
                        {new Date(doc.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-medium ${status.style}`}
                      >
                        {status.text}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(doc.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}