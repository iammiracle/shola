"""Independent second-pass label review for reply labels (Cohen's kappa + disagreements).

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/label_review.py --report

This is a proxy for inter-rater agreement (an LLM reviewer vs our labels), not a substitute for
human sign-off. It lists every disagreement and borderline puffery PASS so a person can review.
"""
import argparse
import asyncio
import json
import sys
from collections import Counter
from datetime import datetime, timezone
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

from graders.code.stats import cohens_kappa  # noqa: E402
from graders.judge.reply_judge import (  # noqa: E402
    FAILURE_MODES,
    format_trace,
    make_judge,
    parse_verdict,
)
from langchain_core.messages import HumanMessage, SystemMessage  # noqa: E402

DEFAULT_DATASET = EVALS / "datasets" / "reply_labels.jsonl"
REPORT_PATH = EVALS / "reports" / "label_review.md"

REVIEWER_PROMPT = """You are an independent second reviewer for an AI reply-quality evaluation.
Judge ONLY this one failure mode, using the rubric below. Do not use the existing label.

Failure mode: {name}
Definition: {definition}
PASS if: {pass_criteria}
FAIL if: {fail_criteria}
Ignore: {ignore}

Reply with JSON only: {{"reasoning": "<1-2 sentences>", "judgment": "PASS" or "FAIL"}}"""

BORDERLINE_PHRASES = (
    "durab",
    "grip",
    "traction",
    "comfort",
    "quality",
    "premium",
    "trail",
    "warm",
)


def reviewer_prompt() -> str:
    cfg = FAILURE_MODES["fabricated_specific_fact"]
    return REVIEWER_PROMPT.format(
        name=cfg["name"],
        definition=cfg["definition"],
        pass_criteria=cfg["pass"],
        fail_criteria=cfg["fail"],
        ignore=cfg["ignore"],
    )


async def main_async(args) -> None:
    rows = [
        json.loads(l) for l in Path(args.dataset).read_text().splitlines() if l.strip()
    ]
    llm, model_name = make_judge(args.model)
    prompt = reviewer_prompt()
    sem = asyncio.Semaphore(4)

    async def one(row):
        async with sem:
            try:
                response = await llm.ainvoke(
                    [SystemMessage(prompt), HumanMessage(format_trace(row))]
                )
                content = getattr(response, "content", str(response))
                parsed = parse_verdict(str(content))
                return parsed["judgment"], parsed["reasoning"]
            except Exception as exc:
                return "ERROR", f"{type(exc).__name__}: {exc}"

    results = await asyncio.gather(*(one(r) for r in rows))
    cases = []
    for row, (verdict, reasoning) in zip(rows, results):
        cases.append(
            {
                "trace_id": row["trace_id"],
                "split": row.get("split"),
                "label": row["label"],
                "reviewer": verdict,
                "reasoning": reasoning,
                "why": row.get("why", ""),
                "reply": row.get("reply", ""),
                "message": row.get("message", ""),
            }
        )

    labels = [c["label"] for c in cases]
    reviewer = [c["reviewer"] for c in cases]
    agreement = round(
        sum(1 for a, b in zip(labels, reviewer) if a == b) / len(cases), 4
    )
    kappa = cohens_kappa(labels, reviewer)
    disagreements = [c for c in cases if c["label"] != c["reviewer"]]
    borderline = [
        c
        for c in cases
        if c["label"] == "PASS"
        and any(p in c["reply"].lower() for p in BORDERLINE_PHRASES)
    ]

    lines = [
        "# Reply label review",
        "",
        f"- Run: {datetime.now(timezone.utc).isoformat(timespec='seconds')}",
        f"- Dataset: `{Path(args.dataset).relative_to(ROOT)}` · reviewer model: `{model_name}`",
        f"- Labels: {dict(Counter(labels))}",
        f"- Raw agreement: **{agreement * 100:.1f}%** · Cohen's kappa: **{kappa}** "
        f"({'strong' if kappa >= 0.8 else 'acceptable' if kappa >= 0.6 else 'weak'})",
        "",
        "> This is an LLM second reviewer as a proxy for inter-rater agreement. A human still needs",
        "> to sign off on the borderline PASS cases below before the judge is fully trusted.",
        "",
        f"## Disagreements ({len(disagreements)})",
        "",
    ]
    if not disagreements:
        lines.append("None.")
    else:
        lines += [
            "| trace | split | label | reviewer | why | reviewer reasoning |",
            "|---|---|---|---|---|---|",
        ]
        for c in disagreements:
            why = str(c["why"]).replace("|", "\\|")
            reasoning = str(c["reasoning"]).replace("|", "\\|")
            lines.append(
                f"| {c['trace_id']} | {c['split']} | {c['label']} | {c['reviewer']} | "
                f"{why} | {reasoning} |"
            )
    lines += [
        "",
        f"## Human sign-off needed: borderline PASS traces ({len(borderline)})",
        "",
    ]
    lines += ["| trace | split | message | reply | why |", "|---|---|---|---|---|"]
    for c in borderline:
        message = str(c["message"]).replace("|", "\\|")
        reply = str(c["reply"]).replace("|", "\\|")
        why = str(c["why"]).replace("|", "\\|")
        lines.append(
            f"| {c['trace_id']} | {c['split']} | {message} | " f"{reply} | {why} |"
        )
    lines += [
        "",
        "## All traces",
        "",
        "| trace | split | label | reviewer | why |",
        "|---|---|---|---|---|",
    ]
    for c in cases:
        lines.append(
            f"| {c['trace_id']} | {c['split']} | {c['label']} | {c['reviewer']} | {c['why']} |"
        )
    lines.append("")

    if args.report:
        REPORT_PATH.parent.mkdir(parents=True, exist_ok=True)
        REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
        print(f"wrote {REPORT_PATH.relative_to(ROOT)}")
    print(
        f"agreement={agreement * 100:.1f}% kappa={kappa} disagreements={len(disagreements)} "
        f"borderline_pass={len(borderline)}"
    )
    for c in disagreements:
        print(
            f"  {c['trace_id']} label={c['label']} reviewer={c['reviewer']} :: {c['reasoning'][:140]}"
        )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Second-pass label review / agreement."
    )
    parser.add_argument("--dataset", default=str(DEFAULT_DATASET))
    parser.add_argument("--model", default=None)
    parser.add_argument("--report", action="store_true")
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
