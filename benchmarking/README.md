# Benchmarking engine handoff

The missing engine must run each candidate model on a fixed suite and write measured profiles in the schema already accepted by `runtime.ts` and `registry.ts`.

This file documents both engines: the mid-sem two-model engine below, and the end-sem pool engine under `benchmarking/pool/` that produced the training data for the deployed router and the outcome memory.

## Required output

Produce one record per model:

```json
{
  "model_slug": "example-model",
  "capabilities": {
    "reasoning": 0.0,
    "coding": 0.0,
    "tool_use": 0.0,
    "document_qa": 0.0,
    "structured_output": 0.0,
    "instruction_following": 0.0,
    "long_context": 0.0
  },
  "runtime": {
    "tokens_per_second": 0.0,
    "peak_vram_gb": 0.0,
    "usable_context": 1
  },
  "features": {
    "tool_calling": false,
    "multimodal": false
  }
}
```

Capability scores must come from versioned task suites and deterministic scorers where possible. Store raw model responses and per-case results so every aggregate score can be audited. Record warm and cold latency separately, along with hardware, quantization, serving configuration, model revision, seed, and benchmark version.

## Suggested layout

```text
benchmarking/
  adapters/       model-server clients
  suites/         versioned prompts, fixtures, and expected outputs
  scorers/        category-specific scoring code
  results/        ignored raw runs and summaries
  run.py          benchmark entry point
  build_profile.py
```

## Mid-sem acceptance

- At least two real candidate models run through the same suite.
- Every generated profile passes `profileSchema` in `runtime.ts`.
- A repeated run records enough metadata to explain score or latency changes.
- The router consumes generated profiles without hand-editing values.
- The report compares learned routing with random, round-robin, static-rule, heuristic, and oracle baselines.

The engine should remain separate from router training. Benchmarking measures primary models. Router training learns to choose among the resulting profiles.

## Running

The engine is implemented under `benchmarking/`:

```text
benchmarking/
  adapters/cmd.py     OpenAI-compatible client for the Command Code provider API
  suites/v1.jsonl     35 versioned cases (5 per capability category)
  scorers/            deterministic scorers; category pass rates come only from these
  run.py              benchmark entry point
  build_profile.py    turn a saved run into router profiles
  results/            immutable run directories (never overwritten)
```

Run one model or both (set `CMD_API_KEY`; internal slugs map to Command Code's provider-prefixed IDs at the wire):

```bash
export CMD_API_KEY=...          # Colab: read from a Colab secret instead
python benchmarking/run.py --models both --suite v1
python benchmarking/run.py --models ultra --suite v1 --resume benchmarking/results/<run>
python benchmarking/build_profile.py benchmarking/results/<run>
```

Every run writes an immutable `results/<suite>-<timestamp>-<id>/` directory with
`meta.json` and one JSON file per case (raw request without authorization data,
raw response, timings, token counts, errors, score). Interrupted runs resume
with `--resume <dir>`: only missing case results are computed, earlier evidence
is preserved. `build_profile.py` writes `profiles.json` into the run directory;
capability values are category pass rates and `peak_vram_gb` is declared from
the agreed target deployment (`glm-5.3-flash`: 160 GB on 2 x NVIDIA H100 80 GB,
FP8; `deepseek-v4.1-flash`: 640 GB on 8 x NVIDIA H100 80 GB, FP8 — declared
planning assumptions; provider hardware is not public), not measured through
the API.

The first two runs (`v1-20260919T105523Z-d7e7`, pre-fix scorer; and
`v1-20260919T110437Z-272c`) used the same suite after fixing the expected value
for `c2-reverse-string` and relaxing exact scoring to ignore markdown emphasis
and trailing punctuation. Both runs are kept as evidence.

Tests: `python -m unittest discover -s benchmarking -p 'test_*.py'`.

## End-sem pool engine

The current engine lives under `benchmarking/pool/` and produced every recorded outcome the routers learned from.

```text
benchmarking/pool/
  build_suite.py   versioned suites sampled from public datasets
  run.py           call + score subcommands over the model pool
  score.py         per-category scorers; code runs in a network-less sandbox
  judge.py         blind LLM judge for open-ended answers
  summarize.py     summary.json and markdown tables per run
  scorers/ifeval/  vendored IFEval instruction checkers
```

- **Suites.** `build_suite.py` samples from LiveCodeBench, MBPP+, MATH-500, GSM8K, MMLU-Pro, IFEval, BFCL v3, SQuAD v2, LongBench v2, and WildChat. Every case carries `family_id = source:native_id`; suites are immutable, `--exclude` skips the families of earlier suites, and `--hard` skews toward difficult items. `pilot-v1` holds 200 tasks (seed 20261028), `full-v1` 800.
- **Runs.** `pool/run.py call` streams every pool model over a suite, retries on 408, 409, 429, and 5xx with backoff, writes one JSON file per model and case, never caches errors, and caps spend at `--max-usd`. `pool/run.py score` scores a finished call run. Run directories are immutable and pin the suite sha256 in `meta.json`.
- **Scoring.** `pool/score.py` executes code submissions in the `agent-route-sandbox` Docker image with no network, matches boxed answers for math with a judge pass over mismatches, checks option letters for MMLU-Pro and LongBench, applies the vendored IFEval checkers, scores SQuAD v2 at F1 >= 0.5, and matches function names plus arguments for BFCL. Open-ended WildChat answers score `passed: null` until judged.
- **Judge.** `pool/judge.py` builds anonymized packets so the judge never sees the model identity; open-ended answers pass at 7 of 10, and the judge also settles flagged math equivalences.
- **Evidence.** `pilot-v1-20261028T040319Z` is 6 models x 200 tasks, pool cost USD 1.80. `full-v1-20261028T050713Z` finished on the four pool models after Hy3 and Ornith were dropped. Best single model DeepSeek V4.1 Flash at 0.855, oracle 0.905. The tables live in `docs/paper/results.md`.
