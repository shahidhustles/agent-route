import { z } from "zod";
import { AGENTS, PREFERENCES } from "./api";
const estimate = z.object({
  model: z.string(),
  p_pass: z.number(),
  wall_s: z.number(),
  cost_usd: z.number(),
  runs_seen: z.number(),
});
const decision = z.object({
  agent: z.enum(AGENTS),
  model: z.string(),
  reasoning: z.string(),
  confidence: z.object({ agent: z.number(), model: z.number() }),
  runner_up: z.object({
    agent: z.object({ agent: z.enum(AGENTS), share: z.number() }).nullable(),
    model: z.object({ model: z.string() }).passthrough().nullable(),
  }),
  estimates: z.array(estimate),
  format_hint: z.enum(AGENTS).nullable().optional(),
});
const artifact = z.object({
  agent: z.enum(AGENTS),
  files: z.record(z.string(), z.string()),
  binary: z.record(z.string(), z.number()),
  contract: z.literal("files").optional(),
});
export const chatMeta = z.object({
  preference: z.enum(PREFERENCES).optional(),
  agentMode: z.boolean().optional(),
  failed: z.boolean().optional(),
  runId: z.string().optional(),
  run: z
    .object({
      id: z.string(),
      text: z.string(),
      agent: z.enum(AGENTS),
      model: z.string(),
      marked: z.boolean().nullable(),
      marked_implicitly: z.boolean().nullable().optional(),
      status: z.string(),
      /** Tool calls so far, so a card keeps moving after this tab's event stream drops. */
      tools: z.number().optional(),
      last_tool: z.string().nullable().optional(),
      artifact: artifact.nullable(),
      result: z
        .object({
          cost_usd: z.number().optional(),
          wall_s: z.number().optional(),
          appended: z.boolean().optional(),
          detail: z.string().optional(),
          status: z.string().optional(),
          final_text: z.string().optional(),
          contract: z
            .object({ passed: z.boolean(), detail: z.string() })
            .passthrough()
            .nullable()
            .optional(),
        })
        .passthrough()
        .nullable(),
    })
    .optional(),
  route: z
    .object({
      agents: z.array(z.object({ agent: z.enum(AGENTS), share: z.number() })),
      decisions: z.object({
        cheap: decision,
        balanced: decision,
        fast: decision,
        accurate: decision,
      }),
    })
    .optional(),
  routing: z
    .object({
      model: z.string(),
      router: z
        .object({
          probabilities: z.record(z.string(), z.number()),
          confidence: z.number(),
          routing_ms: z.number(),
          /** The gate the served router applied: the easy model wins only at or above `threshold`. */
          preference: z.string().optional(),
          threshold: z.number().optional(),
          easy_score: z.number().optional(),
          /** "argmax" when chat mode took the router's most likely model instead of its gated pick. */
          rule: z.string().optional(),
        })
        .passthrough()
        .nullable(),
      routerError: z.string().optional(),
    })
    .optional(),
  answer: z.object({ model: z.string(), cost_usd: z.number(), wall_s: z.number() }).optional(),
});
export type ChatMeta = z.infer<typeof chatMeta>;
export type ArtifactSelection = {
  artifact: z.infer<typeof artifact>;
  title: string;
  docxHref: string;
  runId?: string;
  /** The run's own state, so the window can show a streaming stage or a failed one. */
  status?: "running" | "passed" | "failed" | "stopped" | "error";
  /** The run's failure detail, shown inside the failed stage. */
  detail?: string;
  model?: string;
  cost?: number;
  wall?: number;
};
