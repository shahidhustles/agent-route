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

export const USER_MESSAGE =
  "Make me a deck about the relationship between water, light, and the human form. Minimal, cinematic, 8 slides.";

export const ASSISTANT_MESSAGE =
  "I'll build a minimal 8-slide deck with a strong title, image-led sections, and a short closing. Starting with the outline.";

export const STEPS: readonly StudioStep[] = [
  { id: "route", label: "Route", text: "Routed to Slides · GLM 5.3 Flash" },
  { id: "write", label: "Write", text: "Wrote 8 slides" },
  { id: "export", label: "Export", text: "Exported deck.pptx" },
];

export const SIDEBAR_CHATS: readonly StudioChat[] = [
  { id: "water", title: "Water and light deck", time: "2m" },
  { id: "budget", title: "Q3 budget analysis", time: "1h" },
  { id: "lisbon", title: "Lisbon map", time: "3h" },
  { id: "immune", title: "Immune system report", time: "1d" },
];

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
