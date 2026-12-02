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
};

export const FOLLOW_UPS: Record<PreviewPage, readonly string[]> = {
  slides: ["Add speaker notes", "Make the tone warmer", "Export as PDF"],
  docx: ["Tighten the intro", "Add a second figure", "Export as PDF"],
  sheet: ["Show the variance chart", "Add a note column", "Export as CSV"],
};

const BASE_CHATS: readonly StudioChat[] = [
  { id: "water", title: "Water and light deck", time: "2m" },
  { id: "budget", title: "Q3 budget analysis", time: "1h" },
  { id: "lisbon", title: "Lisbon map", time: "3h" },
  { id: "immune", title: "Immune system report", time: "1d" },
];

const TIDAL_CHAT: StudioChat = { id: "tidal", title: "Tidal Pools field guide", time: "1d" };

/** The document page has its own saved chat, so the sidebar shows what is open. */
export const SIDEBAR_CHATS: Record<PreviewPage, readonly StudioChat[]> = {
  slides: BASE_CHATS,
  docx: [...BASE_CHATS.slice(0, 3), TIDAL_CHAT],
  sheet: BASE_CHATS,
};

export const ACTIVE_CHAT: Record<PreviewPage, string> = {
  slides: "water",
  docx: "tidal",
  sheet: "budget",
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
