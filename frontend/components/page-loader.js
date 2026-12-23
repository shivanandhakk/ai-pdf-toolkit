import { LoaderCircle } from "lucide-react";

// Full-screen loading spinner
export default function PageLoader({ text = "Loading..." }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 text-muted-foreground">
      <LoaderCircle className="size-6 animate-spin text-primary" />
      <p className="text-sm">{text}</p>
    </main>
  );
}
