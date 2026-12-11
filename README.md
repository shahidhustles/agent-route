# Agent Route

Agent Route picks an agent and a model for a task, runs the agent in a sandbox, and shows the file it produced. It is the EDI end-sem project: a learned model router, an agent x model router that learns from recorded runs, and the Relay chat app that puts both in front of a user.

Repository: **https://github.com/shahidhustles/agent-route**

Start with [docs/plan.md](docs/plan.md) for the phase-by-phase state. [docs/paper/results.md](docs/paper/results.md) holds the measured numbers and the run IDs behind them.

## Three layers

| Layer | Where | What it does |
|---|---|---|
| Model router | `training/`, `runtime.ts` | Qwen3-0.6B LoRA classifier over four Command Code models. Served from a Modal T4 endpoint (`training/modal_outcome_app.py`) as `outcome-router-4m-v1`. |
| Agent x model router | `routing/`, `agents/` | Embeds the task, votes for an agent over past task labels, then estimates each model's pass rate, wall time and cost for that agent from 4,904 recorded runs. Runs the chosen agent through OpenCode. |
| Relay app | `app/`, `components/`, `lib/` | Next.js chat UI on assistant-ui. Google sign-in through Clerk, chats and runs saved per user in Supabase, live agent steps, and a preview for each output type. |

## How one request flows

1. The browser sends the task to `/api/chat`.
2. `routing/server.py` embeds the task with bge-small-en-v1.5 and retrieves the nearest past tasks.
3. The kNN vote picks an agent. Below 50% of the vote the backend still returns a pick and flags `low_vote`; the chat app does not stop to ask, so use the reply's information dialog to change the agent and rerun.
4. For that agent, each pool model gets a pass probability, wall time and cost. The preference decides: `accurate` takes the highest pass rate, `balanced` and `cheap` take the cheapest model within a tolerance of DeepSeek's pass rate, `fast` takes the fastest of those. A model with fewer than 3 runs on that agent never replaces DeepSeek.
5. The agent runs headless in the Docker sandbox as `opencode run --agent <agent> -m <model>`, and its progress streams back as tool steps.
6. The finished run is appended to `data/memory/online.jsonl` with no verdict. A thumbs up or down changes what the next route counts — and so does rerunning the same task with a different agent or model: that retry marks the earlier unmarked record bad. Verdict rewrites of the online memory are atomic, rotate over dated backups, and a corrupt line is skipped at load instead of killing the backend.

"Just answer" skips the agent and the preference: the Modal model router scores all four candidates and chat mode routes to its most likely one, the highest probability in its vector. The backend then makes one streamed provider call.

## Measured results

All of this is replay over recorded runs, not a live benchmark. Read the limits before quoting it.

**Agent x model router** (`agents-cc-20261031`: 80 tasks, 10 per agent, 4 models, 320 paid runs, USD 1.79). Leave-one-task-out, tolerance refitted inside each fold:

| Strategy | Pass / 80 | Mean cost per run | Median wall |
|---|---:|---:|---:|
| Always DeepSeek V4.1 Flash | 65 | $4.95e-3 | 28 s |
| Always GLM 5.3 Flash | 60 | $3.83e-3 | 23 s |
| `cheap` picks | 63 | $3.09e-3 | 29 s |
| `accurate` per-agent table | 66 | $3.94e-3 | 28 s |
| Oracle | 73 | $3.47e-3 | 24 s |

Nothing beats always-DeepSeek on pass rate once the pick never saw the scored task. `cheap` saves 37% of cost for 2.5 points of pass (CI [-10.0, +5.0]). `fast` cuts median wall time by 5 to 6 s for 2.5 to 7.5 points of pass. With 10 runs per cell, most of those intervals contain zero.

**Agent vote:** kNN over bge-small embeddings scores 0.938 on the same 80 tasks. The fine-tuned classifier scores 0.98 on the phase 3 test split (a different task set). The CLI uses kNN because it needs no GPU.

**Single-call router:** test n=200, 0.840 pass at 7.7 s median against always-DeepSeek's 0.855 at 9.9 s, with a paired interval of [-0.045, +0.010] on pass. That is the gated serving rule; chat mode serves the router's most likely candidate instead, which scores 0.755 pass at 4.1 s median on the same split (`router.top1_only` in the evaluation). ECE 0.081 is the top pick's calibration. The old 82.875% figure in [evaluation.md](evaluation.md) measured agreement with a synthetic teacher and is not comparable.

The paper figures are in [docs/paper/figures/](docs/paper/figures); `scripts/make-figures.py` regenerates them offline from the recorded runs. One phase-6 item is still missing: the draft, searched for across the full git history, the worktrees, this machine's files, and this environment's threads on 2026-11-23 and not found; if it lives somewhere else, drop it into [docs/paper/](docs/paper). The live held-out single-call run was scoped out on 2026-12-11, so the paper cites the offline replay on the family-isolated 200-task test split as the held-out evidence and names the live run future work. Every number the paper cites comes from [docs/paper/results.md](docs/paper/results.md).

## Relay app

- **Sign-in.** Clerk with Google. Signed-out visitors get one card with a Continue with Google button. Without Clerk keys the app shows a setup message and the API routes answer 503 instead of crashing.
- **Saved history.** Conversations, messages, runs and verdicts go to Supabase keyed on the Clerk user id, and generated files go to a private storage bucket under the same id. Row-level security does the access check, so there is no service-role key in the app. Without Supabase keys the chat list is session-local.
- **Outputs.** Eight agents, eight previews: Python code, a spreadsheet grid, a chart with written answers, a Word document, slides, a Mermaid diagram, a map, and a 3D scene. Office files are converted to page images in a no-network container; HTML is shown in a sandboxed iframe under a CSP.
- **Cost control.** The Python backend keeps its own ledger and a spend cap (default USD 0.25, set with `--max-usd`). A weekly usage limit stops live calls while routing and recorded examples keep working. The chat sidebar shows spend against the cap and edits it in place (`components/spend-setting.tsx`); the old unmounted UI (`components/app.tsx`) and the flag still work.
- **Recorded examples.** A sidebar library opens finished runs from `agents-cc-20261031` with no model call.

Screenshots are in [docs/testing/screenshots](docs/testing/screenshots). Browser QA reports are [docs/testing/final-qa.md](docs/testing/final-qa.md) and [docs/testing/chat-ui-qa.md](docs/testing/chat-ui-qa.md).

## Repository map

```text
runtime.ts                   Modal router client, schema validation, fallback
router.ts                    baseline strategies (random, round-robin, rule, heuristic, learned, oracle)
profiles.ts                  model slugs, provider IDs, prices, outcome-router config
training/                    data generation, LoRA training, outcome router, Modal app, serving
benchmarking/                benchmark engine, versioned suites, scorers, raw results
evaluation/                  frozen 70-item workload, strategy runner, report
routing/                     Python backend: memory, agent router, model policy, HTTP server
agents/                      eight OpenCode agents, runner, Docker sandbox, validators, judge, host proxy
app/                         Relay page, /api/chat, /api/answer, /api/runs
components/                  chat shell and the eight artifact blocks
lib/                         API contract, chat stream, Clerk and Supabase wiring, persistence
supabase/                    SQL migrations and RLS tests
docs/                        plan, specs, paper results, QA reports, screenshots
demo/                        offline playback for the mid-sem review
```

`data/`, `artifacts/` and `benchmarking/results/` are gitignored: generated datasets, checkpoints, memory and raw run evidence stay out of Git. A fresh clone has no memory, no checkpoint and no recorded runs.

## Run the Relay app

Two processes, both on loopback. Run each in its own terminal from the repo root.

```bash
# 1. Python backend: router, memory, agent runs, spend cap. Loads the embedding model (about 10 s).
bun run web:backend   # same as .venv/bin/python routing/server.py --port 8765

# 2. Web app on http://localhost:3001
bun install
bun run web
```

Environment files:

- `.env.modal` holds `MODAL_ROUTER_URL`, `MODAL_PROXY_TOKEN_ID`, `MODAL_PROXY_TOKEN_SECRET`, `CMD_API_KEY` and `CMD_BASE_URL`. The web app reads it through `bun --env-file`.
- `.env.local` holds the Clerk and Supabase keys. `.env.example` lists them. Both are optional: missing keys turn features off, they do not break the page.

Prerequisites:

- **Docker image.** `agents/sandbox/build.sh` builds `agent-route-opencode` (3.2 GB, includes LibreOffice, Node, pandoc, graphviz and the fonts the skills need).
- **Agent skills.** `agents/sandbox/fetch_skills.sh` fetches Anthropic's `pptx`, `docx`, `xlsx`, `pdf` and `frontend-design` skills at a pinned commit into `agents/opencode/skills-files`. They are proprietary, so the repo never stores them. Without this step the file agents have no skills to load.
- **Memory and checkpoints.** Both are gitignored. `routing/memory.py build` rebuilds memory from `benchmarking/results/`, and `training/install_artifact.py` installs the accepted checkpoint from its SHA-256. A clone without either can serve the UI but cannot route.
- **Python environment.** Only the training stack is pinned (`training/requirements.txt`). The backend also uses `sentence-transformers`, `modal`, `numpy`, `langdetect`, `absl-py`, `nltk`, `immutabledict`, `python-docx` and `matplotlib` (paper figures); that set is not pinned in the repo.
- **Command Code credits.** Every agent run and Just-answer call is a paid provider call. When the plan's balance runs out the backend records the failed run honestly (`insufficient credits`, as on 2026-11-23) and needs a top-up before artifacts come back.
- **Modal.** `scripts/setup-modal-router.sh` walks through deploying the Qwen router and writing `.env.modal`.

## Checks

```bash
bun run test          # JS: chat stream, routing contract, proxy, persistence
bun run typecheck
bun run lint
bun run python:test   # training, benchmarking, evaluation, agents, routing suites
supabase/tests/run.sh # migrations and row-level security on a throwaway Postgres 16
```

`python:test` and the other Python scripts call `python`, so put the venv first on `PATH` or activate it, otherwise the training tests fail on a missing `torch`. `routing/test_server.py` needs the full backend environment because it imports the server.

## Router service

The single-call router also runs locally, without Modal. It needs a merged checkpoint, and the repo stores adapters only, so point `--model` at a `merged/` directory exported from Colab:

```bash
.venv/bin/python training/serve.py --model <merged-checkpoint-dir>
```

It binds `127.0.0.1:8787` and exposes `POST /route` and `GET /health`. `registry.example.json` shows how to attach profiles to OpenAI-compatible endpoints.

## Docs

| File | Contents |
|---|---|
| [docs/plan.md](docs/plan.md) | End-sem plan by phase, with ticks only on verified work |
| [docs/paper/results.md](docs/paper/results.md) | Every number the paper would cite, with its run ID |
| [docs/specs/end-sem-agent-pool.md](docs/specs/end-sem-agent-pool.md) | Agent pool, routing rule, evaluation design |
| [docs/specs/mid-sem-model-router.md](docs/specs/mid-sem-model-router.md) | Mid-sem model router requirements |
| [docs/specs/agent-skills.md](docs/specs/agent-skills.md) | Which Anthropic skill each agent loads and why |
| [docs/specs/ui-design.md](docs/specs/ui-design.md) | Relay layout, composer, account, accessibility |
| [demo/README.md](demo/README.md) | Offline mid-sem playback |
| [training/README.md](training/README.md) | Dataset, LoRA training, evaluation, serving |
| [evaluation.md](evaluation.md) | Prior MVP evaluation and its limits |
| [PROJECT_STATUS.md](PROJECT_STATUS.md) | Short honest state of the repo |

## What is not proven

- Sign-in and saving are proven on one account, not on many. From the chat UI on 2026-12-02: Clerk sign-in, a code run (`20261202-152453-309e`, GLM 5.3 Flash, $0.003046) whose conversation, messages and run row reached Supabase with a thumbs verdict, the chat reopened with its steps, artifact card and vote after a full reload, and a diagram run (`20261202-155332-d314`) whose `report.html` reached the `artifacts` bucket and still served after the backend's own copy was moved away. No second person has signed in, so the policies that keep two real users apart are exercised only on a throwaway Postgres 16 (`supabase/tests/run.sh`), never against the live project. All eight agents run live, with per-agent costs under "Live agents use real files" in [docs/paper/results.md](docs/paper/results.md); the 2026-11-23 run's artifact failed only because the Command Code balance was empty (`insufficient credits`), which the backend records honestly as a failed contract.
- Agent x model results are 10 runs per cell, one run each, so treat the picks as leads.
- Cost uses list prices with cached input counted at 0.25x as an assumption. The proxy ledger is the authoritative number.
- Per-agent pass rates for docx, slides and 3D scene sit at 0.3 to 0.5 for every model, which caps what any router can win there.
- Generated output is untrusted. Markdown renders without raw HTML, Mermaid runs at `securityLevel: "strict"`, scenes are declarative json-render specs, and code is shown, never executed.
