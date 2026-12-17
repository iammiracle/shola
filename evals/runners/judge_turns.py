"""Run the reply-quality judge on a sample of real production turns from Postgres.

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/judge_turns.py --days 7 --sample 20 --report

Reads rows from the `turns` table (Socket.IO and REST chats), samples them, and calls the same
fabricated-specific-fact judge used for offline reply evals. No labels are required; this is
monitoring, not calibration (calibrate the judge offline with run_reply_judge.py first).
"""
import argparse
import asyncio
import json
import os
import random
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[2]
EVALS = ROOT / "evals"
sys.path.insert(0, str(ROOT / "apps" / "api" / "src"))
sys.path.insert(0, str(EVALS))

try:
    from dotenv import load_dotenv

    load_dotenv(ROOT / "apps" / "api" / ".env", override=False)
except Exception:
    pass

from database import SessionFactory  # noqa: E402
import auth.models  # noqa: E402, F401
import rule.models  # noqa: E402, F401
import store.models  # noqa: E402, F401
import session.models  # noqa: E402, F401
from graders.judge.reply_judge import (
    build_judge_prompt,
    judge_trace,
    make_judge,
)  # noqa: E402
from observability.models import Turn  # noqa: E402

RESULTS_DIR = EVALS / "results"
REPORT_PATH = EVALS / "reports" / "reply_judge_turns.md"


def turn_to_trace(turn) -> dict[str, Any]:
    return {
        "trace_id": f"turn-{turn.id}",
        "turn_id": turn.id,
        "session_slug": turn.session_slug,
        "product": {
            "title": turn.product_title or "Product",
            "list_price": turn.list_price,
            "currency": turn.currency or "USD",
        },
        "state": {
            "current_offer": turn.offer_after,
            "previous_offer": turn.previous_offer,
            "last_customer_offer": turn.last_customer_offer,
            "round": turn.negotiation_round or 0,
        },
        "message": turn.shopper_message or "",
        "reply": turn.reply or "",
        "feedback": turn.feedback,
        "model": turn.model,
        "prompt_version": turn.prompt_version,
        "cost_usd": turn.cost_usd,
        "input_tokens": (turn.analysis_input_tokens or 0)
        + (turn.reply_input_tokens or 0),
        "output_tokens": (turn.analysis_output_tokens or 0)
        + (turn.reply_output_tokens or 0),
    }


def write_report(record: dict[str, Any], path: Path) -> None:
    m = record["metrics"]
    lines = [
        "# Reply judge on production turns",
        "",
        f"- Run: {record['run_at']} · git `{record['git_sha']}`",
        f"- Sampled: {m['total']} of {record['available']} message turns from last {record['days']} day(s) "
        f"(seed {record['seed']})",
        f"- Judge: `{record['model']}` · judge prompt `{record['judge_prompt_sha256']}`",
        "",
        f"FAIL flagged: **{m['fail_count']}/{m['total']} ({m['fail_rate'] * 100:.1f}%)** · "
        f"PASS: {m['pass_count']} · errors: {m['errors']}",
        f"- Sampled turns cost: ${record.get('sampled_cost_usd') or 0:.4f} · tokens in/out: "
        f"{record.get('sampled_input_tokens', 0)}/{record.get('sampled_output_tokens', 0)}",
        "",
        "## Flagged turns",
        "",
    ]
    fails = [c for c in record["traces"] if c["verdict"] == "FAIL"]
    if not fails:
        lines.append("None.")
    else:
        lines += [
            "| trace | session | shopper message | AI reply | judge reasoning |",
            "|---|---|---|---|---|",
        ]
        for c in fails:
            reply = str(c.get("reply", "")).replace("\n", " ").replace("|", "\\|")
            msg = str(c.get("message", "")).replace("\n", " ").replace("|", "\\|")
            reasoning = (
                str(c.get("reasoning", "")).replace("\n", " ").replace("|", "\\|")
            )
            lines.append(
                f"| {c['trace_id']} | {c.get('session_slug', '')} | {msg} | {reply} | {reasoning} |"
            )
    lines += [
        "",
        "## All sampled turns",
        "",
        "| trace | feedback | verdict | judge reasoning |",
        "|---|---|---|---|",
    ]
    for c in record["traces"]:
        reasoning = str(c.get("reasoning", "")).replace("\n", " ").replace("|", "\\|")
        if len(reasoning) > 200:
            reasoning = reasoning[:197] + "..."
        lines.append(
            f"| {c['trace_id']} | {c.get('feedback') or ''} | {c['verdict']} | {reasoning} |"
        )
    lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines), encoding="utf-8")


async def main_async(args) -> None:
    db = SessionFactory()
    try:
        cutoff = datetime.now(timezone.utc) - timedelta(days=args.days)
        query = (
            db.query(Turn)
            .filter(Turn.date_created >= cutoff, Turn.event == "message")
            .filter(Turn.reply.isnot(None), Turn.reply != "")
            .order_by(Turn.date_created.desc())
        )
        turns = query.all()
    finally:
        db.close()

    if not turns:
        print(f"No message turns in the last {args.days} day(s).")
        return
    available = len(turns)
    if args.sample and args.sample < available:
        turns = random.Random(args.seed).sample(turns, args.sample)
    traces = [turn_to_trace(t) for t in turns]

    llm, model_name = make_judge(args.model)
    prompt = build_judge_prompt(args.failure_mode)
    sem = asyncio.Semaphore(4)

    async def run_one(trace):
        async with sem:
            try:
                result = await judge_trace(llm, trace, prompt=prompt)
                return result["judgment"], result.get("reasoning", ""), None
            except Exception as exc:
                return "ERROR", "", f"{type(exc).__name__}: {exc}"

    results = await asyncio.gather(*(run_one(t) for t in traces))
    out_traces = []
    for trace, (verdict, reasoning, error) in zip(traces, results):
        out_traces.append(
            {**trace, "verdict": verdict, "reasoning": reasoning, "error": error}
        )

    fails = [t for t in out_traces if t["verdict"] == "FAIL"]
    errors = [t for t in out_traces if t["verdict"] == "ERROR"]
    metrics = {
        "total": len(out_traces),
        "fail_count": len(fails),
        "pass_count": len(out_traces) - len(fails) - len(errors),
        "fail_rate": round(len(fails) / len(out_traces), 4) if out_traces else 0.0,
        "errors": len(errors),
    }
    record = {
        "run_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "git_sha": _git_sha(),
        "days": args.days,
        "available": available,
        "sample": args.sample,
        "seed": args.seed,
        "model": model_name,
        "failure_mode": args.failure_mode,
        "judge_prompt_sha256": __import__("hashlib")
        .sha256(prompt.encode())
        .hexdigest()[:16],
        "sampled_cost_usd": round(
            sum(float(t.get("cost_usd") or 0) for t in out_traces), 6
        ),
        "sampled_input_tokens": sum(
            int(t.get("input_tokens") or 0) for t in out_traces
        ),
        "sampled_output_tokens": sum(
            int(t.get("output_tokens") or 0) for t in out_traces
        ),
        "metrics": metrics,
        "traces": out_traces,
    }

    if not args.no_write:
        db = SessionFactory()
        try:
            judged_at = datetime.now(timezone.utc)
            rows = (
                db.query(Turn)
                .filter(Turn.id.in_([t["turn_id"] for t in out_traces]))
                .all()
            )
            by_id = {t["turn_id"]: t for t in out_traces}
            for row in rows:
                result = by_id.get(row.id)
                if result is None:
                    continue
                row.judge_verdict = result["verdict"]
                row.judge_reasoning = result.get("reasoning") or ""
                row.judge_model = model_name
                row.judge_mode = args.failure_mode
                row.judged_at = judged_at
            db.commit()
        finally:
            db.close()
    else:
        print("verdicts not written back to turns (--no-write)")

    out = None
    if not args.no_save:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        stamp = record["run_at"].replace(":", "-")
        model_slug = model_name.replace("/", "_")
        out = RESULTS_DIR / f"judge-turns-{stamp}-{model_slug}.json"
        out.write_text(json.dumps(record, indent=2), encoding="utf-8")
    if args.report:
        write_report(record, REPORT_PATH)

    print(
        f"sampled {metrics['total']}/{available} message turns from last {args.days} day(s)"
    )
    print(
        f"FAIL flagged: {metrics['fail_count']}/{metrics['total']} ({metrics['fail_rate'] * 100:.1f}%) · "
        f"PASS={metrics['pass_count']} errors={metrics['errors']}"
    )
    if fails:
        print("\nflagged FAIL:")
        for t in fails:
            print(
                f"  {t['trace_id']} session={t['session_slug']} feedback={t.get('feedback')}"
            )
            print(f"      shopper: {t['message'][:140]}")
            print(f"      reply:   {t['reply'][:160]}")
            print(f"      judge:   {t['reasoning'][:180]}")
    if out:
        print(f"wrote {out.relative_to(ROOT)}")
    if args.report:
        print(f"wrote {REPORT_PATH.relative_to(ROOT)}")


def _git_sha() -> str:
    import subprocess

    try:
        return subprocess.check_output(
            ["git", "rev-parse", "--short", "HEAD"],
            cwd=ROOT,
            text=True,
            stderr=subprocess.DEVNULL,
        ).strip()
    except Exception:
        return "unknown"


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Judge a sample of production turns from Postgres."
    )
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument(
        "--sample", type=int, default=20, help="max turns to judge (0 = all)"
    )
    parser.add_argument("--seed", type=int, default=0)
    parser.add_argument(
        "--model",
        default=None,
        help="judge model (default JUDGE_MODEL or openai/gpt-4.1-mini)",
    )
    parser.add_argument(
        "--failure-mode",
        default="fabricated_specific_fact",
        choices=["fabricated_specific_fact", "ungrounded_benefit", "evasive_answer"],
    )
    parser.add_argument(
        "--report", action="store_true", help="write evals/reports/reply_judge_turns.md"
    )
    parser.add_argument("--no-save", action="store_true")
    parser.add_argument(
        "--no-write",
        action="store_true",
        help="do not write judge verdicts back to turns",
    )
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
