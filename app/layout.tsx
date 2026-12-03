import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";
import type { ReactNode } from "react";

import { display, mono, sans } from "@/app/fonts";
import { clerkConfigured } from "@/lib/clerk-config";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";

import "./globals.css";

// Figtree for UI, Source Serif 4 for display, JetBrains Mono for code. `--font-chat` is
// the legacy name globals.css already reads, so nothing downstream has to move.

export const metadata: Metadata = {
  title: "Relay",
  description: "Route a task to an agent and a model, watch it run, and read the result.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const shell = (
    <>
      <TooltipProvider>{children}</TooltipProvider>
      <Toaster />
    </>
  );
  return (
    <html className={`${sans.variable} ${display.variable} ${mono.variable}`} lang="en">
      <body>{clerkConfigured() ? <ClerkProvider>{shell}</ClerkProvider> : shell}</body>
    </html>
  );
}
