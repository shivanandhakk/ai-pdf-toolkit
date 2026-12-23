import Link from "next/link";
import { FileText } from "lucide-react";

// Brand mark used in every header.
// inverted = white version for use on the coloured panel
export default function Logo({ href = "/", inverted = false }) {
  return (
    <Link href={href} className="group flex items-center gap-3">
      <span
        className={`relative grid size-9 place-items-center rounded-xl shadow-md transition-transform group-hover:-rotate-6 ${
          inverted
            ? "bg-white text-primary shadow-black/10"
            : "bg-primary text-primary-foreground shadow-primary/30"
        }`}
      >
        <FileText className="size-[18px]" />
        <span
          className={`absolute -right-1 -top-1 size-3 rounded-full border-2 bg-coral ${
            inverted ? "border-primary" : "border-background"
          }`}
        />
      </span>
      <span className="font-heading text-xl leading-none font-semibold tracking-tight">
        AI PDF{" "}
        <span className={`font-normal ${inverted ? "text-white/70" : "text-muted-foreground"}`}>
          Toolkit
        </span>
      </span>
    </Link>
  );
}
