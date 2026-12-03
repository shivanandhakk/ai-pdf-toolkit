import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

const features = [
  {
    title: "Chat with your PDF",
    description:
      "Ask a question in normal words. The app finds the right parts of your document and answers from them.",
  },
  {
    title: "Page references",
    description:
      "Every answer shows which pages it came from, so you can check it yourself.",
  },
  {
    title: "Smart summaries",
    description:
      "Get a short summary, a detailed one, or a list of key points.",
  },
  {
    title: "Private by design",
    description:
      "Your documents belong to your account. Other users cannot see them.",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="border-b">
        <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <span className="text-lg font-bold">AI PDF Toolkit</span>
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

      <main className="mx-auto max-w-5xl px-4 py-20 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">
          Chat with your PDFs
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Upload a document, ask questions in plain words, and get answers with
          page numbers. Or get a quick summary.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <Link href="/register" className={buttonVariants({ size: "lg" })}>
            Get started
          </Link>
          <Link
            href="/login"
            className={buttonVariants({ size: "lg", variant: "outline" })}
          >
            Log in
          </Link>
        </div>
      </main>

      <section className="mx-auto max-w-5xl px-4 pb-20">
        <h2 className="mb-8 text-center text-2xl font-bold">What you can do</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {features.map((feature) => (
            <Card key={feature.title}>
              <CardHeader>
                <CardTitle>{feature.title}</CardTitle>
                <CardDescription>{feature.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </section>

      <footer className="border-t">
        <div className="mx-auto flex max-w-5xl flex-col items-center justify-between gap-2 px-4 py-6 text-sm text-muted-foreground sm:flex-row">
          <span>AI PDF Toolkit</span>
          <span>A learning project built with Next.js, Express and PostgreSQL.</span>
        </div>
      </footer>
    </div>
  );
}