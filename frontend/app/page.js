import Link from "next/link";
import {
  ArrowRight,
  FileSearch,
  FileUp,
  Files,
  MessageSquareText,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import Logo from "@/components/logo";

const features = [
  {
    icon: MessageSquareText,
    title: "Chat with your PDF",
    description:
      "Ask a question in normal words. The app finds the right parts of your document and answers from them.",
    tint: "bg-primary text-white shadow-primary/30",
    bar: "bg-primary",
  },
  {
    icon: FileSearch,
    title: "Page references",
    description:
      "Every answer shows which pages it came from, so you can check it yourself.",
    tint: "bg-coral text-white shadow-coral/30",
    bar: "bg-coral",
  },
  {
    icon: Sparkles,
    title: "Smart summaries",
    description: "Get a short summary, a detailed one, or a list of key points.",
    tint: "bg-violet text-white shadow-violet/30",
    bar: "bg-violet",
  },
  {
    icon: Files,
    title: "Merge and split",
    description: "Join up to 5 PDFs into one, or make a new PDF from only the pages you need.",
    tint: "bg-primary text-white shadow-primary/30",
    bar: "bg-primary",
  },
  {
    icon: ShieldCheck,
    title: "Private by design",
    description: "Your documents belong to your account. Other users cannot see them.",
    tint: "bg-success text-white shadow-success/30",
    bar: "bg-success",
  },
];

const steps = [
  { n: "01", title: "Upload", text: "Drop in any text-based PDF up to 5 MB." },
  { n: "02", title: "We read it", text: "The text is split into chunks and indexed for search." },
  { n: "03", title: "Ask away", text: "Chat, check the cited pages, or generate a summary." },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b bg-background/80 backdrop-blur-md">
        <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <Logo />
          <div className="flex items-center gap-2">
            <Link href="/login" className={buttonVariants({ variant: "ghost" })}>
              Log in
            </Link>
            <Link href="/register" className={buttonVariants()}>
              Sign up
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="bg-dots relative overflow-hidden">
        <div className="pointer-events-none absolute left-1/2 top-0 h-[480px] w-[900px] -translate-x-1/2 rounded-full bg-primary/15 blur-3xl" />
        <div className="relative mx-auto max-w-4xl px-4 pb-24 pt-20 text-center sm:pt-28">
          <span className="inline-flex items-center gap-2 rounded-full border bg-card px-3.5 py-1.5 text-sm font-medium text-muted-foreground shadow-sm">
            <span className="size-2 rounded-full bg-coral" />
            RAG-powered document chat
          </span>
          <h1 className="mt-6 text-5xl font-bold leading-[1.05] tracking-tighter sm:text-7xl">
            Chat with your <span className="text-gradient">PDFs</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground sm:text-xl">
            Upload a document, ask questions in plain words, and get answers with
            page numbers. Or get a quick summary.
          </p>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href="/register" className={buttonVariants({ size: "lg" })}>
              Get started free
              <ArrowRight data-icon="inline-end" />
            </Link>
            <Link href="/login" className={buttonVariants({ size: "lg", variant: "outline" })}>
              I have an account
            </Link>
          </div>

          {/* Mock chat preview */}
          <div className="mx-auto mt-16 max-w-2xl rounded-2xl border bg-card p-5 text-left shadow-2xl shadow-primary/10">
            <div className="mb-4 flex items-center gap-2 border-b pb-3 text-sm text-muted-foreground">
              <FileUp className="size-4 text-coral" />
              annual-report-2025.pdf
            </div>
            <div className="space-y-3 text-[0.9375rem]">
              <div className="ml-auto w-fit max-w-[80%] rounded-2xl rounded-br-md bg-primary px-4 py-2.5 text-primary-foreground">
                What were the main risks mentioned?
              </div>
              <div className="w-fit max-w-[85%] rounded-2xl rounded-bl-md bg-muted px-4 py-2.5">
                The report lists three main risks: rising supply costs, currency
                changes, and new data-privacy rules.
                <div className="mt-2 flex gap-1.5">
                  {[12, 14, 31].map((p) => (
                    <span key={p} className="rounded-md bg-card px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground ring-1 ring-border">
                      p.{p}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.18em] text-primary">Features</p>
          <h2 className="mt-3 text-3xl font-semibold sm:text-4xl">What you can do</h2>
        </div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description, tint, bar }) => (
            <div
              key={title}
              className="group relative overflow-hidden rounded-2xl border bg-card p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/5"
            >
              <span className={`absolute inset-x-0 top-0 h-1 origin-left scale-x-0 transition-transform group-hover:scale-x-100 ${bar}`} />
              <span className={`grid size-11 place-items-center rounded-xl shadow-md ${tint}`}>
                <Icon className="size-5" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-[0.9375rem] leading-relaxed text-muted-foreground">{description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="border-y bg-card">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-20 md:grid-cols-3">
          {steps.map((step) => (
            <div key={step.n}>
              <span className="font-mono text-sm font-medium text-coral">{step.n}</span>
              <h3 className="mt-2 text-xl font-semibold">{step.title}</h3>
              <p className="mt-2 text-muted-foreground">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call to action */}
      <section className="mx-auto max-w-6xl px-4 py-24">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-14 text-center text-primary-foreground">
          <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-coral/40 blur-3xl" />
          <h2 className="relative text-3xl font-semibold sm:text-4xl">Your first PDF is one click away</h2>
          <p className="relative mx-auto mt-3 max-w-xl text-primary-foreground/80">
            Create a free account and start asking questions in under a minute.
          </p>
          <Link
            href="/register"
            className={`${buttonVariants({ size: "lg", variant: "secondary" })} relative mt-8`}
          >
            Create account
            <ArrowRight data-icon="inline-end" />
          </Link>
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-8 text-sm text-muted-foreground sm:flex-row">
          <Logo />
          <span>A learning project built with Next.js, Express and PostgreSQL.</span>
        </div>
      </footer>
    </div>
  );
}
