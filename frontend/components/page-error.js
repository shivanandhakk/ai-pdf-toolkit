"use client";

import { CircleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

// Full-screen error with a way to try again
export default function PageError({ message }) {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center">
      <CircleAlert className="size-10 text-destructive" />
      <p role="alert" className="text-lg font-medium">{message}</p>
      <Button onClick={() => window.location.reload()}>Try again</Button>
    </main>
  );
}
