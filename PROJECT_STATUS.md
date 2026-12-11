# Project status

Last updated 2026-12-11. One line per claim, each traceable to a file or a disabled feature.

## What works today

- **Model router.** Qwen3-0.6B LoRA over four Command Code models, deployed as `agent-route-outcome-router` on a Modal T4 (`training/modal_outcome_app.py`). `lib/answer.ts` calls it and routes chat to its most likely candidate, with a DeepSeek fallback when it is unreachable; no preference applies to chat. The gated rule measured 0.840 pass at 7.7 s median on n=200, the served top-candidate rule 0.755 at 4.1 s, ECE 0.081 on the top pick.
- **Agent x model router.** `routing/` embeds each task, votes for an agent, then picks a model per preference from 4,904 recorded runs. Replay on 80 tasks: `cheap` saves 37% of cost for 2.5 points of pass (CI [-10.0, +5.0]); nothing beats always-DeepSeek on pass.
- **Eight agents.** OpenCode custom agents, one per output type, run headless in `agent-route-opencode` with Anthropic's `pptx`, `docx`, `xlsx` and `frontend-design` skills. All eight passed their validators on the last live check.
- **Relay app.** Next.js on assistant-ui, streaming steps, artifact previews, reruns, thumbs verdicts, recorded-example library. The backend enforces a spend cap (`--max-usd`, default USD 0.25); the sidebar's Spend line shows it and edits it in place. A rerun with a different agent or model marks the unmarked original run bad, so the memory's verdicts do not wait on a thumbs click; verdict rewrites of `online.jsonl` are atomic over rotating dated backups, and a corrupt line is skipped at load instead of stopping the backend.
- **Sign-in.** Clerk with Google. Signed-out card, account footer with sign-out, API routes gated.
- **Saved history.** Supabase tables keyed on the Clerk user id, with a private storage bucket for generated files. The app sends the Clerk session token, Supabase verifies it against Clerk's issuer, and `user_id` defaults to the token's `sub`, so row-level security is the only access check and no service-role key exists (or is accepted).

## Verified live by hand

- Google sign-in with real Clerk keys and Supabase history with real Supabase keys, checked from the chat UI on 2026-12-02: the signed-in client reached the tables as `authenticated` with the Clerk `sub` as `user_id`, and a code run (`20261202-152453-309e`, GLM 5.3 Flash, USD 0.003046) wrote its conversation, both messages and its run row with the inline artifact. A thumbs click wrote `runs.verdict`, and a full reload brought the chat back in the sidebar with its steps, artifact card and the vote still pressed. A code run's files are text in the run row, so this check did not touch Storage.
- Supabase Storage with the same keys, checked on 2026-12-02: a diagram run (`20261202-155332-d314`) uploaded `report.html` to `artifacts/<clerk user id>/<run id>/`, `runs.files` recorded the object, and `/api/runs/<id>/view/report.html` still returned the page with its CSP after the backend's own copy was moved away, so the Next route read Storage and not the fallback. A write into another owner's folder was refused by row-level security, because the first folder segment has to match the token's `sub`. One trap: `GET /storage/v1/bucket/artifacts` answers `404 NoSuchBucket` and `GET /storage/v1/bucket` answers `[]` for that role even while all of this works, because the migration adds no policy on `storage.buckets`; read the 404 as not listed, not missing, and test a bucket by writing a file into it.
- All eight agents generated artifacts live on 2026-11-02 (per-agent live costs in `docs/paper/results.md` under Live agents).
- End-to-end check from the chat UI on 2026-11-23 (run `20261123-101411-63e4`): Google sign-in with live Clerk keys, the router picked data-analysis (0.53 vote) and GLM under `balanced` at USD 0.0025, the run streamed its steps, the verdict marking moved the memory (GLM on data-analysis 10 to 11 counted runs, estimated pass 0.98 to 0.85), and the sidebar spend line tracked it. The provider refused the model call on an empty Command Code balance (`insufficient credits`), so no artifact was produced; the failure is recorded as a failed contract, not an app error.
- The offline evaluation in `evaluation/` still needs a merged checkpoint, which the repo does not store.

## Not started

- IEEE draft. Searched for everywhere reachable on 2026-11-23: not in the repo or its full history (all branches, checkpoint refs, worktrees), not in `artifacts/`, `benchmarking/results/`, any folder on this machine, or any of this environment's 344 threads. If it lives on another machine or an online editor, drop the files or numbers here and they will be wired into `docs/paper/`. The paper figures exist now: `docs/paper/figures/`, regenerated offline by `scripts/make-figures.py`.
- The fallback demo video.

## Deliberately excluded from Git

`data/`, `artifacts/`, `benchmarking/results/`, the Anthropic skill files, and local tool state. A fresh clone has no memory, no checkpoint and no raw run evidence, so it can serve the UI but cannot route.

## Known weak spots

- Docx, slides and 3D scene pass 0.3 to 0.5 for every model, so those agents cap what routing can win.
- The single-call router has no live held-out run: scoped out on 2026-12-11, so the paper's held-out evidence is the offline replay on the 200-task family-isolated test split, with the live run named as future work.
- Agent x model numbers are 10 runs per cell, one run each.
- Cached input is counted at 0.25x as an assumption; the proxy ledger is authoritative for cost.
- `routing/test_server.py` and the IFEval scorers need Python packages that no requirements file pins.
- Historical free-text runs saved before 2026-11-01 still display validation wording that overclaims what was checked.

The mid-sem deliverable routed between two models. The current repo routes between eight agents and four models; do not describe the earlier 82.875% figure as downstream task success.
