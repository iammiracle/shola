# Analysis eval report

- Run: 2026-12-16T16:21:25+00:00  ·  git `218df4d`
- Provider/model: `openrouter` / `openai/gpt-4.1-mini`
- Dataset: `evals/datasets/analysis.jsonl` (`46602a6ad1388883`)
- Analysis prompt: `2951b3a72178a37f`

## Scores

| metric | value |
|---|---|
| pass (intent + price) | 62/62 (100.0%, 95% CI 94.2–100.0%) |
| intent accuracy | 100.0% |
| price accuracy | 100.0% |
| sentiment accuracy (advisory) | 88.7% |
| errors | 0 |
| avg / p95 latency | 896.72 ms / 1290.79 ms |
| tokens in / out | 72176 / 1094 |
| total / avg cost | $0.030621 / $0.000494 per case |

### By expected intent

| intent | passed | accuracy |
|---|---|---|
| accept | 11/11 | 100.0% |
| clarify | 4/4 | 100.0% |
| inquire | 8/8 | 100.0% |
| negotiate | 29/29 | 100.0% |
| reject_negotiation | 6/6 | 100.0% |
| reject_offer | 4/4 | 100.0% |

## Failures (0)

None.

Sentiment mismatches are listed as `wrong` only for transparency; `passed` counts intent + price.
