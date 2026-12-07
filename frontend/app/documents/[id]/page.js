"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, apiBlob, getToken, clearToken } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import ChatPanel from "@/components/chat-panel";
import SummaryPanel from "@/components/summary-panel";

function DocumentView() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [previewError, setPreviewError] = useState("");

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    api("/api/documents")
      .then((list) => {
        const found = list.find((d) => d.id === id);
        if (found) setDoc(found);
        else setError("Document not found");
      })
      .catch((err) => {
        if (err.message === "Login required" || err.message === "Invalid or expired token") {
          clearToken();
          router.replace("/login");
        } else {
          setError(err.message);
        }
      });
  }, [id, router]);

  useEffect(() => {
    if (!doc) return;
    let objectUrl = null;
    let cancelled = false;

    apiBlob(`/api/documents/${doc.id}/file`)
      .then((blob) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(blob);
        setPdfUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setPreviewError("Could not load the preview");
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [doc]);

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-3">
        <p className="text-red-600">{error}</p>
        <Link href="/dashboard" className="underline">
          Back to documents
        </Link>
      </main>
    );
  }

  if (!doc) {
    return (
      <main className="flex min-h-screen items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </main>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-4 py-4">
          <Link href="/dashboard" className="text-sm underline">
            Back
          </Link>
          <h1 className="truncate text-lg font-semibold">{doc.originalName}</h1>
        </div>
      </header>

      <main className="mx-auto grid max-w-6xl gap-4 px-4 py-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>PDF preview</CardTitle>
          </CardHeader>
          <CardContent>
            {previewError ? (
              <p className="text-red-600">{previewError}</p>
            ) : !pdfUrl ? (
              <p className="text-muted-foreground">Loading preview...</p>
            ) : (
              <iframe
                src={pdfUrl}
                title="PDF preview"
                className="h-[70vh] w-full rounded border"
              />
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ask your document</CardTitle>
          </CardHeader>
          <CardContent>
            {doc.status !== "indexed" ? (
              <p className="text-muted-foreground">
                This document is not ready yet. Go back and wait for the
                &quot;Ready&quot; label.
              </p>
            ) : (
              <ChatPanel documentId={doc.id} />
            )}
          </CardContent>
        </Card>
      </main>

              <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Summary</CardTitle>
          </CardHeader>
          <CardContent>
            {["no_text", "failed"].includes(doc.status) ? (
              <p className="text-muted-foreground">
                This document has no readable text, so it cannot be summarised.
              </p>
            ) : (
              <SummaryPanel documentId={doc.id} />
            )}
          </CardContent>
        </Card>
        
    </div>
  );
}

export default function DocumentPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center">
          <p className="text-muted-foreground">Loading...</p>
        </main>
      }
    >
      <DocumentView />
    </Suspense>
  );
}