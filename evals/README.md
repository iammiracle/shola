# Bargain evals

Measurement harness for Bargain AI. It is separate from `apps/api/tests`:

- `apps/api/tests/` — deterministic correctness (fast, no network, runs every commit).
- `evals/` — probabilistic quality of the LLM analysis and reply (datasets, graders, scores).

The runner imports the real `negotiator` modules from `apps/api/src`, so evals always
exercise production code and prompts.

## Layout

```
evals/
├─ datasets/analysis.jsonl           # labeled single-turn messages (intent, price, sentiment)
├─ datasets/scenarios.jsonl          # multi-turn negotiations with hard invariants
├─ datasets/reply_cases.jsonl        # contexts that generate reply traces
├─ datasets/reply_labels.jsonl       # fabricated-specific-fact labels (dev/test)
├─ datasets/reply_labels_ungrounded_benefit.jsonl
├─ datasets/reply_labels_evasive_answer.jsonl
├─ datasets/production_candidates.jsonl  # flagged real turns awaiting human labels
├─ graders/code/analysis_grader.py   # hard-field comparison and aggregate metrics
├─ graders/code/scenario_grader.py   # floor/bounds/status/leak invariants per turn
├─ graders/code/stats.py             # Wilson CI, exact McNemar, Cohen's kappa
├─ graders/code/gate.py              # CI regression gates over saved results
├─ graders/judge/reply_judge.py      # 3 reply failure modes + TPR/TNR
├─ prompts/analysis_rubric.md        # analysis label rubric + resolved decisions
├─ prompts/reply_judge_rubric*.md    # reply failure-mode rubrics
├─ runners/run_analysis.py           # analysis eval (tokens/cost/latency in results)
├─ runners/run_scenarios.py          # scenario eval (tokens/cost/latency in results)
├─ runners/run_reply_traces.py       # generates replies for review/judging
├─ runners/run_reply_judge.py        # calibrates a judge on dev, tests once on test
├─ runners/judge_turns.py            # samples production turns, writes verdicts back
├─ runners/label_review.py           # second-pass label agreement + human review list
├─ runners/promote_turns.py          # flagged turns -> candidates -> reviewed labels
├─ runners/gate.py                   # CLI wrapper for eval gates
├─ runners/compare.py                # diffs two result JSON files
├─ results/                          # JSON run records from model runs
└─ reports/                          # scorecards (latest.md, scenarios.md, reply_judge*.md,
                                     # reply_judge_turns.md, label_review.md)
```

## First dataset: `datasets/analysis.jsonl`

One JSON object per line:

```json
{"id":"a001","last_ai_message":"...","message":"...","expected":{"intent":"negotiate","price_requested":235,"sentiment":"negative"},"note":"optional"}
```

### Labeling rules

The full draft rubric (definitions, edge cases, worked examples, and open decisions) is in
[`prompts/analysis_rubric.md`](prompts/analysis_rubric.md). Short version:

- **`intent`** is the shopper's primary speech act, from the prompt's vocabulary:
  `negotiate`, `accept`, `reject_offer`, `reject_negotiation`, `inquire`, `clarify`.
  - `accept`: agrees to the deal, optionally naming a price they accept (e.g. `"Okay, I'll take it for 240."`).
  - `negotiate`: proposes/asks for a different price, or asks for a better deal without naming one.
    This includes `"Yes, but can you do $90?"` and conditional acceptance at a lower price.
  - `reject_offer`: declines the current offer but keeps the negotiation open.
  - `reject_negotiation`: ends the conversation / is no longer interested.
  - `inquire`: asks a product or process question (no price proposal).
  - `clarify`: asks what something means / for clarification.
- **`price_requested`** is the one price the shopper is proposing or asking to pay, `null` if none.
  Numbers that are sizes, percentages, or the AI's own quoted price do **not** count.
- **`sentiment`** is advisory (`positive` / `neutral` / `negative`); reported for visibility but
  not part of the pass gate.
- **A case passes** when both `intent` and `price_requested` match. Sentiment is scored separately.
- **Append-only ids.** Never renumber or reuse an `id`; add new cases at the end.

Use `last_ai_message` because the analysis prompt reads it to disambiguate replies like `"ok"`.

## Run it

Use the API's virtualenv (it has `langchain_core` and the provider SDKs). The runners load
`apps/api/.env` (existing environment variables win).

```bash
# live model via OpenRouter (needs OPENROUTER_API_KEY in apps/api/.env)
npm run eval:analysis          # single-turn analysis -> reports/latest.md
npm run eval:scenarios         # multi-turn engine scenarios -> reports/scenarios.md

# reply-quality judge (failure mode: fabricated specific fact)
npm run eval:replies           # generate reply traces with real OpenRouter replies
npm run eval:judge:dev         # tune judge prompt/rubric on the dev split
npm run eval:judge:test        # run the held-out test split once -> reports/reply_judge.md

# additional reply-judge failure modes
npm run eval:judge:ungrounded  # ungrounded_benefit
npm run eval:judge:evasive     # evasive_answer

# label agreement proxy + human-review list
npm run eval:label-review

# production monitoring: sample real turns from `turns`, judge, write verdicts back
cd apps/api && uv run python ../../evals/runners/judge_turns.py --days 7 --sample 20 --report

# feedback loop: collect flagged turns for review, then merge reviewed labels
cd apps/api && uv run python ../../evals/runners/promote_turns.py --days 30
# edit evals/datasets/production_candidates.jsonl (set label PASS/FAIL, split dev/test), then:
cd apps/api && uv run python ../../evals/runners/promote_turns.py --merge ../../evals/datasets/production_candidates.jsonl --dataset ../../evals/datasets/reply_labels.jsonl

# CI gate over the newest saved results (exits 1 on regression)
npm run eval:gate

# compare two saved runs (models, prompts or datasets)
npm run eval:compare -- evals/results/<a>.json evals/results/<b>.json
```

Each run writes a JSON record to `results/` with the git SHA, dataset hash, prompt
hashes, model, per-case outputs, and aggregate metrics (including a 95% Wilson CI on
the pass rate); `--report` also writes the markdown scorecard. `compare.py` shows metric
deltas plus an exact McNemar test over the cases that flipped between the two runs.
Use `--model` to evaluate another OpenRouter model, e.g.
`--model anthropic/claude-haiku-4.5`. `cohens_kappa` in `graders/code/stats.py` is there
for rubric agreement checks before an LLM judge is trusted.

## Workflow for adding cases

1. Find a real or likely failure (e.g. from a live eval run or a conversation).
2. Add it to `datasets/analysis.jsonl` with the expected label.
3. Re-run the eval; if it is an invariant a unit test can protect, add/update a test
   in `apps/api/tests/` too.

Later slices:
- `graders/judge/` + `prompts/judge_rubric.md` for reply quality, calibrated against human labels.
- More adversarial scenarios and a scenario-level compare workflow.
