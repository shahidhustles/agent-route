import localFont from "next/font/local";

// Figtree sets the UI, buttons, labels and small print; Source Serif 4 sets the one
// large line on a page. JetBrains Mono is left to code and nothing else, the way a
// product UI should: the sans carries the surface, the serif carries the voice.
//
// All three are self-hosted so no build or screenshot depends on fetching Google
// Fonts. The mono variable is named --font-mono-artifact on purpose: globals.css
// already defines --font-mono for code blocks, and two declarations of the same
// custom property on <html> would resolve by stylesheet order rather than by intent.
// Figtree and Source Serif 4 are SIL Open Font License 1.1.
export const display = localFont({
  src: [{ path: "./fonts/source-serif-4-latin.woff2", weight: "200 900", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  adjustFontFallback: "Times New Roman",
});

export const sans = localFont({
  src: [{ path: "./fonts/figtree-latin.woff2", weight: "300 900", style: "normal" }],
  variable: "--font-chat",
  display: "swap",
  adjustFontFallback: "Arial",
});

export const mono = localFont({
  src: [{ path: "./fonts/jetbrains-mono-latin.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-mono-artifact",
  display: "swap",
  fallback: ["ui-monospace"],
});
