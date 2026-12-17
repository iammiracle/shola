"""Summarize recent rows from the `turns` table (production chat telemetry).

Run from apps/api/src after the API has handled some conversations:
    cd apps/api/src && uv run python scripts/report_turns.py --days 7
"""
import argparse
import sys
from collections import Counter
from datetime import datetime, timedelta, timezone
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from database import SessionFactory  # noqa: E402
import auth.models  # noqa: E402, F401
import rule.models  # noqa: E402, F401
import store.models  # noqa: E402, F401
from observability.models import Turn  # noqa: E402
from session.models import RuleSession  # noqa: E402


def p95(values):
    if not values:
        return 0.0
    values = sorted(values)
    return values[max(0, int(0.95 * len(values)) - 1)]


def main() -> None:
    parser = argparse.ArgumentParser(description="Summarize recent turns.")
    parser.add_argument("--days", type=int, default=7)
    parser.add_argument("--limit-failures", type=int, default=10)
    args = parser.parse_args()

    db = SessionFactory()
    try:
        cutoff = datetime.now(timezone.utc) - timedelta(days=args.days)
        turns = (
            db.query(Turn)
            .filter(Turn.date_created >= cutoff)
            .order_by(Turn.date_created.desc())
            .all()
        )
        if not turns:
            print(f"No turns in the last {args.days} day(s).")
            return

        latencies = [float(t.latency_ms) for t in turns if t.latency_ms is not None]
        costs = [float(t.cost_usd) for t in turns if t.cost_usd is not None]
        missing_cost = sum(1 for t in turns if t.cost_usd is None)
        tokens_in = sum(
            (t.analysis_input_tokens or 0) + (t.reply_input_tokens or 0) for t in turns
        )
        tokens_out = sum(
            (t.analysis_output_tokens or 0) + (t.reply_output_tokens or 0)
            for t in turns
        )
        errors = [t for t in turns if t.error]
        violations = [t for t in turns if t.price_violations]
        out_of_bounds = [t for t in turns if t.in_bounds is False]
        flagged = [
            t for t in turns if t.error or t.price_violations or t.in_bounds is False
        ]

        session_ids = {t.session_id for t in turns}
        sessions = db.query(RuleSession).filter(RuleSession.id.in_(session_ids)).all()
        statuses = Counter(s.negotiation_status for s in sessions)

        print(
            f"Turns (last {args.days}d): {len(turns)} across {len(session_ids)} sessions"
        )
        print("By event:", dict(Counter(t.event for t in turns)))
        print("By model:", dict(Counter(t.model or "none" for t in turns)))
        print("Session outcomes:", dict(statuses))
        print(
            f"Errors: {len(errors)} · PriceGuard violation turns: {len(violations)} · "
            f"Out-of-bounds turns: {len(out_of_bounds)}"
        )
        print(f"Feedback: {dict(Counter(t.feedback for t in turns if t.feedback))}")
        if costs:
            print(
                f"Cost: total=${sum(costs):.4f} · avg/turn=${sum(costs) / len(costs):.5f} · "
                f"tokens in={tokens_in} out={tokens_out}"
                + (f" · missing price for {missing_cost} turns" if missing_cost else "")
            )
        judged = [t for t in turns if t.judge_verdict]
        if judged:
            verdicts = Counter(t.judge_verdict for t in judged)
            print(f"Judge verdicts: {dict(verdicts)}")
        if latencies:
            print(
                f"Turn latency: avg={sum(latencies) / len(latencies):.0f} ms · p95={p95(latencies):.0f} ms"
            )
        if flagged:
            print(f"\nFlagged turns (showing up to {args.limit_failures}):")
            for t in flagged[: args.limit_failures]:
                print(
                    f"  turn={t.id} #{t.turn_index} session={t.session_slug} "
                    f"event={t.event} error={t.error} violations={t.price_violations} in_bounds={t.in_bounds}"
                )
                if t.shopper_message:
                    print(f"      shopper: {t.shopper_message[:120]}")
                if t.reply:
                    print(f"      reply:   {t.reply[:120]}")
    finally:
        db.close()


if __name__ == "__main__":
    main()
