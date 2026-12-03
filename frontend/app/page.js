import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4">
      <h1 className="text-3xl font-bold">AI PDF Toolkit</h1>
      <p className="text-muted-foreground">Chat with your PDFs.</p>
      <Button>Get started</Button>
    </main>
  );
}