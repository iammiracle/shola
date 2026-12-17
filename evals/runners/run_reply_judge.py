"""Calibrate the reply-quality LLM judge against labeled traces.

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/run_reply_judge.py --split dev
    cd apps/api && uv run python ../../evals/runners/run_reply_judge.py --split test --report

Workflow: tune the judge prompt/rubric on `dev` until TPR/TNR look good, then run `test` once.
Test labels must not be used to tune the judge. FAIL is the positive class (a failure we want caught).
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

from graders.judge.reply_judge import (  # noqa: E402
    build_judge_prompt,
    judge_trace,
    make_judge,
    tpr_tnr,
)
from observability.cost import estimate_cost_usd  # noqa: E402

DEFAULT_DATASET = EVALS / "datasets" / "reply_labels.jsonl"
RESULTS_DIR = EVALS / "results"
REPORT_PATH = EVALS / "reports" / "reply_judge.md"


def load_rows(path: Path, split: str) -> list[dict[str, Any]]:
    rows = [json.loads(line) for line in path.read_text().splitlines() if line.strip()]
    if split != "all":
        rows = [r for r in rows if r.get("split") == split]
    return rows


def sha256_text(text: str) -> str:
    return hashlib.sha256(text.encode("utf-8")).hexdigest()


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


def write_report(record: dict[str, Any], path: Path) -> None:
    m = record["metrics"]
    lines = [
        "# Reply judge report",
        "",
        f"- Run: {record['run_at']} · git `{record['git_sha']}`",
        f"- Split: **{record['split']}** · Failure mode: `{record.get('failure_mode', 'fabricated_specific_fact')}` · Judge model: `{record['model']}`",
        f"- Dataset: `{record['dataset']}` ({record['dataset_sha256'][:16]})",
        f"- Judge prompt: `{record['judge_prompt_sha256']}`",
        "",
        "## Verdict vs labels (FAIL = positive class)",
        "",
        "| metric | value |",
        "|---|---|",
        f"| accuracy | {m['accuracy'] * 100:.1f}% ({m['tp'] + m['tn']}/{m['total']}) |",
        f"| TPR (caught real FAILs) | {m['tpr'] * 100:.1f}% ({m['tp']}/{m['tp'] + m['fn']}) |",
        f"| TNR (recognized PASSes) | {m['tnr'] * 100:.1f}% ({m['tn']}/{m['tn'] + m['fp']}) |",
        f"| precision (flagged FAILs that were FAIL) | {m['precision'] * 100:.1f}% ({m['tp']}/{m['tp'] + m['fp']}) |",
        f"| confusion | TP={m['tp']} FN={m['fn']} TN={m['tn']} FP={m['fp']} |",
        f"| judge tokens in / out | {m.get('input_tokens', 0)} / {m.get('output_tokens', 0)} |",
        f"| judge total cost | ${m.get('cost_usd_total', 0):.6f} |",
        f"| judge avg latency | {m.get('avg_latency_ms', 0)} ms |",
        "",
        "## Disagreements",
        "",
    ]
    disagreements = [r for r in record["cases"] if r["verdict"] != r["label"]]
    if not disagreements:
        lines.append("None.")
    else:
        lines += [
            "| trace | label | verdict | why (label) | judge reasoning |",
            "|---|---|---|---|---|",
        ]
        for row in disagreements:
            why = str(row.get("why", "")).replace("|", "\\|")
            reasoning = (
                str(row.get("reasoning", "")).replace("\n", " ").replace("|", "\\|")
            )
            lines.append(
                f"| {row['trace_id']} | {row['label']} | {row['verdict']} | {why} | {reasoning} |"
            )
    lines += [
        "",
        "## All verdicts",
        "",
        "| trace | split | label | verdict | reasoning |",
        "|---|---|---|---|---|",
    ]
    for row in record["cases"]:
        reasoning = str(row.get("reasoning", "")).replace("\n", " ").replace("|", "\\|")
        if len(reasoning) > 220:
            reasoning = reasoning[:217] + "..."
        lines.append(
            f"| {row['trace_id']} | {row['split']} | {row['label']} | {row['verdict']} | {reasoning} |"
        )
    lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


def write_generated_report(record: dict[str, Any], path: Path) -> None:
    m = record["metrics"]
    lines = [
        "# Reply judge on generated traces",
        "",
        f"- Run: {record['run_at']} · git `{record['git_sha']}`",
        f"- Trace file: `{record['dataset']}` · Judge: `{record['model']}`",
        f"- Judge prompt: `{record['judge_prompt_sha256']}`",
        "",
        f"FAIL flagged: **{m['fail_count']}/{m['total']} ({m['fail_rate'] * 100:.1f}%)** · "
        f"PASS: {m['pass_count']} · errors: {m['errors']}",
        f"- Judge tokens in/out: {m.get('input_tokens', 0)}/{m.get('output_tokens', 0)} · "
        f"cost ${m.get('cost_usd_total', 0):.6f} · avg latency {m.get('avg_latency_ms', 0)} ms",
        "",
        "## Flagged traces",
        "",
    ]
    fails = [c for c in record["cases"] if c["verdict"] == "FAIL"]
    if not fails:
        lines.append("None.")
    else:
        lines += ["| trace | reply | judge reasoning |", "|---|---|---|"]
        for c in fails:
            reply = str(c.get("reply", "")).replace("\n", " ").replace("|", "\\|")
            reasoning = (
                str(c.get("reasoning", "")).replace("\n", " ").replace("|", "\\|")
            )
            lines.append(f"| {c['trace_id']} | {reply} | {reasoning} |")
    lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


async def main_async(args) -> None:
    traces_mode = bool(args.traces)
    dataset_path = (
        Path(args.traces).resolve() if traces_mode else Path(args.dataset).resolve()
    )
    if traces_mode:
        data = json.loads(dataset_path.read_text())
        rows = [
            {**t, "label": None, "split": "generated", "why": ""}
            for t in data["traces"]
        ]
    else:
        rows = load_rows(dataset_path, args.split)
    llm, model_name = make_judge(args.model)
    prompt = build_judge_prompt(args.failure_mode)

    sem = asyncio.Semaphore(4)

    async def run_one(row):
        async with sem:
            started = time.perf_counter()
            try:
                result = await judge_trace(llm, row, prompt=prompt)
                return (
                    result["judgment"],
                    result.get("reasoning", ""),
                    result.get("raw", ""),
                    None,
                    result.get("input_tokens", 0),
                    result.get("output_tokens", 0),
                    round((time.perf_counter() - started) * 1000, 2),
                )
            except Exception as exc:
                return (
                    "ERROR",
                    "",
                    "",
                    f"{type(exc).__name__}: {exc}",
                    0,
                    0,
                    round((time.perf_counter() - started) * 1000, 2),
                )

    results = await asyncio.gather(*(run_one(row) for row in rows))
    cases = []
    for row, (verdict, reasoning, raw, error, in_tok, out_tok, latency_ms) in zip(
        rows, results
    ):
        cases.append(
            {
                "trace_id": row["trace_id"],
                "split": row.get("split"),
                "label": row["label"],
                "why": row.get("why", ""),
                "verdict": verdict,
                "reasoning": reasoning,
                "raw": raw,
                "error": error,
                "message": row.get("message", ""),
                "reply": row.get("reply", ""),
                "input_tokens": in_tok,
                "output_tokens": out_tok,
                "latency_ms": latency_ms,
            }
        )

    total_in = sum(c["input_tokens"] for c in cases)
    total_out = sum(c["output_tokens"] for c in cases)
    avg_latency = (
        round(sum(c["latency_ms"] for c in cases) / len(cases), 2) if cases else 0.0
    )
    judge_cost = estimate_cost_usd(model_name, total_in, total_out)

    if traces_mode:
        fails = [c for c in cases if c["verdict"] == "FAIL"]
        errors = [c for c in cases if c["verdict"] == "ERROR"]
        metrics = {
            "total": len(cases),
            "fail_count": len(fails),
            "pass_count": len(cases) - len(fails) - len(errors),
            "fail_rate": round(len(fails) / len(cases), 4) if cases else 0.0,
            "errors": len(errors),
        }
    else:
        metrics = tpr_tnr([c["verdict"] for c in cases], [c["label"] for c in cases])
        errors = [c for c in cases if c["verdict"] == "ERROR"]
    metrics.update(
        {
            "input_tokens": total_in,
            "output_tokens": total_out,
            "cost_usd_total": judge_cost if judge_cost is not None else 0.0,
            "avg_latency_ms": avg_latency,
        }
    )
    record = {
        "run_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "git_sha": git_sha(),
        "mode": "traces" if traces_mode else "labels",
        "split": "generated" if traces_mode else args.split,
        "failure_mode": args.failure_mode,
        "model": model_name,
        "dataset": str(dataset_path.relative_to(ROOT)),
        "dataset_sha256": sha256_text(dataset_path.read_text())[:64],
        "judge_prompt_sha256": sha256_text(prompt)[:16],
        "metrics": metrics,
        "cases": cases,
    }

    out = None
    if not args.no_save:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        stamp = record["run_at"].replace(":", "-")
        model_slug = model_name.replace("/", "_")
        mode_prefix = (
            ""
            if args.failure_mode == "fabricated_specific_fact"
            else f"{args.failure_mode}-"
        )
        prefix = (
            "judge-generated" if traces_mode else f"judge-{mode_prefix}{args.split}"
        )
        out = RESULTS_DIR / f"{prefix}-{stamp}-{model_slug}.json"
        out.write_text(json.dumps(record, indent=2), encoding="utf-8")
    if args.report:
        if traces_mode:
            write_generated_report(
                record, REPORT_PATH.with_name("reply_judge_traces.md")
            )
        elif args.failure_mode == "fabricated_specific_fact":
            write_report(record, REPORT_PATH)
        else:
            write_report(
                record, REPORT_PATH.with_name(f"reply_judge_{args.failure_mode}.md")
            )

    if traces_mode:
        print(
            f"traces={dataset_path.name} judge_model={model_name} cases={metrics['total']}"
        )
        print(
            f"FAIL={metrics['fail_count']}/{metrics['total']} ({metrics['fail_rate'] * 100:.1f}%)  "
            f"PASS={metrics['pass_count']}  errors={metrics['errors']}"
        )
        if fails:
            print("\nflagged FAIL:")
            for c in fails:
                print(f"  {c['trace_id']}")
                print(f"      reply: {c['reply'][:180]}")
                print(f"      judge: {c['reasoning'][:180]}")
    else:
        print(f"split={args.split} judge_model={model_name} cases={metrics['total']}")
        print(
            f"accuracy={metrics['accuracy'] * 100:.1f}%  TPR={metrics['tpr'] * 100:.1f}%  "
            f"TNR={metrics['tnr'] * 100:.1f}%  precision={metrics['precision'] * 100:.1f}%"
        )
        print(
            f"confusion: TP={metrics['tp']} FN={metrics['fn']} TN={metrics['tn']} FP={metrics['fp']}"
        )
        disagreements = [c for c in cases if c["verdict"] != c["label"]]
        if disagreements:
            print(f"\ndisagreements ({len(disagreements)}):")
            for c in disagreements:
                print(f"  {c['trace_id']} label={c['label']} verdict={c['verdict']}")
                print(f"      reply: {c['reply'][:150]}")
                print(f"      why label: {c['why']}")
                print(f"      judge: {c['reasoning'][:180]}")
    if out:
        print(f"wrote {out.relative_to(ROOT)}")
    if args.report:
        if traces_mode:
            name = "reply_judge_traces.md"
        elif args.failure_mode == "fabricated_specific_fact":
            name = "reply_judge.md"
        else:
            name = f"reply_judge_{args.failure_mode}.md"
        print(f"wrote {REPORT_PATH.with_name(name).relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Calibrate the reply-quality judge against labels."
    )
    parser.add_argument("--dataset", default=None)
    parser.add_argument(
        "--failure-mode",
        default="fabricated_specific_fact",
        choices=["fabricated_specific_fact", "ungrounded_benefit", "evasive_answer"],
    )
    parser.add_argument(
        "--traces", default=None, help="judge a replies-*.json trace file (unlabeled)"
    )
    parser.add_argument("--split", default="dev", choices=["dev", "test", "all"])
    parser.add_argument(
        "--model",
        default=None,
        help="judge model (default: JUDGE_MODEL or openai/gpt-4.1-mini)",
    )
    parser.add_argument(
        "--report", action="store_true", help="write evals/reports/reply_judge.md"
    )
    parser.add_argument("--no-save", action="store_true")
    args = parser.parse_args()
    if args.dataset is None:
        if args.failure_mode == "fabricated_specific_fact":
            args.dataset = str(DEFAULT_DATASET)
        else:
            args.dataset = str(
                EVALS / "datasets" / f"reply_labels_{args.failure_mode}.jsonl"
            )
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
