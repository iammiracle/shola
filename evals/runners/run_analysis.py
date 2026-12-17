"""Run the single-turn analysis dataset through the real analysis path.

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/run_analysis.py --report
    cd apps/api && uv run python ../../evals/runners/run_analysis.py --model anthropic/claude-haiku-4.5 --report

Calls OpenRouter with the real analysis prompt; needs OPENROUTER_API_KEY in the environment
(or apps/api/.env).
"""
import argparse
import asyncio
import hashlib
import json
import os
import subprocess
import sys
import time
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
EVALS = ROOT / "evals"
sys.path.insert(0, str(ROOT / "apps" / "api" / "src"))
sys.path.insert(0, str(EVALS))

try:  # same .env the API reads; existing environment variables win
    from dotenv import load_dotenv

    load_dotenv(ROOT / "apps" / "api" / ".env", override=False)
except Exception:
    pass

from graders.code.analysis_grader import grade_case, summarize  # noqa: E402
from negotiator import prompt as prompts  # noqa: E402
from negotiator.llm import Usage, get_llm  # noqa: E402
from observability.cost import estimate_cost_usd  # noqa: E402

DEFAULT_DATASET = EVALS / "datasets" / "analysis.jsonl"
RESULTS_DIR = EVALS / "results"
REPORT_PATH = EVALS / "reports" / "latest.md"


def load_dataset(path: Path) -> list[dict[str, Any]]:
    cases = []
    with path.open(encoding="utf-8") as fh:
        for lineno, line in enumerate(fh, 1):
            line = line.strip()
            if not line:
                continue
            try:
                cases.append(json.loads(line))
            except json.JSONDecodeError as exc:
                raise SystemExit(f"{path}:{lineno}: invalid JSON: {exc}")
    return cases


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def git_sha() -> str:
    try:
        return subprocess.check_output(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=ROOT,
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
    except Exception:
        return "unknown"


def configure_model(model: str | None) -> None:
    if model:
        os.environ["LLM_MODEL"] = model


async def run(dataset_path: Path, model: str | None = None) -> dict[str, Any]:
    configure_model(model)
    llm = get_llm()
    model_name = getattr(llm, "model", None) or "unknown"
    cases = load_dataset(dataset_path)
    rows: list[dict[str, Any]] = []

    for case in cases:
        expected = case["expected"]
        started = time.perf_counter()
        error = None
        actual = None
        usage = Usage()
        try:
            analysis = await llm.analyze(
                case["message"], case.get("last_ai_message"), usage
            )
            actual = {
                "intent": analysis.intent,
                "price_requested": analysis.price_requested,
                "sentiment": analysis.sentiment,
            }
        except Exception as exc:  # provider down / bad key: record it, keep going
            error = f"{type(exc).__name__}: {exc}"
        latency_ms = round((time.perf_counter() - started) * 1000, 2)
        correct = (
            grade_case(expected, actual)
            if actual is not None
            else {
                "intent": False,
                "price": False,
                "sentiment": False,
                "passed": False,
            }
        )
        rows.append(
            {
                "id": case["id"],
                "message": case["message"],
                "last_ai_message": case.get("last_ai_message"),
                "expected": expected,
                "actual": actual,
                "correct": correct,
                "latency_ms": latency_ms,
                "input_tokens": usage.input_tokens,
                "output_tokens": usage.output_tokens,
                "cost_usd": estimate_cost_usd(
                    model_name, usage.input_tokens, usage.output_tokens
                ),
                "error": error,
            }
        )

    metrics = summarize(rows)
    costs = [r["cost_usd"] for r in rows if r["cost_usd"] is not None]
    metrics.update(
        {
            "input_tokens": sum(r["input_tokens"] for r in rows),
            "output_tokens": sum(r["output_tokens"] for r in rows),
            "cost_usd_total": round(sum(costs), 6),
            "avg_cost_usd": round(sum(costs) / len(rows), 8) if rows else 0.0,
            "cost_unknown_cases": sum(1 for r in rows if r["cost_usd"] is None),
        }
    )
    record = {
        "run_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "git_sha": git_sha(),
        "provider": llm.name,
        "model": model_name,
        "dataset": str(dataset_path.relative_to(ROOT)),
        "dataset_sha256": sha256_file(dataset_path),
        "analysis_prompt_sha256": sha256_text(prompts.ANALYSIS_PROMPT)[:16],
        "metrics": metrics,
        "cases": rows,
    }
    return record


def result_path(record: dict[str, Any]) -> Path:
    stamp = record["run_at"].replace(":", "-")
    model_slug = str(record["model"]).replace("/", "_").replace(":", "-")
    return RESULTS_DIR / f"{stamp}-{record['provider']}-{model_slug}.json"


def write_report(record: dict[str, Any], path: Path) -> None:
    metrics = record["metrics"]
    ci_low, ci_high = metrics.get("pass_rate_ci95") or [0.0, 0.0]
    lines = [
        "# Analysis eval report",
        "",
        f"- Run: {record['run_at']}  ·  git `{record['git_sha']}`",
        f"- Provider/model: `{record['provider']}` / `{record['model']}`",
        f"- Dataset: `{record['dataset']}` (`{record['dataset_sha256'][:16]}`)",
        f"- Analysis prompt: `{record['analysis_prompt_sha256']}`",
        "",
        "## Scores",
        "",
        "| metric | value |",
        "|---|---|",
        f"| pass (intent + price) | {metrics['passed']}/{metrics['total']} "
        f"({metrics['pass_rate'] * 100:.1f}%, 95% CI {ci_low * 100:.1f}–{ci_high * 100:.1f}%) |",
        f"| intent accuracy | {metrics['intent_accuracy'] * 100:.1f}% |",
        f"| price accuracy | {metrics['price_accuracy'] * 100:.1f}% |",
        f"| sentiment accuracy (advisory) | {metrics['sentiment_accuracy'] * 100:.1f}% |",
        f"| errors | {metrics['errors']} |",
        f"| avg / p95 latency | {metrics['avg_latency_ms']} ms / {metrics['p95_latency_ms']} ms |",
        f"| tokens in / out | {metrics.get('input_tokens', 0)} / {metrics.get('output_tokens', 0)} |",
        f"| total / avg cost | ${metrics.get('cost_usd_total', 0):.6f} / ${metrics.get('avg_cost_usd', 0):.6f} per case |",
        "",
        "### By expected intent",
        "",
        "| intent | passed | accuracy |",
        "|---|---|---|",
    ]
    for intent, bucket in metrics["by_intent"].items():
        lines.append(
            f"| {intent} | {bucket['passed']}/{bucket['total']} | {bucket['accuracy'] * 100:.1f}% |"
        )

    failures = [r for r in record["cases"] if not r["correct"]["passed"]]
    lines += ["", f"## Failures ({len(failures)})", ""]
    if not failures:
        lines.append("None.")
    else:
        lines += [
            "| id | message | expected (intent, price) | actual (intent, price) | wrong |",
            "|---|---|---|---|---|",
        ]
        for row in failures:
            exp, act = row["expected"], row["actual"] or {}
            wrong = ", ".join(
                k for k in ("intent", "price", "sentiment") if not row["correct"][k]
            )
            msg = row["message"].replace("|", "\\|")
            lines.append(
                f"| {row['id']} | {msg} | {exp['intent']}, {exp['price_requested']} | "
                f"{act.get('intent', '-')}, {act.get('price_requested', '-')} | {wrong} |"
            )
    lines += [
        "",
        "Sentiment mismatches are listed as `wrong` only for transparency; `passed` counts intent + price.",
        "",
    ]
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="Run the analysis eval dataset.")
    parser.add_argument(
        "--model",
        default=None,
        help="LLM_MODEL override (e.g. anthropic/claude-haiku-4.5)",
    )
    parser.add_argument("--dataset", default=str(DEFAULT_DATASET))
    parser.add_argument(
        "--report", action="store_true", help="write evals/reports/latest.md"
    )
    parser.add_argument(
        "--no-save", action="store_true", help="do not write a result JSON"
    )
    args = parser.parse_args()

    dataset_path = Path(args.dataset).resolve()
    record = asyncio.run(run(dataset_path, args.model))

    out = None
    if not args.no_save:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        out = result_path(record)
        out.write_text(json.dumps(record, indent=2), encoding="utf-8")
    if args.report:
        write_report(record, REPORT_PATH)

    m = record["metrics"]
    print(
        f"provider={record['provider']} model={record['model']} dataset={len(record['cases'])} cases"
    )
    print(
        f"pass (intent+price): {m['passed']}/{m['total']} ({m['pass_rate'] * 100:.1f}%)"
    )
    print(
        f"intent={m['intent_accuracy'] * 100:.1f}%  price={m['price_accuracy'] * 100:.1f}%  "
        f"sentiment={m['sentiment_accuracy'] * 100:.1f}%  errors={m['errors']}"
    )
    print(f"avg/p95 latency: {m['avg_latency_ms']} ms / {m['p95_latency_ms']} ms")
    print(
        f"tokens in/out: {m.get('input_tokens', 0)}/{m.get('output_tokens', 0)}  cost: ${m.get('cost_usd_total', 0):.6f}"
    )
    print(
        "by intent:",
        ", ".join(f"{k} {v['passed']}/{v['total']}" for k, v in m["by_intent"].items()),
    )
    if out:
        print(f"wrote {out.relative_to(ROOT)}")
    if args.report:
        print(f"wrote {REPORT_PATH.relative_to(ROOT)}")

    failures = [r for r in record["cases"] if not r["correct"]["passed"]]
    if failures:
        print(f"\nfailures ({len(failures)}):")
        for row in failures:
            exp, act = row["expected"], row["actual"] or {}
            wrong = ", ".join(k for k in ("intent", "price") if not row["correct"][k])
            print(f"  {row['id']} [{wrong}] {row['message']!r}")
            print(
                f"      expected: intent={exp['intent']!r} price={exp['price_requested']!r}"
            )
            print(
                f"      actual:   intent={act.get('intent')!r} price={act.get('price_requested')!r}"
                + (f" error={row['error']}" if row.get("error") else "")
            )


if __name__ == "__main__":
    main()
