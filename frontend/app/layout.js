import { DM_Sans, Bricolage_Grotesque, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Body text
const body = DM_Sans({
  variable: "--font-body",
  subsets: ["latin"],
});

// Headings
const display = Bricolage_Grotesque({
  variable: "--font-display",
  subsets: ["latin"],
});

// Code and numbers
const code = JetBrains_Mono({
  variable: "--font-code",
  subsets: ["latin"],
});

export const metadata = {
  title: {
    default: "AI PDF Toolkit",
    template: "%s · AI PDF Toolkit",
  },
  description:
    "Upload a PDF, ask questions in plain words, get answers with page numbers, and generate summaries.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${body.variable} ${display.variable} ${code.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
