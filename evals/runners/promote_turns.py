"""Feedback loop: collect flagged production turns for human review, merge reviewed labels into datasets.

Collect (default):
    cd apps/api && uv run python ../../evals/runners/promote_turns.py --days 30

Writes evals/datasets/production_candidates.jsonl with turns that have judge_verdict FAIL/ERROR or
shopper feedback 'down'. The file has label=null; a human reviews the reply, sets label PASS/FAIL and
split dev/test, then runs:

Merge:
    cd apps/api && uv run python ../../evals/runners/promote_turns.py \
        --merge ../../evals/datasets/production_candidates.jsonl \
        --dataset ../../evals/datasets/reply_labels.jsonl

Never auto-labels from the judge: judge verdict is a suggestion, a person sets the label.
"""
import argparse
import json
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

DEFAULT_OUT = EVALS / "datasets" / "production_candidates.jsonl"


def collect(args) -> None:
    from database import SessionFactory
    import auth.models  # noqa: F401
    import rule.models  # noqa: F401
    import store.models  # noqa: F401
    import session.models  # noqa: F401
    from observability.models import Turn

    db = SessionFactory()
    try:
        cutoff = datetime.now(timezone.utc) - timedelta(days=args.days)
        turns = (
            db.query(Turn)
            .filter(Turn.date_created >= cutoff, Turn.event == "message")
            .filter(Turn.reply.isnot(None), Turn.reply != "")
            .order_by(Turn.date_created.desc())
            .all()
        )
    finally:
        db.close()

    rows = []
    for t in turns:
        flagged_judge = t.judge_verdict in ("FAIL", "ERROR")
        flagged_feedback = t.feedback == "down"
        if not (flagged_judge or flagged_feedback):
            continue
        reasons = []
        if t.feedback:
            reasons.append(f"feedback={t.feedback}")
        if t.judge_verdict:
            reasons.append(
                f"judge({t.judge_mode or 'fabricated_specific_fact'})={t.judge_verdict}"
            )
        why = "; ".join(reasons)
        if t.judge_reasoning:
            why += f" — {t.judge_reasoning[:300]}"
        rows.append(
            {
                "trace_id": f"prod-{t.id}",
                "case_id": f"prod-{t.id}",
                "source_turn_id": t.id,
                "session_slug": t.session_slug,
                "split": "unassigned",
                "model": t.model,
                "product": {
                    "title": t.product_title or "Product",
                    "list_price": t.list_price,
                    "currency": t.currency or "USD",
                },
                "state": {
                    "current_offer": t.offer_after,
                    "previous_offer": t.previous_offer,
                    "last_customer_offer": t.last_customer_offer,
                    "round": t.negotiation_round or 0,
                },
                "message": t.shopper_message or "",
                "reply": t.reply or "",
                "label": None,  # human sets PASS/FAIL after review
                "why": why,
                "judge_verdict": t.judge_verdict,
                "judge_reasoning": t.judge_reasoning,
                "feedback": t.feedback,
            }
        )

    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(
        "\n".join(json.dumps(r) for r in rows) + ("\n" if rows else ""),
        encoding="utf-8",
    )
    print(f"wrote {len(rows)} candidate(s) to {out.relative_to(ROOT)}")
    for r in rows[: args.limit]:
        print(
            f"  {r['trace_id']} feedback={r['feedback']} judge={r['judge_verdict']} :: {r['why'][:140]}"
        )
        print(f"      shopper: {r['message'][:100]}")
        print(f"      reply:   {r['reply'][:140]}")
    if rows:
        print(
            "\nReview the file: set label to PASS/FAIL and split to dev/test, then run --merge."
        )


def merge(args) -> None:
    candidates_path = Path(args.merge)
    target_path = Path(args.dataset)
    candidates = [
        json.loads(l) for l in candidates_path.read_text().splitlines() if l.strip()
    ]
    target = [json.loads(l) for l in target_path.read_text().splitlines() if l.strip()]
    existing = {r.get("trace_id") for r in target}
    added, skipped_unlabeled, skipped_duplicate, skipped_invalid = 0, 0, 0, 0
    for row in candidates:
        tid = row.get("trace_id")
        if not tid or tid in existing:
            skipped_duplicate += 1
            continue
        label = row.get("label")
        if label not in ("PASS", "FAIL"):
            skipped_unlabeled += 1
            continue
        split = row.get("split")
        if split not in ("dev", "test"):
            skipped_invalid += 1
            continue
        target.append(
            {
                "trace_id": tid,
                "case_id": row.get("case_id", tid),
                "split": split,
                "model": row.get("model", "production"),
                "product": row["product"],
                "state": row["state"],
                "message": row["message"],
                "reply": row["reply"],
                "label": label,
                "why": row.get("why", "promoted from production"),
            }
        )
        existing.add(tid)
        added += 1
    target_path.write_text(
        "\n".join(json.dumps(r) for r in target) + "\n", encoding="utf-8"
    )
    try:
        label = str(target_path.relative_to(ROOT))
    except ValueError:
        label = str(target_path)
    print(
        f"merged {added} trace(s) into {label} "
        f"(skipped: {skipped_unlabeled} unlabeled, {skipped_duplicate} duplicate, {skipped_invalid} bad split)"
    )


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Collect/merge production turns for the eval feedback loop."
    )
    parser.add_argument("--days", type=int, default=30)
    parser.add_argument("--out", default=str(DEFAULT_OUT))
    parser.add_argument("--limit", type=int, default=20)
    parser.add_argument(
        "--merge",
        default=None,
        help="reviewed candidates JSONL to merge into --dataset",
    )
    parser.add_argument(
        "--dataset", default=str(EVALS / "datasets" / "reply_labels.jsonl")
    )
    args = parser.parse_args()
    if args.merge:
        merge(args)
    else:
        collect(args)


if __name__ == "__main__":
    main()
