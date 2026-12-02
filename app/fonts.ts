import localFont from "next/font/local";

// Newsreader for display, JetBrains Mono for metadata. Inter (--font-chat) is loaded in the root
// layout. All three are self-hosted so no build or screenshot depends on fetching Google Fonts.
//
// The mono variable is named --font-mono-artifact on purpose: globals.css already defines
// --font-mono for code blocks, and two declarations of the same custom property on <html> would
// resolve by stylesheet order rather than by intent. Newsreader and JetBrains Mono are both
// SIL Open Font License 1.1.
export const display = localFont({
  src: [{ path: "./fonts/newsreader-latin.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const mono = localFont({
  src: [{ path: "./fonts/jetbrains-mono-latin.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-mono-artifact",
  display: "swap",
  fallback: ["ui-monospace"],
});
