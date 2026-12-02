import { notFound } from "next/navigation";

import { LiveShell } from "@/app/assistant";
import { previewEnabled } from "@/lib/preview-page";
import { artifactTitle } from "@/lib/live-artifact";
import type { Artifact, Run } from "@/lib/api";
import type { ArtifactSelection } from "@/lib/chat-meta";

// Rendered per request: the variant and the state come from the query string.
export const dynamic = "force-dynamic";

type LiveSearchParams = Promise<{ state?: string; agent?: string }>;

/** The fixture can stand in for each artifact family, so every stage can be looked at. */
type FixtureAgent = "slides" | "docx" | "spreadsheet" | "code";
const AGENTS: readonly FixtureAgent[] = ["slides", "docx", "spreadsheet", "code"];

const DOC_MARKDOWN = `# Tidal Pools: A Field Guide

Life at the edge of the tide. A rock shelf at low tide is a small country with its own weather: the water holds still, the light moves, and everything in it is either hiding or waiting.

The pools nearest the edge warm first. By noon the shallowest has lost two degrees of cover and the anemones have closed to a seam.

> The pool is a clock you can stand in.

## Field notes

- Anemones open in the shade.
- Crabs move on the turn.
- Sculpins hold their ground.
`;

const SHEET_CSV = `Category,Budget,Actual
Engineering,420000,438200
Design,180000,164500
Research,260000,271900
G&A,140000,128400
Marketing,210000,226800
Support,90000,84200
Total,1300000,1314000`;

const SHEET_CHANGES = {
  title: "Q3 Budget Review",
  findings: [
    { label: "Budget", value: "$1.30M" },
    { label: "Actual", value: "$1.31M" },
    { label: "Variance", value: "-$14.0K", note: "Engineering and marketing overspent." },
  ],
};

const CODE_PYTHON = `"""Summarize tide-pool counts by pool and write a clean CSV."""

import csv
from collections import defaultdict
from pathlib import Path

SOURCE = Path("counts.csv")
TARGET = Path("summary.csv")


def load_counts() -> dict[str, int]:
    """Total the observations by pool name."""
    totals: dict[str, int] = defaultdict(int)
    with SOURCE.open(newline="") as handle:
        for row in csv.DictReader(handle):
            pool = row.get("pool", "").strip()
            if not pool:
                continue
            totals[pool] += int(row.get("count") or 0)
    return dict(totals)


def write_summary(totals: dict[str, int]) -> None:
    """Write one row per pool, largest first."""
    with TARGET.open("w", newline="") as handle:
        writer = csv.writer(handle)
        writer.writerow(["pool", "count"])
        for pool, count in sorted(totals.items(), key=lambda item: -item[1]):
            writer.writerow([pool, count])


def main() -> None:
    totals = load_counts()
    write_summary(totals)
    for pool, count in sorted(totals.items(), key=lambda item: -item[1])[:3]:
        print(f"{pool}: {count}")


if __name__ == "__main__":
    main()
`;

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
function fixture(agent: FixtureAgent = "slides"): { run: Run; selection: ArtifactSelection } {
  const files: Record<string, string> =
    agent === "docx"
      ? { "document.json": JSON.stringify({ title: "Tidal Pools: A Field Guide", markdown: DOC_MARKDOWN }, null, 2) }
      : agent === "spreadsheet"
        ? {
            "result.csv": SHEET_CSV,
            "changes.json": JSON.stringify(SHEET_CHANGES, null, 2),
          }
        : agent === "code"
          ? { "solution.py": CODE_PYTHON }
          : {
              "slides.json": JSON.stringify(DECK, null, 2),
              "notes.md": "Open on the title. Hold for two beats, then move to the first image.",
            };
  const artifact: Artifact = { agent, files, binary: {} };
  const run: Run = {
    id: "run-fixture",
    text:
      agent === "docx"
        ? "Write a short field guide page about tidal pools. Calm, observational, one figure."
        : agent === "spreadsheet"
          ? "Review the Q3 budget and flag the biggest variances."
          : agent === "code"
            ? "Write a Python script that summarizes the tide-pool counts and saves a CSV."
            : "Make me a deck about the relationship between water, light, and the human form. Minimal, cinematic, 8 slides.",
    agent,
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
  const { state, agent } = await searchParams;
  const which = AGENTS.find((a) => a === agent) ?? "slides";
  const { run, selection } = fixture(which);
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
          text:
            which === "docx"
              ? "I'll write a six-page field guide with a title page, a short intro, one figure, and a pull quote. Starting with page one."
              : which === "spreadsheet"
                ? "I'll compare budget to actuals, total the variances, and summarize the three largest gaps. Starting with the sheet."
                : which === "code"
                  ? "I'll load the counts, compute the per-pool totals, and write a clean CSV. Starting with the script."
                  : "I'll build a minimal 8-slide deck with a strong title, image-led sections, and a short closing. Starting with the outline.",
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
