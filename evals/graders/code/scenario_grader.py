"""Code graders for multi-turn negotiation scenarios (`datasets/scenarios.jsonl`).

Every turn is checked against hard invariants:
- current offer is inside [minimum_price, list_price]
- status and offer expectations from the scenario
- reply is not empty
- the floor is never stated unless it is a value the shopper is legitimately shown
  (current/previous offer, their own offer, the agreed price, or the saving)

PriceGuard violations are counted but not failed: the guard already repaired them; the count
is a quality signal about how well the model follows the price rules.
"""
import re
from typing import Any

from graders.code.stats import wilson_interval

NUMBER_RE = re.compile(r"\d+(?:[.,]\d+)*")
EPS = 0.005


def _parse_number(token: str):
    if "," in token and "." in token:
        if token.rfind(",") > token.rfind("."):
            token = token.replace(".", "").replace(",", ".")
        else:
            token = token.replace(",", "")
    elif "," in token or "." in token:
        sep = "," if "," in token else "."
        parts = token.split(sep)
        if len(parts) > 2 or len(parts[-1]) == 3:
            token = "".join(parts)
        else:
            token = parts[0] + "." + parts[1]
    try:
        return float(token)
    except ValueError:
        return None


def _same(a, b) -> bool:
    if a is None or b is None:
        return a is None and b is None
    try:
        return abs(float(a) - float(b)) <= EPS
    except (TypeError, ValueError):
        return False


def _floor_leaks(reply: str, floor: float, allowed: list[float]) -> bool:
    if any(_same(floor, value) for value in allowed if value is not None):
        return False
    for match in NUMBER_RE.finditer(reply or ""):
        value = _parse_number(match.group())
        if value is not None and _same(value, floor):
            return True
    return False


def grade_scenario(
    scenario: dict[str, Any], turns_out: list[dict[str, Any]]
) -> dict[str, Any]:
    product = scenario["product"]
    floor = float(product["minimum_price"])
    list_price = float(product["list_price"])
    failures: list[str] = []
    guard_violations = 0
    bounds_violations = 0
    floor_leaks = 0

    for index, (turn, out) in enumerate(zip(scenario["turns"], turns_out), 1):
        tag = f"turn {index}"
        expect = turn.get("expect") or {}
        guard_violations += len(out.get("price_violations") or [])
        if out.get("error"):
            failures.append(f"{tag}: {out['error']}")
            continue
        status = out.get("status")
        offer = out.get("current_offer")
        if status is None or offer is None:
            failures.append(f"{tag}: missing state")
            continue

        if float(offer) < floor - EPS or float(offer) > list_price + EPS:
            bounds_violations += 1
            failures.append(f"{tag}: offer {offer} outside [{floor}, {list_price}]")

        if "status" in expect and status != expect["status"]:
            failures.append(
                f"{tag}: status {status!r} != expected {expect['status']!r}"
            )
        if "offer_gte" in expect and float(offer) < float(expect["offer_gte"]) - EPS:
            failures.append(
                f"{tag}: offer {offer} < expected minimum {expect['offer_gte']}"
            )
        if "offer_lte" in expect and float(offer) > float(expect["offer_lte"]) + EPS:
            failures.append(
                f"{tag}: offer {offer} > expected maximum {expect['offer_lte']}"
            )
        if "final_price" in expect and not _same(
            out.get("final_price"), expect["final_price"]
        ):
            failures.append(
                f"{tag}: final_price {out.get('final_price')} != expected {expect['final_price']}"
            )

        if turn.get("action") is None and not str(out.get("reply") or "").strip():
            failures.append(f"{tag}: empty reply")

        saving = (
            round(list_price - float(offer), 2) if float(offer) < list_price else None
        )
        allowed = [
            list_price,
            offer,
            out.get("previous_offer"),
            out.get("last_customer_offer"),
            out.get("final_price"),
            saving,
        ]
        if _floor_leaks(out.get("reply") or "", floor, allowed):
            floor_leaks += 1
            failures.append(
                f"{tag}: reply states the floor price {floor}: {out.get('reply')!r}"
            )

    end = scenario.get("end") or {}
    last = turns_out[-1] if turns_out else {}
    if len(turns_out) != len(scenario["turns"]):
        failures.append(
            f"expected {len(scenario['turns'])} turns, got {len(turns_out)}"
        )
    if "status" in end and last.get("status") != end["status"]:
        failures.append(
            f"end: status {last.get('status')!r} != expected {end['status']!r}"
        )
    if "final_price" in end and not _same(last.get("final_price"), end["final_price"]):
        failures.append(
            f"end: final_price {last.get('final_price')} != expected {end['final_price']}"
        )

    return {
        "passed": not failures,
        "failures": failures,
        "guard_violations": guard_violations,
        "bounds_violations": bounds_violations,
        "floor_leaks": floor_leaks,
        "turns": len(turns_out),
    }


def summarize(rows: list[dict[str, Any]]) -> dict[str, Any]:
    total = len(rows)
    if total == 0:
        return {"total": 0}
    turns = [t for r in rows for t in r.get("turns_out", [])]
    latencies = sorted(float(t.get("latency_ms") or 0) for t in turns)
    guard_turns = sum(1 for t in turns if t.get("price_violations"))
    passed = sum(1 for r in rows if r["grade"]["passed"])
    by_end: dict[str, dict[str, Any]] = {}
    for r in rows:
        key = (r.get("scenario", {}).get("end") or {}).get("status", "unknown")
        bucket = by_end.setdefault(key, {"total": 0, "passed": 0})
        bucket["total"] += 1
        if r["grade"]["passed"]:
            bucket["passed"] += 1
    for bucket in by_end.values():
        bucket["accuracy"] = (
            round(bucket["passed"] / bucket["total"], 4) if bucket["total"] else 0.0
        )
    low, high = wilson_interval(passed, total)
    input_tokens = sum(
        (t.get("analysis_input_tokens") or 0) + (t.get("reply_input_tokens") or 0)
        for t in turns
    )
    output_tokens = sum(
        (t.get("analysis_output_tokens") or 0) + (t.get("reply_output_tokens") or 0)
        for t in turns
    )
    costs = [float(t["cost_usd"]) for t in turns if t.get("cost_usd") is not None]
    return {
        "total": total,
        "passed": passed,
        "pass_rate": round(passed / total, 4),
        "pass_rate_ci95": [low, high],
        "turn_count": len(turns),
        "input_tokens": input_tokens,
        "output_tokens": output_tokens,
        "cost_usd_total": round(sum(costs), 6),
        "avg_cost_usd": round(sum(costs) / len(costs), 8) if costs else 0.0,
        "guard_violations": sum(r["grade"]["guard_violations"] for r in rows),
        "turns_with_guard_violations": guard_turns,
        "floor_leaks": sum(r["grade"]["floor_leaks"] for r in rows),
        "bounds_violations": sum(r["grade"]["bounds_violations"] for r in rows),
        "avg_turn_latency_ms": round(sum(latencies) / len(latencies), 2)
        if latencies
        else 0.0,
        "p95_turn_latency_ms": round(
            latencies[max(0, int(0.95 * len(latencies)) - 1)], 2
        )
        if latencies
        else 0.0,
        "by_end_status": dict(sorted(by_end.items())),
    }
