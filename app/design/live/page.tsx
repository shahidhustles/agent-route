import { notFound } from "next/navigation";

import { LiveShell } from "@/app/assistant";
import { previewEnabled } from "@/lib/preview-page";
import { artifactTitle } from "@/lib/live-artifact";
import type { Artifact, Run } from "@/lib/api";
import type { ArtifactSelection } from "@/lib/chat-meta";

// Rendered per request: the variant and the state come from the query string.
export const dynamic = "force-dynamic";

type LiveSearchParams = Promise<{ state?: string }>;

const DECK = [
  { title: "Between Surface and Silence", bullets: ["A visual journey through water, light, and the human form"] },
  { title: "The Surface", bullets: ["Where light first meets the body of water"] },
  { title: "Refraction", bullets: ["Form dissolving into moving light"] },
  { title: "The Body", bullets: ["Weight, buoyancy, and the shape of breath"] },
  { title: "Undercurrent", bullets: ["What moves below what we can see"] },
  { title: "Silence", bullets: ["The frame between two waves"] },
  { title: "Still Water", bullets: ["A study in negative space"] },
  { title: "Close", bullets: ["Hold the last image for two beats"] },
];

/** A run and its artifact, in the shape the chat metadata carries them. */
function fixture(): { run: Run; selection: ArtifactSelection } {
  const artifact: Artifact = {
    agent: "slides",
    files: {
      "slides.json": JSON.stringify(DECK, null, 2),
      "notes.md": "Open on the title. Hold for two beats, then move to the first image.",
    },
    binary: {},
  };
  const run: Run = {
    id: "run-fixture",
    text: "Make me a deck about the relationship between water, light, and the human form. Minimal, cinematic, 8 slides.",
    agent: "slides",
    model: "z-ai/glm-5.3-flash",
    preference: "balanced",
    rerun_of: null,
    status: "passed",
    result: {
      status: "passed",
      detail: "Deck written: 8 slides.",
      wall_s: 14.2,
      cost_usd: 0.0031,
      input_tokens: 1840,
      output_tokens: 2140,
      tool_calls: 7,
      appended: true,
      contract: { passed: true, detail: "slides.json and deck.pptx present." },
    },
    artifact,
    route: null,
    marked: null,
    mark_effect: null,
    before: { p_pass: 0.86, runs_seen: 12 },
  };
  return {
    run,
    selection: {
      artifact,
      title: artifactTitle(artifact),
      docxHref: "/api/py/runs/run-fixture/docx",
      runId: run.id,
      status: "passed",
      detail: run.result?.detail,
      model: run.model,
      cost: run.result?.cost_usd,
      wall: run.result?.wall_s,
    },
  };
}

/**
 * The live shell with a seeded conversation, so the real chrome can be rendered without signing in.
 * Dev-only, like the rest of /design. `?state=failed|running` moves the run and the window.
 */
export default async function DesignLivePage({
  searchParams,
}: {
  searchParams: LiveSearchParams;
}) {
  if (!previewEnabled()) notFound();
  const { state } = await searchParams;
  const { run, selection } = fixture();
  const status = state === "failed" || state === "running" ? state : "passed";
  run.status = status;
  selection.status = status;
  if (status === "failed") {
    run.result = run.result
      ? { ...run.result, status: "failed", detail: "The contract failed: the agent did not write deck.pptx." }
      : null;
    selection.detail = "The contract failed: the agent did not write deck.pptx.";
  }

  const messages = [
    {
      role: "user" as const,
      id: "fixture-user",
      createdAt: new Date(),
      content: [{ type: "text" as const, text: run.text }],
    },
    {
      role: "assistant" as const,
      id: "fixture-assistant",
      createdAt: new Date(),
      status: { type: "complete" as const, reason: "stop" as const },
      content: [
        {
          type: "text" as const,
          text: "I'll build a minimal 8-slide deck with a strong title, image-led sections, and a short closing. Starting with the outline.",
        },
        {
          type: "tool-call" as const,
          toolCallId: "fixture-route",
          toolName: "text",
          args: { text: "Routed to Slides · GLM 5.3 Flash" },
        },
        {
          type: "tool-call" as const,
          toolCallId: "fixture-write",
          toolName: "text",
          args: { text: "Wrote 8 slides" },
        },
        {
          type: "tool-call" as const,
          toolCallId: "fixture-export",
          toolName: "text",
          args: { text: "Exported deck.pptx" },
        },
      ],
      metadata: { custom: { agentMode: true, preference: "balanced", runId: run.id, run } },
    },
  ];

  return <LiveShell artifact={selection} messages={messages} />;
}
