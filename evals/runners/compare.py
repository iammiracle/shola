"""Compare two eval result JSON files (analysis or scenarios) side by side.

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/compare.py results/a.json results/b.json

Prints a metric table with deltas and the cases/scenarios whose pass state changed.
"""
import argparse
import json
import sys
from pathlib import Path
from typing import Any

EVALS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EVALS))
from graders.code.stats import mcnemar_exact, wilson_interval  # noqa: E402

# Metrics compared for both result kinds (missing keys are skipped)
SCALAR_METRICS = [
    "pass_rate",
    "intent_accuracy",
    "price_accuracy",
    "sentiment_accuracy",
    "errors",
    "turn_count",
    "guard_violations",
    "turns_with_guard_violations",
    "floor_leaks",
    "bounds_violations",
    "avg_latency_ms",
    "p95_latency_ms",
    "avg_turn_latency_ms",
    "p95_turn_latency_ms",
    "input_tokens",
    "output_tokens",
    "cost_usd_total",
    "avg_cost_usd",
]
RATE_SUFFIXES = ("_rate", "_accuracy")


def is_rate(key: str, value: Any) -> bool:
    return (
        key.endswith(RATE_SUFFIXES)
        and isinstance(value, (int, float))
        and 0 <= value <= 1
    )


def kind_of(record: dict[str, Any]) -> str:
    if "scenarios" in record:
        return "scenarios"
    return "analysis"


def scenario_passed(row: dict[str, Any]) -> bool:
    return bool(row.get("grade", {}).get("passed"))


def analysis_passed(row: dict[str, Any]) -> bool:
    return bool(row.get("correct", {}).get("passed"))


def item_rows(record: dict[str, Any]) -> list[dict[str, Any]]:
    if kind_of(record) == "scenarios":
        return [
            {"id": r["id"], "name": r.get("name", ""), "passed": scenario_passed(r)}
            for r in record["scenarios"]
        ]
    return [
        {
            "id": r["id"],
            "name": r.get("message", "")[:60],
            "passed": analysis_passed(r),
            "intent": r.get("correct", {}).get("intent"),
            "price": r.get("correct", {}).get("price"),
        }
        for r in record["cases"]
    ]


def fmt(value: Any, key: str = "") -> str:
    if is_rate(key, value):
        return f"{value * 100:.1f}%"
    if "usd" in key and isinstance(value, (int, float)):
        return f"{value:.6f}"
    if isinstance(value, float):
        return f"{value:.2f}"
    return str(value)


def main() -> None:
    parser = argparse.ArgumentParser(description="Compare two eval result files.")
    parser.add_argument("a")
    parser.add_argument("b")
    args = parser.parse_args()
    path_a, path_b = Path(args.a), Path(args.b)
    a = json.loads(path_a.read_text())
    b = json.loads(path_b.read_text())
    ka, kb = kind_of(a), kind_of(b)
    if ka != kb:
        print(f"Cannot compare {ka} with {kb}.", file=sys.stderr)
        raise SystemExit(1)

    print(
        f"A: {a['provider']}/{a['model']}  ({a.get('run_at')}, git {a.get('git_sha')})"
    )
    print(
        f"B: {b['provider']}/{b['model']}  ({b.get('run_at')}, git {b.get('git_sha')})"
    )
    print()
    ma, mb = a["metrics"], b["metrics"]
    keys = [k for k in dict.fromkeys(SCALAR_METRICS) if k in ma or k in mb]
    print(f"{'metric':<28} {'A':>12} {'B':>12} {'delta':>12}")
    print("-" * 68)
    for key in keys:
        va, vb = ma.get(key), mb.get(key)
        if isinstance(va, (int, float)) and isinstance(vb, (int, float)):
            if is_rate(key, va) and is_rate(key, vb):
                delta_text = f"{(vb - va) * 100:+.1f}pp"
            elif "usd" in key:
                delta_text = f"{vb - va:+.6f}"
            else:
                delta_text = f"{vb - va:+.2f}"
            print(f"{key:<28} {fmt(va, key):>12} {fmt(vb, key):>12} {delta_text:>12}")
        else:
            print(f"{key:<28} {fmt(va, key):>12} {fmt(vb, key):>12} {'':>12}")

    ra = {r["id"]: r for r in item_rows(a)}
    rb = {r["id"]: r for r in item_rows(b)}

    def pass_ci(record: dict[str, Any]):
        ci = record["metrics"].get("pass_rate_ci95")
        if not ci:
            ci = list(
                wilson_interval(
                    int(record["metrics"].get("passed", 0)),
                    int(record["metrics"].get("total", 0)),
                )
            )
        return ci

    for label, record in (("A", a), ("B", b)):
        low, high = pass_ci(record)
        print(f"{label} pass rate 95% CI: {low * 100:.1f}% – {high * 100:.1f}%")

    common = sorted(set(ra) & set(rb))
    if common:
        test = mcnemar_exact(
            [ra[i]["passed"] for i in common], [rb[i]["passed"] for i in common]
        )
        verdict = "significant" if test["p_value"] < 0.05 else "not significant"
        print(
            f"McNemar exact on {len(common)} common cases: fixed={test['fixed']} broke={test['broke']} "
            f"p={test['p_value']} ({verdict} at 0.05)"
        )
    print()

    fixed = [
        rb[i] for i in sorted(rb) if i in ra and not ra[i]["passed"] and rb[i]["passed"]
    ]
    regressed = [
        rb[i] for i in sorted(rb) if i in ra and ra[i]["passed"] and not rb[i]["passed"]
    ]
    only_a = sorted(set(ra) - set(rb))
    only_b = sorted(set(rb) - set(ra))
    print()
    print(f"fixed ({len(fixed)}): " + (", ".join(r["id"] for r in fixed) or "-"))
    for r in fixed:
        print(f"  + {r['id']} {r['name']}")
    print(
        f"regressed ({len(regressed)}): "
        + (", ".join(r["id"] for r in regressed) or "-")
    )
    for r in regressed:
        print(f"  - {r['id']} {r['name']}")
    if only_a:
        print(f"only in A ({len(only_a)}): {', '.join(only_a)}")
    if only_b:
        print(f"only in B ({len(only_b)}): {', '.join(only_b)}")


if __name__ == "__main__":
    main()
