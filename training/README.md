# Qwen3 router fine-tuning

Three trained Qwen3-0.6B LoRA adapters come out of this directory.

- `artifacts/outcome-router-4m-v1`, the deployed router: reads a chat task and picks one of the four Command Code pool models. Served on Modal; the Relay app's Just-answer mode calls it.
- `artifacts/agent-router-v1`, the agent classifier: picks one of the eight agents. A phase 3 comparison, not a serving component.
- `artifacts/qwen3-router-refined-portable`, the mid-sem policy router: kept because `training/serve.py`, `evaluation/`, and `demo.ts` still use its checkpoint.

## Outcome router (deployed)

### Dataset

`training/outcome_data.py` builds the dataset from measured outcomes, not from a teacher policy. Every task ran through every pool model in `pilot-v1` (200 tasks) and `full-v1` (800 tasks). The label is the first passing model in a fixed order that ranks models by mean cost times median latency measured on the training split, with DeepSeek V4.1 Flash as the default when nothing passes.

The deployed set is `data/outcome-4m`: the 1,000 tasks all four models answered, family-isolated and source-stratified, 700 train / 100 validation / 200 test. The prompt carries the task clipped to its first 1,600 and last 400 characters plus a candidates block of measured profiles computed on the training split only, so validation and test outcomes never leak into the input. The manifest records seeds, settings, label counts, and split hashes.

### Training

`python training/train.py --format outcome`, run from the repository root. Qwen3-0.6B at pinned revision `c1899de289a04d12100db370d81485cdf75e47ca`, LoRA rank 8 (alpha 16, dropout 0.05) on the attention projections, learning rate 2e-4 cosine with 3% warmup, fp16, batch 8 with two-step accumulation, 4 epochs. The loss is completion-only: prompt tokens are masked, so the model learns only to emit the slug. The deployed adapter took 1,638 s on a Colab T4 with best validation loss 0.078. A smoke run first:

```bash
python training/train.py --format outcome --max-steps 3 --limit 32 --output artifacts/smoke
```

### Confidence

`training/outcome_router.py` scores each candidate slug as a continuation of the prompt and softmaxes the sequence log-probabilities, so the returned probabilities sum to one and come from the model itself. Platt scaling was fitted on the two-model router and made test calibration worse, ECE 0.064 raw against 0.110 scaled, so `serving.json` records `"confidence": "raw"` and the service returns raw probabilities. Deployed test calibration: ECE 0.081, Brier 0.156.

### Serving

`scripts/setup-modal-router.sh` deploys `training/modal_outcome_app.py`: Modal app `agent-route-outcome-router`, one T4, the adapter and `serving.json` baked into the image. The endpoint takes `{user_task, requires_tools, preference}` and returns the picked slug, its raw probability, the full probability vector, the easy score, the threshold, and routing time.

The serving rule is a threshold, not an argmax. The router's Nemotron probability acts as the easy-task score: `balanced` sends tasks scoring at least 0.76 to Nemotron and the rest to DeepSeek; `cheap` sends tasks scoring at least 0.74 to GLM; `fast` is always Nemotron; `accurate` is always DeepSeek. Clients: `lib/answer.ts` through `runtime.ts` (with a DeepSeek fallback when the endpoint is unreachable), `demo.ts --interactive`, `scripts/modal-picks.ts`. The Relay app's chat mode sends no preference and ignores the gated slug: it routes to the highest-probability candidate from the router's vector, which scores 0.755 pass at 4.1 s median on the test split against the gated rule's 0.840 at 7.7 s (`docs/paper/results.md`).

### Results

Test n=200, recorded in `docs/paper/results.md`: 0.840 pass at 7.7 s median against always-DeepSeek's 0.855 at 9.9 s, paired pass CI [-0.045, +0.010]. The router's measured win is latency, not pass rate. Oracle headroom is 0.895.

## Agent classifier (phase 3 comparison)

`training/agent_router.py` fine-tunes the same base on `data/agents`, the `agents-v1` tasks: 132 train examples, one per acceptable agent, 28 validation, 80 test. Three epochs, 72 s on a T4, best validation loss 0.278, artifact `artifacts/agent-router-v1`. It scores 0.98 on the agent-vote test split against 0.89 for the kNN vote. The backend uses the kNN vote because it needs no GPU; switching to the classifier is a later choice.

## Mid-sem policy router (kept for evaluation)

The original flow trains on generated examples instead of measured outcomes. `task_families.json` holds 120 independently written tasks across coding, education, safe finance, documents, research, office work, everyday requests, reasoning, tools, long context, spreadsheets, and simple editing: 80 families in training, 20 in validation, 20 in the sealed test split. `training/generate_data.py` expands them to 6,400 / 800 / 800 examples, varying candidate order, anonymous model aliases, hardware constraints, and bounded copies of the measured profiles. Labels come from the deterministic policy in `common.py`.

```bash
python training/generate_data.py
python -u training/run_pipeline.py            # full validation-gated pipeline
python -u training/run_pipeline.py --epochs 1 --adapter artifacts/qwen3-router/checkpoint-800 --output artifacts/qwen3-router-refined
```

The validation gate requires at least 80% policy agreement, under 1% invalid output, and zero hard-constraint violations. `artifacts/qwen3-router-refined-portable` is the accepted adapter: 82.375% validation agreement, 0% invalid, 0 violations.

The held-out test stays sealed until profiles, data hashes, checkpoint, baselines, and scoring rules are frozen:

```bash
python training/evaluate.py --model <merged> --split test --allow-held-out-test
```

The explicit flag is deliberate, and that held-out run has never been executed.

## Local serving without Modal

`training/serve.py` needs a merged checkpoint. The repo stores adapters only, so export a `merged/` directory from Colab or point `--model` at an existing export:

```bash
.venv/bin/python training/serve.py --model <merged-checkpoint-dir>
```

It binds `127.0.0.1:8787`, exposes `POST /route` and `GET /health`, refuses browser origins, and validates output against the profile contract. `registry.example.json` shows how to attach profiles to OpenAI-compatible endpoints.

## Pinned libraries

- Transformers 4.51.3
- PEFT 0.15.2
- Accelerate 1.6.0
- safetensors 0.5.3
