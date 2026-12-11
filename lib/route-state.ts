/** Rules the task page applies before it spends anything. Pure, so `lib/route-state.test.ts` can cover them. */

import { pct, ROUTER_MODEL_NAME } from "./api";

const titleCase = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Mirrors ROUTE_FULL in `routing/server.py`: the router reads a task whole up to this length, then only its start and end. */
export const ROUTE_READ_LIMIT = 1500;
/** The backend refuses request bodies over 2 MB. JSON escaping can double a CSV, so the file limit sits at half. */
export const CSV_LIMIT_BYTES = 1_000_000;

/** A decision belongs to the text it was made for. Any edit since then makes it stale. */
export function isStale(route: { task: { text: string } } | null, text: string): boolean {
  return !!route && route.task.text.trim() !== text.trim();
}

export function isTooLong(text: string): boolean {
  return text.trim().length > ROUTE_READ_LIMIT;
}

export function csvSizeError(file: { name: string; size: number }): string | null {
  if (file.size <= CSV_LIMIT_BYTES) return null;
  const mb = (n: number) => (n / 1_000_000).toFixed(1);
  return `${file.name} is ${mb(file.size)} MB. The limit is ${mb(CSV_LIMIT_BYTES)} MB.`;
}

/** Next tab index for an arrow key in a tablist, wrapping at both ends. Null for keys that do nothing. */
export function nextTab(key: string, index: number, count: number): number | null {
  if (key === "ArrowRight") return (index + 1) % count;
  if (key === "ArrowLeft") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

/**
 * The run a finished message should show. The polled snapshot only fills a gap; it never overrides
 * metadata that already knows the run finished, or a poll taken mid-run would leave the card stuck in
 * its streaming state, with no way to open the artifact.
 */
export function liveRun<T extends { id: string; status: string }>(
  metaRun: T | undefined,
  recovered: T | null,
  runId: string | undefined,
): T | undefined {
  const same = recovered !== null && (runId === undefined || recovered.id === runId);
  const gap = metaRun === undefined || metaRun.status === "running";
  return same && gap ? recovered : metaRun;
}

/** Measured quality of the served model router: 0.840 pass and ECE 0.081 on its 200-task split (docs/paper/results.md). */
export const ROUTER_QUALITY = { testN: 200, pass: 0.84, ece: 0.081 };

/**
 * The router reports its easy-model score but never the slug it belongs to, so name it only when exactly
 * one candidate holds that score. Otherwise the sentence keeps the numbers and drops the name.
 */
const easyModel = (probabilities: Record<string, number>, score: number) => {
  const hits = Object.entries(probabilities).filter(([, p]) => Math.abs(p - score) < 5e-4);
  return hits.length === 1 ? (ROUTER_MODEL_NAME[hits[0][0]] ?? hits[0][0]) : null;
};

/**
 * Why the model router landed on this pick, in one sentence. The served rule is a gate, not an argmax:
 * the easy model takes the task at or above its threshold, and below it the fallback keeps it. Null when
 * the payload predates the gate fields.
 */
export function routerReason(
  router: {
    probabilities: Record<string, number>;
    preference?: string;
    threshold?: number;
    easy_score?: number;
    /** "argmax" marks a chat-mode pick taken from the probabilities instead of the router's gate. */
    rule?: string;
  },
  picked: string,
): string | null {
  if (router.rule === "argmax") {
    const best = Object.entries(router.probabilities).sort((a, b) => b[1] - a[1])[0];
    if (!best) return null;
    return `Chat mode routes to the router's most likely model: ${picked} at ${pct(best[1])}.`;
  }
  const { threshold, easy_score: score } = router;
  if (typeof threshold !== "number" || typeof score !== "number") return null;
  const preference = titleCase(router.preference ?? "balanced");
  const who = easyModel(router.probabilities, score) ?? "the easy model";
  return score >= threshold
    ? `${preference} sends a task to ${who} once its score reaches ${pct(threshold)}; it scored ${pct(score)} here.`
    : `${preference} sends a task to ${who} only once its score reaches ${pct(threshold)}; it scored ${pct(score)} here, so the router kept ${picked}.`;
}
