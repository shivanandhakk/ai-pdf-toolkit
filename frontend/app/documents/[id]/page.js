"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, FileText, LoaderCircle, MessageSquareText, Sparkles } from "lucide-react";
import { api, apiBlob, getToken, clearToken } from "@/lib/api";
import { Button } from "@/components/ui/button";
import AppHeader from "@/components/app-header";
import StatusBadge from "@/components/status-badge";
import FormMessage from "@/components/form-message";
import PageError from "@/components/page-error";
import PageLoader from "@/components/page-loader";
import ChatPanel from "@/components/chat-panel";
import SummaryPanel from "@/components/summary-panel";

const STUCK_AFTER_MS = 5 * 60 * 1000;

// Card with an icon + title bar, used for the three panels
function Panel({ icon: Icon, title, children, className = "" }) {
  return (
    <section className={`flex flex-col overflow-hidden rounded-2xl border bg-card ${className}`}>
      <div className="flex items-center gap-2.5 border-b px-5 py-3.5">
        <span className="grid size-7 place-items-center rounded-lg bg-primary/10 text-primary">
          <Icon className="size-4" />
        </span>
        <h2 className="text-base font-semibold">{title}</h2>
      </div>
      <div className="flex-1 p-5">{children}</div>
    </section>
  );
}

function DocumentView() {
  const params = useParams();
  const router = useRouter();
  const id = Number(params.id);
  const [doc, setDoc] = useState(null);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const [retrying, setRetrying] = useState(false);
  const [retryError, setRetryError] = useState("");
  const [loadedAt] = useState(() => Date.now());
  const [pdfUrl, setPdfUrl] = useState("");
  const [previewError, setPreviewError] = useState("");

  const loadDocument = useCallback(async () => {
    try {
      const list = await api("/api/documents");
      const found = list.find((d) => d.id === id);
      if (found) setDoc(found);
      else setError("Document not found");
    } catch (err) {
      if (err.status === 401) {
        clearToken();
        router.replace("/login");
      } else {
        setLoadError(err.message);
      }
    }
  }, [id, router]);

  useEffect(() => {
    if (!getToken()) {
      router.replace("/login");
      return;
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is set after the request
    loadDocument();
  }, [router, loadDocument]);

  // Keep checking until the document is ready
  const indexing = doc?.status === "indexing";
  useEffect(() => {
    if (!indexing) return;
    const timer = setInterval(loadDocument, 4000);
    return () => clearInterval(timer);
  }, [indexing, loadDocument]);

  async function handleRetry() {
    setRetryError("");
    setRetrying(true);
    try {
      await api(`/api/documents/${id}/index`, { method: "POST" });
      await loadDocument();
    } catch (err) {
      setRetryError(err.message);
    } finally {
      setRetrying(false);
    }
  }

  const docId = doc?.id;
  useEffect(() => {
    if (!docId) return;
    let objectUrl = null;
    let cancelled = false;

    apiBlob(`/api/documents/${docId}/file`)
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
  }, [docId]);

  if (error) {
    return (
      <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
        <FileText className="size-10 text-muted-foreground/50" />
        <p className="text-lg font-medium">{error}</p>
        <Link href="/dashboard" className="text-sm font-medium text-primary hover:underline">
          ← Back to documents
        </Link>
      </main>
    );
  }

  if (!doc && loadError) return <PageError message={loadError} />;
  if (!doc) return <PageLoader />;

  const noText = ["no_text", "failed"].includes(doc.status);
  // Preparing normally takes seconds, so a much older upload was interrupted
  const canRetry =
    ["index_failed", "uploaded"].includes(doc.status) ||
    (indexing && loadedAt - new Date(doc.createdAt).getTime() > STUCK_AFTER_MS);

  return (
    <div className="min-h-screen">
      <AppHeader />

      {/* Title bar */}
      <div className="border-b bg-card/60">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-4">
          <Link
            href="/dashboard"
            className="grid size-9 place-items-center rounded-lg border bg-card text-muted-foreground hover:text-foreground"
            aria-label="Back to documents"
          >
            <ArrowLeft className="size-4" />
          </Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-xl font-semibold">{doc.originalName}</h1>
            {doc.pageCount ? (
              <p className="text-sm text-muted-foreground">{doc.pageCount} pages</p>
            ) : null}
          </div>
          <StatusBadge status={doc.status} />
        </div>
      </div>

      <main className="mx-auto grid max-w-7xl gap-5 px-4 py-6 lg:grid-cols-2">
        <Panel icon={FileText} title="PDF preview">
          {previewError ? (
            <p className="text-sm text-destructive">{previewError}</p>
          ) : !pdfUrl ? (
            <div className="grid h-[70vh] place-items-center rounded-xl bg-muted text-muted-foreground">
              <LoaderCircle className="size-6 animate-spin" />
            </div>
          ) : (
            <iframe
              src={pdfUrl}
              title="PDF preview"
              className="h-[70vh] w-full rounded-xl border bg-muted"
            />
          )}
        </Panel>

        <Panel icon={MessageSquareText} title="Ask your document">
          {doc.status !== "indexed" ? (
            <div className="grid h-[65vh] place-items-center text-center">
              <div className="max-w-xs">
                {doc.status === "indexing" && (
                  <LoaderCircle className="mx-auto mb-3 size-6 animate-spin text-primary" />
                )}
                <p className="text-sm text-muted-foreground">
                  {noText
                    ? "This PDF has no readable text, so chat is not available."
                    : indexing
                      ? "Preparing this document. Chat opens here as soon as it is ready."
                      : "This document could not be prepared for chat."}
                </p>
                {canRetry && (
                  <div className="mt-4 space-y-3">
                    <Button onClick={handleRetry} disabled={retrying}>
                      {retrying && <LoaderCircle className="animate-spin" />}
                      Try again
                    </Button>
                    <FormMessage>{retryError}</FormMessage>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <ChatPanel documentId={doc.id} />
          )}
        </Panel>

        <Panel icon={Sparkles} title="Summary" className="lg:col-span-2">
          {noText ? (
            <p className="text-sm text-muted-foreground">
              This document has no readable text, so it cannot be summarised.
            </p>
          ) : (
            <SummaryPanel documentId={doc.id} />
          )}
        </Panel>
      </main>
    </div>
  );
}

export default function DocumentPage() {
  return (
    <Suspense fallback={<PageLoader />}>
      <DocumentView />
    </Suspense>
  );
}
