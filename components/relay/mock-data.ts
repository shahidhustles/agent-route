import type { PreviewPage } from "@/lib/preview-page";

/**
 * Mock content for the design preview. The preview route and both variants read from here, so the
 * before and after screens compare the same deck, the same chat, and the same metadata.
 */

export type StudioSlide = {
  id: string;
  number: string;
  /** Only the slide artwork uses a gradient; everything else in the shell is flat colour. */
  artwork: string;
  title: string;
  subtitle: string;
};

export type StudioStep = {
  id: string;
  label: string;
  text: string;
};

export type StudioChat = {
  id: string;
  title: string;
  time: string;
};

/** Deep navy-charcoal, one soft highlight, no second hue. */
const slideArtwork = (top: string, bottom: string, glow: string) =>
  `radial-gradient(115% 85% at 20% 4%, ${glow} 0%, transparent 62%), linear-gradient(158deg, ${top} 0%, ${bottom} 100%)`;

export const DECK: readonly StudioSlide[] = [
  {
    id: "title",
    number: "01",
    artwork: slideArtwork("#222d39", "#0b1017", "rgb(126 158 178 / 0.24)"),
    title: "Between Surface and Silence",
    subtitle: "A visual journey through water, light, and the human form",
  },
  {
    id: "surface",
    number: "02",
    artwork: slideArtwork("#1b2731", "#0a0f14", "rgb(150 176 190 / 0.18)"),
    title: "The Surface",
    subtitle: "Where light first meets the body of water",
  },
  {
    id: "refraction",
    number: "03",
    artwork: slideArtwork("#26323b", "#0c1116", "rgb(104 136 158 / 0.22)"),
    title: "Refraction",
    subtitle: "Form dissolving into moving light",
  },
  {
    id: "body",
    number: "04",
    artwork: slideArtwork("#1e262c", "#090d11", "rgb(168 156 138 / 0.16)"),
    title: "The Body",
    subtitle: "Weight, buoyancy, and the shape of breath",
  },
  {
    id: "undercurrent",
    number: "05",
    artwork: slideArtwork("#18242e", "#0a0f13", "rgb(120 148 166 / 0.2)"),
    title: "Undercurrent",
    subtitle: "What moves below what we can see",
  },
  {
    id: "silence",
    number: "06",
    artwork: slideArtwork("#151d24", "#080b0f", "rgb(138 160 172 / 0.14)"),
    title: "Silence",
    subtitle: "The pause between two waves",
  },
  {
    id: "return",
    number: "07",
    artwork: slideArtwork("#202b35", "#0b1015", "rgb(146 170 184 / 0.18)"),
    title: "Return",
    subtitle: "Coming back to the surface",
  },
  {
    id: "closing",
    number: "08",
    artwork: slideArtwork("#1c2429", "#090c10", "rgb(160 148 132 / 0.15)"),
    title: "Closing",
    subtitle: "Notes on light, water, and the human form",
  },
];

export const SLIDE_COUNT = DECK.length;

export const DECK_NOTES = "Open on the title. Hold for two beats, then move to the first image.";

/** The document bar owns the separator, the card shows the joined line. */
export const FILE_META_PARTS = ["PPTX", "8 slides", "1.4 MB"] as const;
export const FILE_META = FILE_META_PARTS.join(" · ");
export const RUN_META = {
  agent: "Slides",
  model: "GLM 5.3 Flash",
  cost: "$0.003",
  wall: "14.2 s",
} as const;

export const STEPS: readonly StudioStep[] = [
  { id: "route", label: "Route", text: "Routed to Slides · GLM 5.3 Flash" },
  { id: "write", label: "Write", text: "Wrote 8 slides" },
  { id: "export", label: "Export", text: "Exported deck.pptx" },
];

export type StudioConversation = {
  user: string;
  assistant: string;
  steps: readonly StudioStep[];
};

/** Each page asks for the artifact it shows, so the chat and the window agree. */
export const CONVERSATIONS: Record<PreviewPage, StudioConversation> = {
  slides: {
    user: "Make me a deck about the relationship between water, light, and the human form. Minimal, cinematic, 8 slides.",
    assistant:
      "I'll build a minimal 8-slide deck with a strong title, image-led sections, and a short closing. Starting with the outline.",
    steps: STEPS,
  },
  docx: {
    user: "Write a short field guide page about tidal pools. Calm, observational, one figure.",
    assistant:
      "I'll write a six-page field guide with a title page, a short intro, one figure, and a pull quote. Starting with page one.",
    steps: [
      { id: "route", label: "Route", text: "Routed to Document · GLM 5.3 Flash" },
      { id: "write", label: "Write", text: "Wrote 6 pages" },
      { id: "export", label: "Export", text: "Exported document.docx" },
    ],
  },
  sheet: {
    user: "Review the Q3 budget and flag the biggest variances.",
    assistant:
      "I'll compare budget to actuals, total the variances, and summarize the three largest gaps. Starting with the sheet.",
    steps: [
      { id: "route", label: "Route", text: "Routed to Spreadsheet · GLM 5.3 Flash" },
      { id: "read", label: "Read", text: "Read 7 categories" },
      { id: "export", label: "Export", text: "Exported workbook.xlsx" },
    ],
  },
  code: {
    user: "Write a Python script that summarizes the tide-pool counts and saves a CSV.",
    assistant:
      "I'll load the counts, compute the per-pool totals, and write a clean CSV. Starting with the script.",
    steps: [
      { id: "route", label: "Route", text: "Routed to Code · GLM 5.3 Flash" },
      { id: "write", label: "Write", text: "Wrote 84 lines" },
      { id: "export", label: "Export", text: "Exported solution.py" },
    ],
  },
  map: {
    user: "Map the six tide-pool sites around Lisbon with short access notes.",
    assistant:
      "I'll place the six sites on a dark map, add the access notes, and export an interactive page. Starting with the map.",
    steps: [
      { id: "route", label: "Route", text: "Routed to Map · GLM 5.3 Flash" },
      { id: "place", label: "Place", text: "Placed 6 sites" },
      { id: "export", label: "Export", text: "Exported map.html" },
    ],
  },
  diagram: {
    user: "Diagram the tide-pool food web for the field guide.",
    assistant:
      "I'll map the producers, grazers, and predators, then export it as a clean SVG-ready diagram. Starting with the nodes.",
    steps: [
      { id: "route", label: "Route", text: "Routed to Diagram · GLM 5.3 Flash" },
      { id: "build", label: "Build", text: "Built 12 nodes" },
      { id: "export", label: "Export", text: "Exported diagram.html" },
    ],
  },
  scene: {
    user: "Build a 3D cross-section of a tide pool at low tide.",
    assistant:
      "I'll model the shelf, the pool, and the water line, then export an orbitable scene. Starting with the geometry.",
    steps: [
      { id: "route", label: "Route", text: "Routed to 3D scene · GLM 5.3 Flash" },
      { id: "build", label: "Build", text: "Built the shelf and pool" },
      { id: "export", label: "Export", text: "Exported scene.html" },
    ],
  },
};

export const FOLLOW_UPS: Record<PreviewPage, readonly string[]> = {
  slides: ["Add speaker notes", "Make the tone warmer", "Export as PDF"],
  docx: ["Tighten the intro", "Add a second figure", "Export as PDF"],
  sheet: ["Show the variance chart", "Add a note column", "Export as CSV"],
  code: ["Add a chart", "Handle missing pools", "Run the script"],
  map: ["Add photos", "Show the tide times", "Export as image"],
  diagram: ["Add a legend", "Simplify the labels", "Export as SVG"],
  scene: ["Add labels", "Animate the tide", "Export as GLB"],
};

const BASE_CHATS: readonly StudioChat[] = [
  { id: "water", title: "Water and light deck", time: "2m" },
  { id: "budget", title: "Q3 budget analysis", time: "1h" },
  { id: "lisbon", title: "Lisbon map", time: "3h" },
  { id: "immune", title: "Immune system report", time: "1d" },
];

const TIDAL_CHAT: StudioChat = { id: "tidal", title: "Tidal Pools field guide", time: "1d" };
const LISBON_SITES: StudioChat = { id: "lisbon-sites", title: "Lisbon field sites", time: "3h" };
const SCRIPT_CHAT: StudioChat = { id: "script", title: "Tide-pool counts script", time: "4h" };
const FOOD_WEB: StudioChat = { id: "foodweb", title: "Tide-pool food web", time: "2d" };
const SECTION: StudioChat = { id: "section", title: "Tide-pool cross-section", time: "2d" };

/** Every page opens the chat it belongs to, so the sidebar shows what is in the main column. */
export const SIDEBAR_CHATS: Record<PreviewPage, readonly StudioChat[]> = {
  slides: BASE_CHATS,
  docx: [...BASE_CHATS.slice(0, 3), TIDAL_CHAT],
  sheet: BASE_CHATS,
  code: [BASE_CHATS[0], BASE_CHATS[1], LISBON_SITES, SCRIPT_CHAT],
  map: [BASE_CHATS[0], BASE_CHATS[1], LISBON_SITES, SCRIPT_CHAT],
  diagram: [BASE_CHATS[0], BASE_CHATS[1], FOOD_WEB, SCRIPT_CHAT],
  scene: [BASE_CHATS[0], BASE_CHATS[1], SECTION, FOOD_WEB],
};

export const ACTIVE_CHAT: Record<PreviewPage, string> = {
  slides: "water",
  docx: "tidal",
  sheet: "budget",
  code: "script",
  map: "lisbon-sites",
  diagram: "foodweb",
  scene: "section",
};

export const SPEND = { used: "$0.42", cap: "$5.00", ratio: 0.084 } as const;

export const ACCOUNT = { name: "Shahid", email: "shahid@example.com" } as const;

export const ARTIFACT_TITLE = "Between Surface and Silence";

/** The Source tab for the slide window. Small on purpose: page 1 only needs the tab to be real. */
export const DECK_SOURCE = `{
  "title": "Between Surface and Silence",
  "subtitle": "A visual journey through water, light, and the human form",
  "theme": "cinematic-dark",
  "slides": [
    { "kind": "title", "notes": "Open on the title. Hold two beats." },
    { "kind": "image", "source": "surface-01.jpg" },
    { "kind": "image", "source": "refraction-02.jpg" }
  ]
}`;

export const DECK_FILES = [
  { name: "deck.pptx", meta: "1.4 MB" },
  { name: "slides.json", meta: "6.2 KB" },
  { name: "notes.md", meta: "1.1 KB" },
] as const;

export type StudioFile = { name: string; meta: string };

/** Page 2: the document the paper stage has to hold. */
export const DOC = {
  title: "Tidal Pools: A Field Guide",
  subtitle: "Life at the edge of the tide",
  paragraphs: [
    "At low tide the shelf shows itself: a plain of dark rock, ridged and pitted, holding water in every hollow the sea has not yet taken back. The pools are small, and each one is a different age.",
    "Walk slowly. The edge of a pool is where the most life is, and the least room to stand. A shadow across the surface is enough to send a dozen creatures into cover.",
  ],
  quote: "The pool is a clock you can stand in.",
  figure: "Figure 1 · The rock shelf at low tide, forty minutes before the turn.",
  notes: {
    label: "Field notes",
    items: [
      "Anemones open in the shade.",
      "Crabs move on the turn.",
      "Sculpins hold their ground.",
    ],
    closing: "The guide returns to the same six pools at dawn, noon, and dusk.",
  },
  footer: { left: "Tidal Pools", right: "1 / 6" },
  fileMeta: ["DOCX", "6 pages", "240 KB"],
} as const;

export const DOC_SOURCE = `# Tidal Pools: A Field Guide

*Life at the edge of the tide*

At low tide the shelf shows itself: a plain of dark rock,
ridged and pitted, holding water in every hollow the sea
has not yet taken back.

> The pool is a clock you can stand in.

![The rock shelf at low tide](figures/shelf-01.jpg)

---
Tidal Pools · 1 / 6`;

export const DOC_FILES: readonly StudioFile[] = [
  { name: "tidal-pools.docx", meta: "240 KB" },
  { name: "tidal-pools.md", meta: "4.1 KB" },
  { name: "figures/shelf-01.jpg", meta: "88 KB" },
];

/** Page 2: the spreadsheet the paper stage has to hold. */
export type SheetRow = {
  id: string;
  category: string;
  budget: number;
  actual: number;
  variance: number;
};

export const SHEET = {
  title: "Q3 Budget Review",
  columns: ["Category", "Budget", "Actual", "Variance"],
  rows: [
    { id: "eng", category: "Engineering", budget: 420_000, actual: 438_200, variance: -18_200 },
    { id: "design", category: "Design", budget: 180_000, actual: 164_500, variance: 15_500 },
    { id: "research", category: "Research", budget: 260_000, actual: 271_900, variance: -11_900 },
    { id: "ga", category: "G&A", budget: 140_000, actual: 128_400, variance: 11_600 },
    { id: "marketing", category: "Marketing", budget: 210_000, actual: 226_800, variance: -16_800 },
    { id: "support", category: "Support", budget: 90_000, actual: 84_200, variance: 5_800 },
  ] satisfies readonly SheetRow[],
  total: { category: "Total", budget: 1_300_000, actual: 1_314_000, variance: -14_000 },
  summary: [
    { id: "budget", label: "Budget", value: "$1.30M", sign: "flat" },
    { id: "actual", label: "Actual", value: "$1.31M", sign: "flat" },
    { id: "variance", label: "Variance", value: "-$14.0K", sign: "neg" },
  ],
  tabs: ["Budget", "Actuals", "Assumptions"],
  fileMeta: ["XLSX", "3 sheets", "86 KB"],
} as const;

export const SHEET_SOURCE = `Category,Budget,Actual,Variance
Engineering,420000,438200,-18200
Design,180000,164500,15500
Research,260000,271900,-11900
G&A,140000,128400,11600
Marketing,210000,226800,-16800
Support,90000,84200,5800
Total,1300000,1314000,-14000`;

export const SHEET_FILES: readonly StudioFile[] = [
  { name: "q3-budget.xlsx", meta: "86 KB" },
  { name: "q3-budget.csv", meta: "1.8 KB" },
  { name: "summary.md", meta: "0.9 KB" },
];

/** Page 3: the script the code stage has to hold. */
export const CODE = {
  file: "tidal_pool_analysis.py",
  fileMeta: ["Python", "84 lines", "3.2 KB"],
  script: `"""Summarize tide-pool counts and write one row per pool."""

from __future__ import annotations

import argparse
import csv
from collections import defaultdict
from pathlib import Path

SOURCE = Path("counts.csv")
TARGET = Path("summary.csv")
POOLS = ("Adraga", "Cabo Raso", "Grande", "Arrábida", "Ursa", "Cascais")


def load_counts(path: Path) -> dict[str, list[int]]:
    """Read the survey file into one list of counts per pool."""
    counts: dict[str, list[int]] = defaultdict(list)
    with path.open(newline="") as handle:
        for row in csv.DictReader(handle):
            pool = row["pool"].strip()
            if pool not in POOLS:
                continue
            counts[pool].append(int(row["count"]))
    return counts


def summarize(counts: dict[str, list[int]]) -> list[dict[str, object]]:
    """Total and average each pool, keeping the survey order."""
    rows: list[dict[str, object]] = []
    for pool in POOLS:
        values = counts.get(pool, [])
        total = sum(values)
        mean = round(total / len(values), 1) if values else 0.0
        rows.append({"pool": pool, "samples": len(values),
                     "total": total, "mean": mean})
    return rows


def write_summary(rows: list[dict[str, object]], path: Path) -> None:
    fields = ["pool", "samples", "total", "mean"]
    with path.open("w", newline="") as handle:
        writer = csv.DictWriter(handle, fieldnames=fields)
        writer.writeheader()
        writer.writerows(rows)


def describe(rows: list[dict[str, object]]) -> str:
    """One line per pool, names padded to the widest."""
    width = max(len(str(row["pool"])) for row in rows)
    lines = []
    for row in rows:
        name = str(row["pool"]).ljust(width)
        lines.append(f"{name} {row['total']:>5} {row['mean']:>6}")
    return "\\n".join(lines)


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--source", type=Path, default=SOURCE)
    parser.add_argument("--target", type=Path, default=TARGET)
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    rows = summarize(load_counts(args.source))
    write_summary(rows, args.target)
    print(describe(rows))
    top = sorted(rows, key=lambda row: row["total"], reverse=True)[:3]
    for row in top:
        print(f"{row['pool']:<12} {row['total']:>5}")


if __name__ == "__main__":
    main()`,
} as const;

export const CODE_SOURCE = CODE.script;

export const CODE_FILES: readonly StudioFile[] = [
  { name: "tidal_pool_analysis.py", meta: "3.2 KB" },
  { name: "counts.csv", meta: "640 B" },
  { name: "summary.csv", meta: "210 B" },
];

/** Page 3: the map. Positions are in the stage's 1000x760 viewBox. */
export type MapSite = {
  id: string;
  name: string;
  note: string;
  x: number;
  y: number;
};

export const MAP = {
  title: "Lisbon Field Sites",
  fileMeta: ["HTML", "6 sites", "1.8 MB"],
  sites: [
    { id: "grande", name: "Praia Grande", note: "Boardwalk at the north end.", x: 231, y: 116 },
    { id: "ursa", name: "Praia da Ursa", note: "Steep path from the cliff.", x: 205, y: 186 },
    { id: "adraga", name: "Praia da Adraga", note: "Steps down from the car park.", x: 198, y: 250 },
    { id: "raso", name: "Cabo Raso", note: "Lighthouse track, 10 min.", x: 211, y: 318 },
    { id: "cascais", name: "Cascais", note: "Town steps, 3 min.", x: 257, y: 386 },
    {
      id: "arrabida",
      name: "Portinho da Arrábida",
      note: "Shore road, low tide only.",
      x: 700,
      y: 508,
    },
  ] satisfies readonly MapSite[],
} as const;

export const MAP_SOURCE = `<div id="map" data-pitch="0" data-sites="6"></div>
<script>
  const sites = [
    { name: "Praia da Adraga", lng: -9.472, lat: 38.803 },
    { name: "Cabo Raso",      lng: -9.486, lat: 38.710 },
    { name: "Praia Grande",   lng: -9.475, lat: 38.807 },
    { name: "Portinho",       lng: -8.983, lat: 38.483 },
    { name: "Praia da Ursa",  lng: -9.490, lat: 38.792 },
    { name: "Cascais",        lng: -9.421, lat: 38.698 },
  ];
  new maplibregl.Map({ container: "map", style: "dark-matter" });
</script>`;

export const MAP_FILES: readonly StudioFile[] = [
  { name: "map.html", meta: "1.8 MB" },
  { name: "sites.geojson", meta: "4.2 KB" },
  { name: "access-notes.md", meta: "1.1 KB" },
];

/** Page 3: the food web. Twelve nodes, fifteen edges. */
export const DIAGRAM = {
  title: "Tide Pool Food Web",
  fileMeta: ["HTML", "12 nodes", "420 KB"],
  definition: `flowchart TD
  sun["Sunlight"] --> algae["Algae"]
  sun --> diatoms["Diatoms"]
  diatoms --> amphipod["Amphipods"]
  detritus["Detritus"] --> amphipod
  detritus --> worm["Polychaetes"]
  algae --> limpet["Limpets"]
  algae --> winkle["Periwinkles"]
  limpet --> crab["Shore crabs"]
  winkle --> crab
  amphipod --> blenny["Blenny"]
  worm --> blenny
  crab --> anemone["Anemones"]
  crab --> gull["Herring gull"]
  blenny --> gull
  blenny --> anemone`,
} as const;

export const DIAGRAM_SOURCE = DIAGRAM.definition;

export const DIAGRAM_FILES: readonly StudioFile[] = [
  { name: "diagram.html", meta: "420 KB" },
  { name: "foodweb.mmd", meta: "1.2 KB" },
  { name: "diagram.svg", meta: "38 KB" },
];

/** Page 3: the scene. A presentational cross-section stands in for the WebGL canvas. */
export const SCENE = {
  title: "Tide Pool Cross-Section",
  fileMeta: ["HTML", "1 scene", "2.1 MB"],
} as const;

export const SCENE_SOURCE = `{
  "kind": "scene",
  "camera": { "distance": 8, "pitch": 28, "orbit": true },
  "objects": [
    { "type": "shelf", "profile": "stepped", "material": "rock" },
    { "type": "pool", "depth": 0.4, "surface": "water" },
    { "type": "waterline", "at": 0.32, "style": "dashed" }
  ]
}`;

export const SCENE_FILES: readonly StudioFile[] = [
  { name: "scene.html", meta: "2.1 MB" },
  { name: "shelf.glb", meta: "1.4 MB" },
  { name: "scene.json", meta: "6.8 KB" },
];

/**
 * Page 4: the card's streaming copy and how far along the artifact is. One label per page keeps the
 * card honest: a deck is counted in slides, a script in lines, a map in sites.
 */
export const CARD_PROGRESS: Record<PreviewPage, { label: string; progress: number }> = {
  slides: { label: "Writing 4 of 8 slides", progress: 0.5 },
  docx: { label: "Writing 3 of 6 pages", progress: 0.5 },
  sheet: { label: "Filling 4 of 8 rows", progress: 0.5 },
  code: { label: "Writing 42 of 84 lines", progress: 0.5 },
  map: { label: "Placing 4 of 6 sites", progress: 0.66 },
  diagram: { label: "Building 7 of 12 nodes", progress: 0.58 },
  scene: { label: "Building the shelf and pool", progress: 0.42 },
};

/**
 * Page 4: what the window's loading stage counts while it converts. `ghost` picks the shape of the
 * skeleton the shimmer sits in.
 */
export const LOADING_COPY: Record<PreviewPage, { counter: string; ghost: "slide" | "page" }> = {
  slides: { counter: "Page 3 of 8", ghost: "slide" },
  docx: { counter: "Page 1 of 6", ghost: "page" },
  sheet: { counter: "Sheet 1 of 3", ghost: "page" },
  code: { counter: "Line 42 of 84", ghost: "page" },
  map: { counter: "6 sites", ghost: "page" },
  diagram: { counter: "12 nodes", ghost: "page" },
  scene: { counter: "1 scene", ghost: "page" },
};
