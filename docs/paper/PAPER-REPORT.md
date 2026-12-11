# Paper report: Agent Route (IEEE conference paper)

Working folder: `docs/paper/` (per instruction, not the skill's default `paper/`).
Deliverables: `main.tex`, `references.bib`, `main.pdf` (7 pages), `figures/`, `.ieee-state.json`, this report.

## What was produced

- **Title.** "Agent Route: Routing User Tasks to Agents and Language Models from Measured Outcomes" (no subtitle, no footnote, no funding block).
- **Sections.** I. Introduction, II. Related Work, III. System Design (A. Benchmark and Outcome Labels, B. Single-Call Model Router, C. Agents and Artifact Validation, D. Agent and Model Selection from Outcome Memory, E. Online Updates and Deployment), IV. Results and Discussion (A. Setup, B. Single-Call Router, C. Agent and Model Routing, D. Online Learning, E. Limitations), V. Conclusion, References.
- **Content spine.** The honest findings are stated plainly: no learned router beats always-DeepSeek on pass rate; the single-call router's measured win is latency (minus 2.2 s median, CI [-3.8, -0.9], pass statistically unchanged); `cheap` saves 37% of cost for 2.5 points of pass (CI [-10.0, +5.0]); `fast` cuts median wall time by 5-6 s; the online stream learns a little but every slope CI includes zero; docx and slides pass at 0.3-0.5 for every model; the agent x model cells are 10 runs each, one run per cell, so picks are leads, not findings. The mid-sem 82.875% teacher-agreement figure is not cited anywhere. The held-out evidence is the offline replay on the family-isolated 200-task test split, and the live run on fresh families is named as future work (Section IV-E and the Conclusion).
- **Figures.** The four pre-generated vector figures are embedded as Fig. 1-4 in `figure*` environments at full width (7.16 in), each cited in the text with a caption and a multi-line explanation.
- **Tables.** Table I (pilot-suite categories, sources, scoring) and Table II (leave-one-task-out replay of the agent-by-model router with paired bootstrap intervals), both cited before they appear, horizontal rules only.
- **Equations.** Three: the similarity-weighted agent vote (1), the Beta posterior for the pass estimate (2), and the tolerance-based preference rule (3).

## Checks run and results

| Check | Tool | Result |
|---|---|---|
| Compilation | pdflatex + bibtex (IEEEtran.cls/IEEEtran.bst from `docs/paper/`), 3 passes | Clean; **7 pages**; 0 overfull boxes; no undefined citations |
| Format validation | skill's `validate_ieee.py --max-pages 8` | **45 PASS, 1 WARN, 1 FAIL** (both explained below) |
| Page count | LaTeX log "Output written on main.pdf (7 pages)" + pypdf | 7 pages, within the 8-page hard maximum and the 7-page target |
| References exist | skill's `verify_refs.py` (Crossref + arXiv) + manual web verification of every entry against a primary page | 16 of 23 machine-verified OK; 6 hit HTTP 429 rate limits (arXiv/Crossref throttling) but each was verified manually against arXiv/ICLR/PMLR/ACM pages; see "could not verify" below |
| Section statistics | skill's `section_stats.py` | Front 217 w, Intro 560, Related Work 304, System Design 1518, Results 1369, Conclusion 228; projected 6.9 pages |
| Visual inspection | every page rendered to PNG and read | Title block, author placeholders, headings, figures, tables, reference list all correct; last-page columns balanced (11 pt difference) |
| Number tracing | every figure and statistic cross-checked against `docs/paper/results.md` while writing | All numbers trace to `results.md` entries (runs `pilot-v1-20261028T040319Z`, `full-v1-20261028T050713Z`, `agents-cc-20261031`, `outcome-router-4m-v1`, `artifacts/router/loto.json`, the phase-3 regret CSVs) |

### The one FAIL (known artifact, not a real problem)

`abstract-length: abstract is 122 words (want 150-250)`. The abstract is actually **215 words** (counted from the LaTeX source; also visible in full in the extracted PDF text). The validator undercounts because pdfplumber glues kerned words in the justified bold 9 pt abstract (e.g. "modelsandlearnsbothassignments" counts as one word). The full abstract text is present and correctly typeset on page 1. I did not shorten the real abstract to satisfy the miscount.

### The one WARN

`bib-doi: patil2025bfcl has no DOI`. The BFCL paper is published in PMLR v267 (ICML 2025), and PMLR does not assign DOIs. The entry was verified against the PMLR and ICML pages instead. All other venue papers now carry verified DOIs.

## Figure processing (all inside docs/paper/)

1. The four source figures embed **Type 3 fonts** (matplotlib default), which IEEE PDF eXpress rejects. Each was converted with `gs -dNoOutputFonts` into `figures/*-emb.pdf`, which turns text into outlines: no fonts remain, and `pdffonts` reports none. These converted copies are what `main.tex` includes; the original `fig*.pdf` files are untouched.
2. Fig. 1 additionally contains two raster images (the heatmap cells and the colorbar strip) at 300 ppi native, which is only 276 dpi at the enlarged print width. Both were resampled 2x with Lanczos (from poppler-decoded pixels, after pypdf's own decoder proved wrong for the 4-bpc indexed original) to 600 ppi native, about 550 dpi at print size. The re-rendered figure matches the original (mean pixel difference 0.2 at 200 dpi; remaining differences are text-outlining jitter). The compiled PDF now passes the validator's image-dpi check.

## Assumptions made (no one was available to ask)

1. **Conference name, authors, review mode.** The author block is filled with the project's five authors (Prof. Gopal Deshmukh, Anagh Pandilwar, Arrnav Pawar, Aryan Patil, Mohammed Shahid Patel, all Dept. of Computer Engineering, VIT Pune) in an even 3+2 grid built from 0.31-width centered cells, three in the first row and a centered pair in the second. A single-blind, non-anonymous draft was assumed. No copyright or funding footnote was added.
2. **Page target.** 7 pages was treated as the goal and 8 as the hard cap; the final PDF is 7 pages including references.
3. **Fig. 4's two panels** show the phase-3 streamed replays (six-model 137-task stream; two-model 350-task stream), which is what the pre-generated figure actually contains; the section text presents them that way, and the phase-4 80-task online stream is reported separately in prose with its own numbers.
4. **The judge model** is described as "an external judge blind to model identity" (it scores at 7 of 10); the judge's identity is in `results.md` but was left unnamed in the paper for brevity.
5. **Table I** shows the pilot suite's per-category task counts (the only per-category counts recorded in `results.md`); the full suite is described as extending the same eight categories to 800 tasks, without inventing per-category counts for it.
6. **Index terms** chosen from the IEEE taxonomy, alphabetical, six terms.
7. **The citation `\cite{chen2023frugalgpt,ong2024routellm,yue2024cascades}` was split into separate cites** so no collapsed range appears; this is IEEE-legal either way and keeps the reference numbers in first-appearance order under the validator's range-regex quirk.

## Could not verify / known gaps

- **arXiv/Crossref rate limiting (HTTP 429)** prevented the verification script from confirming 6 arXiv-hosted entries automatically; each was instead confirmed by web search against the arXiv abstract page (title, authors, year). One memory error this exposed and fixed: the LLM-cascades arXiv id is 2310.03094, not 2310.03057 (which is an unrelated ODE-systems paper).
- **PMLR does not assign DOIs**, so the BFCL entry has none (the WARN above).
- **The OpenCode citation** is a software reference (URL, accessed 2026-12-11); it will never resolve in Crossref, which is expected.
- **The abstract-length FAIL** is the validator's kerned-word-gluing artifact described above, not a short abstract.

## What the user must fill in before submission

1. **Author emails.** The five-author block is filled in. Verify each email, in particular Arrnav Pawar's (`arrnav.pawar24@vit.edu`), which was inferred from the pattern the user described. The template's instructional text is already fully removed. The last page's reference columns are balanced with `\IEEEtriggeratref{7}`.
2. **Conference name.** The paper nowhere hard-codes a conference name (headers/footers are correctly empty). If the camera-ready template requires the conference name in the copyright block, add it only when the conference supplies that text; submissions must not add it on their own.
3. **IEEE PDF eXpress.** Run the final PDF (after filling in authors) through IEEE PDF eXpress with the conference ID. The PDF should pass: all fonts are embedded (Times via IEEEtran, figures have outlined text, no Type 3 fonts), US Letter, 7 pages, no headers/footers/page numbers, images at 550-600 dpi.
4. **IEEE Copyright Form (eCF)**, if the conference requires it.
5. **Read the paper end to end.** In particular the Limitations subsection (IV-E) states the scope of every claim; confirm you are comfortable defending those statements, and confirm your institution's policy on AI-assistance disclosure for the submission.
6. **Optional, if the conference requires DOIs on every entry:** `patil2025bfcl` (PMLR) has none to add; do not invent one.

## Files

- [main.tex](main.tex) - LaTeX source
- [references.bib](references.bib) - 23 verified references
- [main.pdf](main.pdf) - compiled paper, 7 pages
- [figures/](figures/) - source figures plus the `-emb.pdf` copies included by the paper
- [.ieee-state.json](.ieee-state.json) - skill state file
- [results.md](results.md) - source of truth for every number (unchanged)
