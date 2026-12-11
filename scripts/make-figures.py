"""Generate the IEEE paper figures offline from the recorded runs.

    .venv/bin/python scripts/make-figures.py

Writes PNG and PDF into docs/paper/figures/. Inputs are recorded artifacts only:
the pool run summaries, the deployed router's evaluation.json, the fitted router
tables under artifacts/router, and the phase 3 regret CSVs. No model calls. A
missing input exits with its path, so a fresh clone names what to rebuild instead
of drawing empty axes.
"""
import csv
import json
import pathlib
import sys

import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import numpy as np

ROOT = pathlib.Path(__file__).resolve().parents[1]
OUT = ROOT / 'docs' / 'paper' / 'figures'
RESULTS = ROOT / 'benchmarking' / 'results'
FULL = RESULTS / 'full-v1-20261028T050713Z' / 'summary.json'
AGENTS = RESULTS / 'agents-cc-20261031' / 'summary.json'
EVAL = ROOT / 'artifacts' / 'outcome-router-4m-v1' / 'evaluation.json'
PARAMS = ROOT / 'artifacts' / 'router' / 'params.json'
LOTO = ROOT / 'artifacts' / 'router' / 'loto.json'
REGRET = [ROOT / 'artifacts' / 'phase3' / 'regret-pilot6.csv',
          ROOT / 'artifacts' / 'phase3' / 'regret-two-model.csv']

MODELS = ['deepseek/deepseek-v4.1-flash', 'z-ai/glm-5.3-flash',
          'xiaomi/mimo-v2.6-flash', 'nvidia/nemotron-3.5-super-vl']
SHORT = {'deepseek/deepseek-v4.1-flash': 'DeepSeek', 'z-ai/glm-5.3-flash': 'GLM',
         'xiaomi/mimo-v2.6-flash': 'MiMo', 'nvidia/nemotron-3.5-super-vl': 'Nemotron'}
COLOR = {'DeepSeek': '#0072B2', 'GLM': '#E69F00', 'MiMo': '#009E73', 'Nemotron': '#CC79A7',
         'router': '#D55E00', 'oracle': '#222222', 'random': '#BBBBBB',
         'knn': '#56B4E9', 'thompson': '#8C6BB1', 'memory': '#009E73'}
CATEGORIES = ['coding', 'math', 'reasoning', 'instruction_following', 'tool_use',
              'document_qa', 'long_context', 'open_ended']
CAT_LABEL = ['Coding', 'Math', 'Reasoning', 'Instr.', 'Tool use', 'Doc QA', 'Long ctx', 'Open-ended']
AGENT_ORDER = ['code', 'spreadsheet', 'data-analysis', 'docx', 'slides', 'diagram', 'map', 'scene-3d']

plt.rcParams.update({'font.size': 8, 'axes.titlesize': 8, 'axes.labelsize': 8,
                     'xtick.labelsize': 7, 'ytick.labelsize': 7, 'legend.fontsize': 6.5,
                     'font.family': 'DejaVu Sans', 'axes.spines.top': False,
                     'axes.spines.right': False})


def load(path):
    if not path.exists():
        sys.exit(f'missing input: {path}')
    return json.loads(path.read_text())


def save(fig, name):
    OUT.mkdir(parents=True, exist_ok=True)
    for ext in ('png', 'pdf'):
        fig.savefig(OUT / f'{name}.{ext}', dpi=300, bbox_inches='tight')
    plt.close(fig)
    print(f'wrote {name}.png and .pdf')


def fig1_category_pass():
    """(a) single-call pass rate per category, full run; (b) agent x model pass rates."""
    full = load(FULL)
    agents = load(AGENTS)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.16, 2.6),
                                   gridspec_kw={'width_ratios': [1.5, 1]})
    x = np.arange(len(CATEGORIES))
    width = 0.2
    for i, m in enumerate(MODELS):
        vals = [full['pass_rate'][m][c] for c in CATEGORIES]
        ax1.bar(x + (i - 1.5) * width, vals, width, color=COLOR[SHORT[m]], label=SHORT[m])
    ax1.set_xticks(x, CAT_LABEL, rotation=30, ha='right')
    ax1.set_ylabel('Pass rate')
    ax1.set_ylim(0, 1.05)
    ax1.set_title('(a) Single-call benchmark, 800 tasks x 4 models')
    ax1.legend(ncol=4, loc='lower left', frameon=False, columnspacing=0.9, handlelength=1.1)

    def rate(agent, model):
        return float(agents['pass_rate'][f'{agent}|cc/{model}'].split()[0])

    grid = np.array([[rate(a, m) for m in MODELS] for a in AGENT_ORDER])
    im = ax2.imshow(grid, cmap='viridis', vmin=0, vmax=1, aspect='auto')
    ax2.set_xticks(range(len(MODELS)), [SHORT[m] for m in MODELS], rotation=30, ha='right')
    ax2.set_yticks(range(len(AGENT_ORDER)), AGENT_ORDER)
    for i in range(len(AGENT_ORDER)):
        for j in range(len(MODELS)):
            v = grid[i, j]
            ax2.text(j, i, f'{v:.2f}', ha='center', va='center', fontsize=5.5,
                     color='white' if v < 0.6 else 'black')
    ax2.set_title('(b) Agent runs, 80 tasks x 4 models')
    fig.colorbar(im, ax=ax2, fraction=0.046, pad=0.04).set_label('Pass rate', fontsize=7)
    save(fig, 'fig1-category-pass')
    print('  fig1 pooled:', {SHORT[m]: round(full['pass_rate'][m]['all'], 3) for m in MODELS})


def _bars(ax, rows, title, ylabel):
    """rows: [(label, pass, cost_usd, color_key)]. Pass above each bar, cost under it."""
    labels = [r[0] for r in rows]
    vals = [r[1] for r in rows]
    costs = [r[2] * 1000 for r in rows]
    colors = [COLOR[r[3]] for r in rows]
    ax.bar(range(len(rows)), vals, color=colors, width=0.68)
    for i, (v, c) in enumerate(zip(vals, costs)):
        ax.text(i, v + 0.015, f'{v:.3f}', ha='center', fontsize=5.5)
        ax.text(i, v + 0.055, f'{c:.1f}e-3', ha='center', fontsize=5, color='#888888')
    ax.set_xticks(range(len(rows)), labels, rotation=32, ha='right')
    ax.set_ylim(0, 1.05)
    ax.set_ylabel(ylabel)
    ax.set_title(title)


def fig2_headroom():
    """Pass rate per strategy; cost per call annotated under each pass value."""
    ev = load(EVAL)['results']
    loto = load(LOTO)['preferences']['accurate']
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.16, 2.7))

    rows = [('DeepSeek', ev['always_deepseek-v4.1-flash']['pass_rate'],
             ev['always_deepseek-v4.1-flash']['mean_cost_usd'], 'DeepSeek'),
            ('GLM', ev['always_glm-5.3-flash']['pass_rate'],
             ev['always_glm-5.3-flash']['mean_cost_usd'], 'GLM'),
            ('MiMo', ev['always_mimo-v2.6-flash']['pass_rate'],
             ev['always_mimo-v2.6-flash']['mean_cost_usd'], 'MiMo'),
            ('Nemotron', ev['always_nemotron-3.5-super-vl']['pass_rate'],
             ev['always_nemotron-3.5-super-vl']['mean_cost_usd'], 'Nemotron'),
            ('Random', ev['random']['pass_rate'], ev['random']['mean_cost_usd'], 'random'),
            ('kNN', ev['embedding_knn']['pass_rate'], ev['embedding_knn']['mean_cost_usd'], 'knn'),
            ('Router', ev['router']['pass_rate'], ev['router']['mean_cost_usd'], 'router'),
            ('Router\n(cheap)', ev['cheap']['pass_rate'], ev['cheap']['mean_cost_usd'], 'router'),
            ('Oracle', ev['oracle']['pass_rate'], ev['oracle']['mean_cost_usd'], 'oracle')]
    _bars(ax1, rows, '(a) Single-call router, test n=200', 'Pass rate')

    rows = [('DeepSeek', loto['always_deepseek']['pass'], loto['always_deepseek']['mean_cost_usd'], 'DeepSeek'),
            ('GLM', loto['always_glm']['pass'], loto['always_glm']['mean_cost_usd'], 'GLM'),
            ('MiMo', loto['always_mimo']['pass'], loto['always_mimo']['mean_cost_usd'], 'MiMo'),
            ('Nemotron', loto['always_nemotron']['pass'], loto['always_nemotron']['mean_cost_usd'], 'Nemotron'),
            ('Random', loto['random']['pass'], loto['random']['mean_cost_usd'], 'random'),
            ('Per-agent\ntable', loto['per_agent_table']['pass'], loto['per_agent_table']['mean_cost_usd'], 'router'),
            ('kNN\ngreedy', loto['knn_greedy']['pass'], loto['knn_greedy']['mean_cost_usd'], 'knn'),
            ('kNN +\nThompson', loto['knn_thompson']['pass'], loto['knn_thompson']['mean_cost_usd'], 'thompson'),
            ('Oracle', loto['oracle']['pass'], loto['oracle']['mean_cost_usd'], 'oracle')]
    _bars(ax2, rows, '(b) Agent x model router, accurate preference', 'Pass rate, 80 tasks')
    save(fig, 'fig2-routing-headroom')


def fig3_cost_latency():
    """(a) tolerance sweep, pass against cost; (b) each model's position, single call vs agent run."""
    params = load(PARAMS)
    loto = load(LOTO)['preferences']['accurate']
    full = load(FULL)
    fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(7.16, 2.7))

    chosen = params['tolerance']
    for pref, color in [('balanced', '#0072B2'), ('cheap', '#009E73'), ('fast', '#E69F00')]:
        rows = params['search'][pref]
        ax1.plot([r['cost_usd'] * 1000 for r in rows], [r['pass'] for r in rows],
                 '-o', color=color, ms=2.5, lw=1, label=pref)
        sel = next(r for r in rows if r['tolerance'] == chosen[pref])
        ax1.plot(sel['cost_usd'] * 1000, sel['pass'], '*', color=color, ms=10)
        ax1.annotate(f'tol {chosen[pref]:.2f}', (sel['cost_usd'] * 1000, sel['pass']),
                     textcoords='offset points', xytext=(5, 2), fontsize=6, color=color)
    ax1.axhline(params['always_deepseek_pass'], color='#888888', ls='--', lw=0.8)
    ax1.text(3.55, params['always_deepseek_pass'] + 0.004, 'always DeepSeek',
             fontsize=6, color='#888888')
    ax1.set_xlabel('Mean cost per run, USD x 1e-3')
    ax1.set_ylabel('Pass rate')
    ax1.set_title('(a) Tolerance sweep, 80 agent tasks')
    ax1.legend(frameon=False, loc='lower left')

    loto_key = {'deepseek/deepseek-v4.1-flash': 'always_deepseek', 'z-ai/glm-5.3-flash': 'always_glm',
                'xiaomi/mimo-v2.6-flash': 'always_mimo', 'nvidia/nemotron-3.5-super-vl': 'always_nemotron'}
    for m in MODELS:
        s = SHORT[m]
        single = (full['usage'][m]['mean_cost_usd'] * 1000, full['usage'][m]['median_latency_s'])
        agent = (loto[loto_key[m]]['mean_cost_usd'] * 1000, loto[loto_key[m]]['median_wall_s'])
        ax2.plot([single[0], agent[0]], [single[1], agent[1]], '-', color=COLOR[s], lw=0.8, alpha=0.6)
        ax2.plot(*single, 'o', color=COLOR[s], ms=5)
        ax2.plot(*agent, 's', color=COLOR[s], ms=5)
        ax2.annotate(s, single, textcoords='offset points', xytext=(-8, 4), fontsize=6.5)
    ax2.set_xlabel('Mean cost per call or run, USD x 1e-3')
    ax2.set_ylabel('Median latency or wall time, s')
    ax2.set_title('(b) Model positions in two contexts')
    ax2.plot([], [], 'o', color='#555555', ms=5, label='single call, 800 tasks')
    ax2.plot([], [], 's', color='#555555', ms=5, label='agent run, 80 tasks')
    ax2.legend(frameon=False, loc='upper left')
    save(fig, 'fig3-cost-latency')


def fig4_regret():
    """Cumulative regret per strategy, accurate preference, 20 seeds, percentile bands."""
    fig, axes = plt.subplots(1, 2, figsize=(7.16, 2.6))
    style = {'best_single': '#0072B2', 'knn_full_memory': '#009E73', 'knn_greedy': '#56B4E9',
             'knn_thompson': '#8C6BB1', 'random': '#BBBBBB'}
    names = {'best_single': 'best single', 'knn_full_memory': 'kNN, full memory',
             'knn_greedy': 'kNN greedy', 'knn_thompson': 'kNN + Thompson', 'random': 'random'}
    for ax, path, title in zip(axes, REGRET,
                               ['(a) Six-model pool, 137-task stream', '(b) Two models, 350-task stream']):
        rows = [r for r in csv.DictReader(open(path)) if r['preference'] == 'accurate']
        for strategy, color in style.items():
            rs = sorted((r for r in rows if r['strategy'] == strategy), key=lambda r: int(r['step']))
            if not rs:
                continue
            steps = [int(r['step']) for r in rs]
            ax.plot(steps, [float(r['mean_cum_regret']) for r in rs], '-', color=color, lw=1,
                    label=names[strategy])
            ax.fill_between(steps, [float(r['p2_5']) for r in rs], [float(r['p97_5']) for r in rs],
                            color=color, alpha=0.15, lw=0)
        boundary = max(int(r['step']) for r in rows if r['phase'] == 'collect')
        ax.axvline(boundary, color='#888888', ls=':', lw=0.8)
        ax.text(boundary + 3, 0.94, 'evaluation', fontsize=6, color='#888888',
                transform=ax.get_xaxis_transform())
        ax.set_title(title)
        ax.set_xlabel('Task in the stream')
        ax.set_ylabel('Cumulative regret')
        ax.legend(frameon=False)
    save(fig, 'fig4-regret')


def main():
    fig1_category_pass()
    fig2_headroom()
    fig3_cost_latency()
    fig4_regret()
    print(f'figures in {OUT}')


if __name__ == '__main__':
    main()
