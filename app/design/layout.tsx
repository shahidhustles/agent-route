import { JetBrains_Mono, Newsreader } from "next/font/google";
import type { ReactNode } from "react";

// Display, UI, and metadata faces. Inter (--font-chat) is already on <html> from the root layout.
// The variables sit on this wrapper, so the legacy views keep their single typeface.
const display = Newsreader({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-display",
  display: "swap",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
  display: "swap",
  fallback: ["ui-monospace"],
});

export default function DesignLayout({ children }: { children: ReactNode }) {
  return <div className={`${display.variable} ${mono.variable}`}>{children}</div>;
}
