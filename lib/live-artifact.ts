import { AGENT_LABEL, type Agent, type Artifact } from "@/lib/api";
import type { ArtifactThumb } from "@/components/relay/artifact-preview-card";

/**
 * Reading a live run's artifact: which design page it maps to, and what its title, count, meta
 * line, file list, and source are. Pure functions, so the server fixture and the client panel read
 * the same artifact the same way.
 */

export type LivePage = "slides" | "docx" | "sheet" | "code" | "map" | "diagram" | "scene";

export const LIVE_PAGE: Record<Agent, LivePage> = {
  slides: "slides",
  docx: "docx",
  spreadsheet: "sheet",
  "data-analysis": "sheet",
  code: "code",
  map: "map",
  diagram: "diagram",
  "scene-3d": "scene",
};

export const TYPE_LABEL: Record<LivePage, string> = {
  slides: "SLIDES",
  docx: "DOCX",
  sheet: "XLSX",
  code: "PY",
  map: "MAP",
  diagram: "DIAGRAM",
  scene: "3D",
};

/** Documents, sheets, and code keep a light surface; the visual artifacts own the dark stage. */
export const STAGE: Record<LivePage, "dark" | "paper"> = {
  slides: "dark",
  docx: "paper",
  sheet: "paper",
  code: "paper",
  map: "dark",
  diagram: "dark",
  scene: "dark",
};

/** The primary file each agent writes, in the order the tabs read it. */
const PRIMARY: Record<LivePage, string> = {
  slides: "slides.json",
  docx: "document.json",
  sheet: "changes.json",
  code: "solution.py",
  map: "map.json",
  diagram: "diagram.json",
  scene: "scene.jsonl",
};

export const livePage = (agent: Agent): LivePage => LIVE_PAGE[agent];

function parse<T>(text: string | undefined): T | null {
  try {
    return text ? (JSON.parse(text) as T) : null;
  } catch {
    return null;
  }
}

function lines(text: string | undefined): number {
  return text ? text.split("\n").length : 0;
}

function size(bytes: number): string {
  if (bytes >= 1_000_000) return `${(bytes / 1_000_000).toFixed(1)} MB`;
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

type DeckSlide = { title?: string; bullets?: string[]; body?: string };
type DocumentJson = { title?: string; markdown?: string; pages?: number };
type ChangesJson = { title?: string; ops?: unknown[]; findings?: unknown[] };
type MapJson = { title?: string; collection?: { features?: unknown[] } };
type DiagramJson = { title?: string; source?: string };

function primaryName(page: LivePage, files: Record<string, string>): string {
  if (page === "sheet") return files["result.csv"] ? "result.csv" : PRIMARY.sheet;
  if (page === "code") return Object.keys(files).find((n) => n.endsWith(".py")) ?? PRIMARY.code;
  return PRIMARY[page];
}

/**
 * The artifact title comes from the artifact itself: the deck's first slide, the document's title,
 * the workbook or change log, the file name, the map's title. The agent label is the last resort.
 */
export function artifactTitle(artifact: Artifact): string {
  const page = LIVE_PAGE[artifact.agent];
  const files = artifact.files;
  const fallback = AGENT_LABEL[artifact.agent];

  if (page === "slides") {
    const deck = parse<DeckSlide[]>(files["slides.json"]);
    return Array.isArray(deck) && deck[0]?.title ? deck[0].title : fallback;
  }
  if (page === "docx") {
    return parse<DocumentJson>(files["document.json"])?.title || fallback;
  }
  if (page === "sheet") {
    const changes = parse<ChangesJson>(files["changes.json"]);
    const workbook = Object.keys(artifact.binary).find((n) => n.endsWith(".xlsx"));
    return changes?.title || workbook || Object.keys(files)[0] || fallback;
  }
  if (page === "code") return primaryName(page, files);
  if (page === "map") return parse<MapJson>(files["map.json"])?.title || fallback;
  if (page === "diagram") return parse<DiagramJson>(files["diagram.json"])?.title || fallback;
  return fallback;
}

/** `1 slide`, `8 slides`: a count is never written as "1 sections". */
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The count the status bar and the card both quote: slides, sections, rows, lines, sites, nodes. */
export function artifactCount(artifact: Artifact): string {
  const page = LIVE_PAGE[artifact.agent];
  const files = artifact.files;

  if (page === "slides") {
    const deck = parse<DeckSlide[]>(files["slides.json"]);
    return Array.isArray(deck) ? plural(deck.length, "slide", "slides") : "1 deck";
  }
  if (page === "docx") {
    const doc = parse<DocumentJson>(files["document.json"]);
    if (doc?.pages) return plural(doc.pages, "page", "pages");
    // A markdown document carries no page count, so its headings stand in for sections.
    const sections = (doc?.markdown ?? "").split("\n").filter((l) => /^#{1,6}\s/.test(l)).length;
    return sections ? plural(sections, "section", "sections") : "1 document";
  }
  if (page === "sheet") {
    const rows = files["result.csv"] ? lines(files["result.csv"]) - 1 : 0;
    return rows > 0 ? plural(rows, "row", "rows") : "1 sheet";
  }
  if (page === "code") return plural(lines(files[primaryName(page, files)]), "line", "lines");
  if (page === "map") {
    const features = parse<MapJson>(files["map.json"])?.collection?.features?.length ?? 0;
    return features ? plural(features, "site", "sites") : "1 map";
  }
  if (page === "diagram") {
    const source = parse<DiagramJson>(files["diagram.json"])?.source ?? "";
    const nodes = new Set(source.match(/[A-Za-z][\w-]*\s*[[({]/g)?.map((s) => s.trim()));
    return nodes.size ? plural(nodes.size, "node", "nodes") : "1 diagram";
  }
  const elements = lines(files["scene.jsonl"]);
  return elements ? plural(elements, "element", "elements") : "1 scene";
}

/**
 * Count and size, read off the artifact the run actually produced. The chip already names the
 * family, so a type token is added only when the run wrote a real binary to quote.
 */
export function artifactMeta(artifact: Artifact): string[] {
  const binary = Object.entries(artifact.binary);
  const bytes = binary.length
    ? binary.reduce((total, [, written]) => total + written, 0)
    : JSON.stringify(artifact.files).length;
  const ext = binary[0]?.[0].split(".").pop()?.toUpperCase();
  const rest = [artifactCount(artifact), size(bytes)];
  return ext ? [ext, ...rest] : rest;
}

/** Every file the run wrote, so the Files tab is the run, not a mock. */
export function artifactFiles(artifact: Artifact): { name: string; meta: string }[] {
  const text = Object.entries(artifact.files).map(([name, body]) => ({
    name,
    meta: size(body.length),
  }));
  const binary = Object.entries(artifact.binary).map(([name, bytes]) => ({
    name,
    meta: `${size(bytes)} · binary`,
  }));
  return [...binary, ...text];
}

/** The Source tab: the primary file, verbatim. */
export function artifactSource(artifact: Artifact): string {
  const page = LIVE_PAGE[artifact.agent];
  const name = primaryName(page, artifact.files);
  return artifact.files[name] ?? JSON.stringify(artifact, null, 2);
}

const SLIDE_ARTWORK =
  "radial-gradient(115% 85% at 20% 4%, rgb(126 158 178 / 0.24) 0%, transparent 62%), linear-gradient(158deg, #222d39 0%, #0b1017 100%)";

export function thumbForAgent(agent: Agent): ArtifactThumb {
  const page = LIVE_PAGE[agent];
  if (page === "slides") return { kind: "slide", artwork: SLIDE_ARTWORK, number: "01" };
  if (page === "docx") return { kind: "document" };
  if (page === "sheet") return { kind: "sheet" };
  if (page === "code") return { kind: "code" };
  if (page === "map") return { kind: "map" };
  if (page === "diagram") return { kind: "diagram" };
  return { kind: "scene" };
}

export const artifactThumb = (artifact: Artifact): ArtifactThumb =>
  thumbForAgent(artifact.agent);

/**
 * The card's streaming line: named after what the agent is doing, not a fake percentage. The `text`
 * tool is the note channel, not work, so it never becomes the label.
 */
export function streamingLabel(lastTool?: string): string {
  if (!lastTool || lastTool === "text") return "Writing the artifact";
  return `Writing · ${lastTool}`;
}

export const isRunning = (status?: string) => status === "running";
export const isFailed = (status?: string) => status === "failed" || status === "error";
