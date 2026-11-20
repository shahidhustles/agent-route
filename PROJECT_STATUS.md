# Project status

Last updated 2026-11-20. One line per claim, each traceable to a file or a disabled feature.

## What works today

- **Model router.** Qwen3-0.6B LoRA over four Command Code models, deployed as `agent-route-outcome-router` on a Modal T4 (`training/modal_outcome_app.py`). `lib/answer.ts` calls it and falls back to DeepSeek when it is unreachable. Test n=200: 0.840 pass, 7.7 s median, ECE 0.081.
- **Agent x model router.** `routing/` embeds each task, votes for an agent, then picks a model per preference from 4,904 recorded runs. Replay on 80 tasks: `cheap` saves 37% of cost for 2.5 points of pass (CI [-10.0, +5.0]); nothing beats always-DeepSeek on pass.
- **Eight agents.** OpenCode custom agents, one per output type, run headless in `agent-route-opencode` with Anthropic's `pptx`, `docx`, `xlsx` and `frontend-design` skills. All eight passed their validators on the last live check.
- **Relay app.** Next.js on assistant-ui, streaming steps, artifact previews, reruns, thumbs verdicts, recorded-example library. The backend enforces a spend cap (`--max-usd`, default USD 0.25); the cap input belongs to the old unmounted UI, so change it with the flag.
- **Sign-in.** Clerk with Google. Signed-out card, account footer with sign-out, API routes gated.
- **Saved history.** Supabase tables and a private storage bucket, keyed on the Clerk user id. Row-level security is the only access check; no service-role key exists.

## Built, never run against real keys

- Google sign-in end to end, and Supabase saving and storage uploads. Both were tested against stubs and a throwaway Postgres; each PR lists the dashboard steps and the checks that need live keys.
- The offline evaluation in `evaluation/` still needs a merged checkpoint, which the repo does not store.

## Not started

- Held-out test for the single-call router.
- Paper figures and draft (`docs/plan.md`, phase 6).
- The fallback demo video.

## Deliberately excluded from Git

`data/`, `artifacts/`, `benchmarking/results/`, the Anthropic skill files, and local tool state. A fresh clone has no memory, no checkpoint and no raw run evidence, so it can serve the UI but cannot route.

## Known weak spots

- Docx, slides and 3D scene pass 0.3 to 0.5 for every model, so those agents cap what routing can win.
- Agent x model numbers are 10 runs per cell, one run each.
- Cached input is counted at 0.25x as an assumption; the proxy ledger is authoritative for cost.
- `routing/test_server.py` and the IFEval scorers need Python packages that no requirements file pins.
- Historical free-text runs saved before 2026-11-01 still display validation wording that overclaims what was checked.

The mid-sem deliverable routed between two models. The current repo routes between eight agents and four models; do not describe the earlier 82.875% figure as downstream task success.
