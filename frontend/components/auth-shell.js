import { MessageSquareText, FileSearch, Sparkles } from "lucide-react";
import Logo from "@/components/logo";

const POINTS = [
  { icon: MessageSquareText, text: "Ask questions in plain words" },
  { icon: FileSearch, text: "Every answer shows its page numbers" },
  { icon: Sparkles, text: "Short, detailed or key-point summaries" },
];

// Two-column layout shared by the login and register pages
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left: brand panel (hidden on small screens) */}
      <aside className="relative hidden overflow-hidden bg-primary p-12 text-primary-foreground lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 size-96 rounded-full bg-coral/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 size-96 rounded-full bg-white/10 blur-3xl" />

        <div className="relative">
          <Logo inverted />
        </div>

        <div className="relative max-w-md">
          <h2 className="text-4xl font-semibold leading-tight">
            Stop scrolling through PDFs. Start asking them.
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-primary-foreground/90">
                <span className="grid size-9 place-items-center rounded-lg bg-white/12 ring-1 ring-white/20">
                  <Icon className="size-4" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-primary-foreground/60">
          Built with Next.js, Express, PostgreSQL and Gemini.
        </p>
      </aside>

      {/* Right: the form */}
      <main className="bg-dots flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="mb-8 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          <p className="mt-2 text-muted-foreground">{subtitle}</p>
          <div className="mt-8 rounded-2xl border bg-card p-6 shadow-xl shadow-primary/5">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}
