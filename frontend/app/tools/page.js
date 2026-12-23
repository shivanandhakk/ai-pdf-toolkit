"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, LoaderCircle, X } from "lucide-react";
import { apiDownload } from "@/lib/api";
import { useUser } from "@/lib/use-user";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import AppHeader from "@/components/app-header";
import FormMessage from "@/components/form-message";
import PageError from "@/components/page-error";
import PageLoader from "@/components/page-loader";

const MAX_SIZE = 5 * 1024 * 1024;
const MAX_MERGE_FILES = 5;

function checkFile(file) {
  if (!file.name.toLowerCase().endsWith(".pdf")) return "Please choose PDF files only";
  if (file.size > MAX_SIZE) return `${file.name} is too large (maximum 5 MB)`;
  return "";
}

export default function ToolsPage() {
  const { user, error: userError, logout } = useUser();

  // merge
  const [mergeFiles, setMergeFiles] = useState([]);
  const [mergeBusy, setMergeBusy] = useState(false);
  const [mergeError, setMergeError] = useState("");
  const [mergeDone, setMergeDone] = useState("");

  // split
  const [splitFile, setSplitFile] = useState(null);
  const [pages, setPages] = useState("");
  const [splitBusy, setSplitBusy] = useState(false);
  const [splitError, setSplitError] = useState("");
  const [splitDone, setSplitDone] = useState("");

  function pickMergeFiles(event) {
    const files = Array.from(event.target.files);
    event.target.value = "";
    setMergeError("");
    setMergeDone("");
    if (mergeFiles.length + files.length > MAX_MERGE_FILES) {
      setMergeError(`Choose at most ${MAX_MERGE_FILES} files`);
      return;
    }
    for (const f of files) {
      const problem = checkFile(f);
      if (problem) {
        setMergeError(problem);
        return;
      }
    }
    setMergeFiles((prev) => [...prev, ...files]);
  }

  function moveMergeFile(from, to) {
    setMergeDone("");
    setMergeFiles((prev) => {
      const next = [...prev];
      [next[from], next[to]] = [next[to], next[from]];
      return next;
    });
  }

  function removeMergeFile(index) {
    setMergeError("");
    setMergeDone("");
    setMergeFiles((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleMerge() {
    setMergeError("");
    setMergeDone("");
    if (mergeFiles.length < 2) {
      setMergeError("Choose at least 2 PDFs");
      return;
    }
    const formData = new FormData();
    mergeFiles.forEach((f) => formData.append("files", f));
    setMergeBusy(true);
    try {
      await apiDownload("/api/tools/merge", formData, "merged.pdf");
      setMergeDone("Done. Your merged PDF was downloaded.");
    } catch (err) {
      setMergeError(err.message);
    } finally {
      setMergeBusy(false);
    }
  }

  function pickSplitFile(event) {
    const file = event.target.files[0];
    event.target.value = "";
    setSplitError("");
    setSplitDone("");
    if (!file) return;
    const problem = checkFile(file);
    if (problem) {
      setSplitError(problem);
      return;
    }
    setSplitFile(file);
  }

  async function handleSplit() {
    setSplitError("");
    setSplitDone("");
    if (!splitFile) {
      setSplitError("Choose a PDF");
      return;
    }
    if (!pages.trim()) {
      setSplitError("Enter pages like 1-3,5");
      return;
    }
    const formData = new FormData();
    formData.append("file", splitFile);
    formData.append("pages", pages);
    setSplitBusy(true);
    try {
      await apiDownload("/api/tools/split", formData, "pages.pdf");
      setSplitDone("Done. Your new PDF was downloaded.");
    } catch (err) {
      setSplitError(err.message);
    } finally {
      setSplitBusy(false);
    }
  }

  if (userError) return <PageError message={userError} />;
  if (!user) return <PageLoader />;

  return (
    <div className="min-h-screen">
      <AppHeader user={user} onLogout={logout}>
        <Link href="/dashboard" className="text-sm text-muted-foreground hover:text-foreground">
          Dashboard
        </Link>
      </AppHeader>

      <main className="mx-auto max-w-6xl px-4 py-10">
        <p className="text-sm text-muted-foreground">PDF tools</p>
        <h1 className="mt-1 text-3xl font-semibold sm:text-4xl">Merge and split</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Your files are not saved. They are used once and then forgotten.
        </p>

        <div className="mt-8 grid gap-6 md:grid-cols-2">
          {/* Merge */}
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">Merge PDFs</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Join 2 to 5 PDFs into one. Use the arrows to change the order.
            </p>
            <Input type="file" accept="application/pdf" multiple aria-label="Add PDFs to merge" disabled={mergeBusy} onChange={pickMergeFiles} className="mt-4" />
            {mergeFiles.length > 0 && (
              <ol className="mt-3 space-y-1 text-sm">
                {mergeFiles.map((f, i) => (
                  <li key={i} className="flex items-center gap-1">
                    <span className="min-w-0 flex-1 truncate">{i + 1}. {f.name}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={mergeBusy || i === 0}
                      onClick={() => moveMergeFile(i, i - 1)}
                      aria-label={`Move ${f.name} up`}
                    >
                      <ArrowUp />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={mergeBusy || i === mergeFiles.length - 1}
                      onClick={() => moveMergeFile(i, i + 1)}
                      aria-label={`Move ${f.name} down`}
                    >
                      <ArrowDown />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      disabled={mergeBusy}
                      onClick={() => removeMergeFile(i)}
                      aria-label={`Remove ${f.name}`}
                    >
                      <X />
                    </Button>
                  </li>
                ))}
              </ol>
            )}
            <div className="mt-4 space-y-3">
              <FormMessage>{mergeError}</FormMessage>
              <FormMessage type="success">{mergeDone}</FormMessage>
              <Button onClick={handleMerge} disabled={mergeBusy}>
                {mergeBusy && <LoaderCircle className="animate-spin" />}
                {mergeBusy ? "Merging..." : "Merge and download"}
              </Button>
            </div>
          </section>

          {/* Split */}
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="text-xl font-semibold">Split / pick pages</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Make a new PDF with only the pages you want.
            </p>
            <Input type="file" accept="application/pdf" aria-label="PDF to split" disabled={splitBusy} onChange={pickSplitFile} className="mt-4" />
            {splitFile && <p className="mt-3 truncate text-sm">{splitFile.name}</p>}
            <Input
              type="text"
              value={pages}
              onChange={(e) => setPages(e.target.value)}
              aria-label="Pages to keep"
              placeholder="Pages, for example 1-3,5"
              className="mt-3"
            />
            <div className="mt-4 space-y-3">
              <FormMessage>{splitError}</FormMessage>
              <FormMessage type="success">{splitDone}</FormMessage>
              <Button onClick={handleSplit} disabled={splitBusy}>
                {splitBusy && <LoaderCircle className="animate-spin" />}
                {splitBusy ? "Working..." : "Create and download"}
              </Button>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
