"use client";

import mermaid from "mermaid";
import { useEffect, useId, useRef, useState } from "react";

import { DIAGRAM } from "@/components/relay/mock-data";

const THEME = {
  background: "#fffdf8",
  primaryColor: "#fffdf8",
  primaryTextColor: "#1f1d19",
  primaryBorderColor: "#cfc5b2",
  secondaryColor: "#f9f6ee",
  secondaryTextColor: "#756f63",
  tertiaryColor: "#f2ddd4",
  tertiaryTextColor: "#1f1d19",
  lineColor: "#b3aa98",
  textColor: "#1f1d19",
  fontFamily: "var(--font-chat), Inter, sans-serif",
} as const;

/** Mermaid, themed for the paper inset: ink text, paper nodes, warm lines. */
export function DiagramCanvas({ definition = DIAGRAM.definition }: { definition?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const run = useRef(0);
  const base = useId().replaceAll(":", "");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    run.current += 1;
    const id = `relay-diagram-${base}-${run.current}`;

    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "strict",
      theme: "base",
      themeVariables: THEME,
      flowchart: {
        curve: "basis",
        htmlLabels: false,
        nodeSpacing: 30,
        rankSpacing: 46,
        padding: 6,
        useMaxWidth: true,
      },
    });

    mermaid
      .render(id, definition)
      .then(({ svg }) => {
        if (cancelled || !host.current) return;
        host.current.innerHTML = svg;
        setFailed(false);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
    };
  }, [base, definition]);

  if (failed) {
    return <p className="rs-diagram-fallback">The diagram could not be rendered.</p>;
  }

  return <div className="rs-diagram-root" ref={host} />;
}

/** The paper inset on the dark stage: a quiet header, then the flowchart. */
export function DiagramViewer({ definition = DIAGRAM.definition }: { definition?: string }) {
  return (
    <div className="rs-diagram-stage">
      <div className="rs-diagram-paper">
        <div className="rs-diagram-head">
          <span className="rs-diagram-label">Food web</span>
          <span className="rs-diagram-meta">12 nodes · SVG-ready</span>
        </div>
        <div className="rs-diagram-canvas">
          <DiagramCanvas definition={definition} />
        </div>
      </div>
    </div>
  );
}
