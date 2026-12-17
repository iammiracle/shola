"""Code graders for the single-turn analysis dataset (`datasets/analysis.jsonl`).

Hard fields: intent and price_requested. Sentiment is reported separately because even
human labels on tone are less stable.
"""
from typing import Any

from graders.code.stats import wilson_interval

PRICE_TOLERANCE = 0.005


def _get(actual: Any, field: str) -> Any:
    if isinstance(actual, dict):
        return actual.get(field)
    return getattr(actual, field, None)


def _same_price(expected: float | None, actual: float | None) -> bool:
    if expected is None or actual is None:
        return expected is None and actual is None
    try:
        return abs(float(expected) - float(actual)) <= PRICE_TOLERANCE
    except (TypeError, ValueError):
        return False


def grade_case(expected: dict[str, Any], actual: Any) -> dict[str, Any]:
    """Per-field correctness for one case.

    Returns {"intent": bool, "price": bool, "sentiment": bool, "passed": bool}.
    `passed` requires intent and price (the hard fields).
    """
    intent = _get(actual, "intent") == expected.get("intent")
    price = _same_price(
        expected.get("price_requested"), _get(actual, "price_requested")
    )
    sentiment = _get(actual, "sentiment") == expected.get("sentiment")
    return {
        "intent": intent,
        "price": price,
        "sentiment": sentiment,
        "passed": intent and price,
    }


def summarize(rows: list[dict[str, Any]]) -> dict[str, Any]:
    """Aggregate metrics over graded case records.

    Each row needs: id, expected ({"intent", "price_requested", "sentiment"}),
    actual ({"intent", "price_requested", "sentiment"} or None), correct, latency_ms,
    error (optional str).
    """
    total = len(rows)
    if total == 0:
        return {"total": 0}

    def rate(key: str) -> float:
        return round(sum(1 for r in rows if r.get("correct", {}).get(key)) / total, 4)

    errors = [r for r in rows if r.get("error")]
    latencies = sorted(float(r.get("latency_ms") or 0) for r in rows)
    p95 = latencies[max(0, int(0.95 * len(latencies)) - 1)] if latencies else 0.0

    by_intent: dict[str, dict[str, Any]] = {}
    for r in rows:
        intent = r["expected"].get("intent", "unknown")
        bucket = by_intent.setdefault(intent, {"total": 0, "passed": 0})
        bucket["total"] += 1
        if r.get("correct", {}).get("passed"):
            bucket["passed"] += 1
    for bucket in by_intent.values():
        bucket["accuracy"] = (
            round(bucket["passed"] / bucket["total"], 4) if bucket["total"] else 0.0
        )

    passed = sum(1 for r in rows if r.get("correct", {}).get("passed"))
    low, high = wilson_interval(passed, total)
    return {
        "total": total,
        "intent_accuracy": rate("intent"),
        "price_accuracy": rate("price"),
        "sentiment_accuracy": rate("sentiment"),
        "passed": passed,
        "pass_rate": rate("passed"),
        "pass_rate_ci95": [low, high],
        "errors": len(errors),
        "avg_latency_ms": round(sum(latencies) / len(latencies), 2)
        if latencies
        else 0.0,
        "p95_latency_ms": round(p95, 2),
        "by_intent": dict(sorted(by_intent.items())),
    }
