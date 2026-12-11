import { OUTCOME_ROUTER, PROVIDER_MODEL_IDS, type ModelSlug } from "../profiles";
import { createOutcomeRouter } from "../runtime";

const BACKEND = process.env.ROUTER_BACKEND_URL ?? "http://127.0.0.1:8765";
const FALLBACK = PROVIDER_MODEL_IDS[OUTCOME_ROUTER.fallback as ModelSlug] as string;

/**
 * What chat mode decided, after taking the router's own top candidate. `rule: "argmax"` is the record
 * that no preference gate was applied, so the reply panel never explains a threshold for a chat answer.
 */
export type RouterPick = {
  model_slug: string;
  confidence: number;
  probabilities: Record<string, number>;
  routing_ms?: number;
  rule: "argmax";
};

/** The candidate the router rates highest. Chat mode has no gate, so this is the whole decision. */
export function mostLikely(probabilities: Record<string, number> | undefined) {
  let best: [string, number] | null = null;
  for (const [slug, probability] of Object.entries(probabilities ?? {}))
    if (typeof probability === "number" && (!best || probability > best[1])) best = [slug, probability];
  return best;
}

/**
 * The Modal model router scores every candidate; chat mode routes to the most likely one and makes one
 * Command Code call. No preference: the router's own probabilities are the decision, nothing gates it.
 */
export async function routeAnswer(text: string) {
  let router: RouterPick | null = null;
  let routerError: string | undefined;
  let model = FALLBACK;
  const { MODAL_ROUTER_URL, MODAL_PROXY_TOKEN_ID, MODAL_PROXY_TOKEN_SECRET } = process.env;
  try {
    if (!MODAL_ROUTER_URL || !MODAL_PROXY_TOKEN_ID || !MODAL_PROXY_TOKEN_SECRET)
      throw new Error("Modal router is not configured (MODAL_* in .env.modal)");
    const route = createOutcomeRouter({
      url: MODAL_ROUTER_URL,
      tokenId: MODAL_PROXY_TOKEN_ID,
      tokenSecret: MODAL_PROXY_TOKEN_SECRET,
    });
    // The endpoint requires a preference, but its pick is ignored: only the probabilities are read.
    const scored = await route({ user_task: text, preference: "balanced" });
    const [slug, probability] =
      mostLikely(scored.probabilities) ?? ([scored.model_slug, scored.confidence] as [string, number]);
    model = PROVIDER_MODEL_IDS[slug as ModelSlug] ?? FALLBACK;
    router = {
      model_slug: slug,
      confidence: probability,
      probabilities: scored.probabilities,
      routing_ms: scored.routing_ms,
      rule: "argmax",
    };
  } catch (error) {
    routerError = `${error instanceof Error ? error.message : String(error)}; used ${FALLBACK}`;
  }

  return { model, router, routerError };
}

export async function answer(text: string) {
  const { model, router, routerError } = await routeAnswer(text);
  const response = await fetch(`${BACKEND}/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ text, model }),
  });
  const body = await response.json();
  return { ok: response.ok, status: response.status, body, router, routerError };
}
