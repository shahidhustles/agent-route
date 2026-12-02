import localFont from "next/font/local";
import type { ReactNode } from "react";

// The display, UI, and metadata faces. Inter (--font-chat) is already on <html> from the root
// layout; these two variables sit on this wrapper, so the legacy views keep one typeface.
//
// The files are the Google Fonts latin subsets, self-hosted so a design screenshot never depends
// on fetching the Google Fonts CSS at build time. Both faces are SIL Open Font License 1.1:
// Newsreader (Production Type) and JetBrains Mono (JetBrains).
const display = localFont({
  src: [{ path: "./fonts/newsreader-latin.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

const mono = localFont({
  src: [{ path: "./fonts/jetbrains-mono-latin.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace"],
});

export default function DesignLayout({ children }: { children: ReactNode }) {
  return <div className={`${display.variable} ${mono.variable}`}>{children}</div>;
}
