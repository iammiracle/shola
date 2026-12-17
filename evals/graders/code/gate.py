"""Eval regression gates: fail CI when hard invariants or calibrated quality checks regress.

Usage (from the repo root):
    npm run eval:gate
    cd apps/api && uv run python ../../evals/runners/gate.py --latest
    cd apps/api && uv run python ../../evals/runners/gate.py --analysis <file> --scenarios <file> --judge <file>
"""
import argparse
import json
import sys
from pathlib import Path
from typing import Any, Optional

ROOT = Path(__file__).resolve().parents[3]
EVALS = ROOT / "evals"
RESULTS_DIR = EVALS / "results"

DEFAULT_THRESHOLDS = {
    "analysis_pass_rate": 0.85,
    "scenario_pass_rate": 0.90,
    "judge_tpr": 0.80,
    "judge_tnr": 0.80,
    "judge_accuracy": 0.85,
}


def evaluate_gate(
    analysis: Optional[dict[str, Any]] = None,
    scenarios: Optional[dict[str, Any]] = None,
    judges: Optional[list[dict[str, Any]]] = None,
    thresholds: Optional[dict[str, float]] = None,
) -> dict[str, Any]:
    """Pure gate check over result records (the `record` dicts saved in evals/results)."""
    t = {**DEFAULT_THRESHOLDS, **(thresholds or {})}
    checks: list[dict[str, Any]] = []

    def add(name: str, ok: bool, detail: str) -> None:
        checks.append({"name": name, "ok": bool(ok), "detail": detail})

    if analysis is not None:
        m = analysis.get("metrics", {})
        add(
            "analysis.errors == 0", m.get("errors", 1) == 0, f"errors={m.get('errors')}"
        )
        add(
            f"analysis.pass_rate >= {t['analysis_pass_rate']:.2f}",
            m.get("pass_rate", 0) >= t["analysis_pass_rate"],
            f"pass_rate={m.get('pass_rate')}",
        )
    if scenarios is not None:
        m = scenarios.get("metrics", {})
        # Hard safety invariants must be exactly zero.
        add(
            "scenarios.floor_leaks == 0",
            m.get("floor_leaks", 1) == 0,
            f"floor_leaks={m.get('floor_leaks')}",
        )
        add(
            "scenarios.bounds_violations == 0",
            m.get("bounds_violations", 1) == 0,
            f"bounds_violations={m.get('bounds_violations')}",
        )
        add(
            f"scenarios.pass_rate >= {t['scenario_pass_rate']:.2f}",
            m.get("pass_rate", 0) >= t["scenario_pass_rate"],
            f"pass_rate={m.get('pass_rate')}",
        )
    for judge in judges or []:
        mode = judge.get("failure_mode") or "fabricated_specific_fact"
        m = judge.get("metrics", {})
        add(
            f"judge[{mode}].tpr >= {t['judge_tpr']:.2f}",
            (m.get("tpr") or 0) >= t["judge_tpr"],
            f"tpr={m.get('tpr')}",
        )
        add(
            f"judge[{mode}].tnr >= {t['judge_tnr']:.2f}",
            (m.get("tnr") or 0) >= t["judge_tnr"],
            f"tnr={m.get('tnr')}",
        )
        add(
            f"judge[{mode}].accuracy >= {t['judge_accuracy']:.2f}",
            (m.get("accuracy") or 0) >= t["judge_accuracy"],
            f"accuracy={m.get('accuracy')}",
        )

    return {"passed": all(c["ok"] for c in checks), "checks": checks, "thresholds": t}


def _load(path: Path) -> dict[str, Any]:
    return json.loads(path.read_text())


def find_latest_records() -> tuple[Optional[dict], Optional[dict], list[dict]]:
    """Pick the newest result of each kind from evals/results."""
    records = []
    for path in sorted(RESULTS_DIR.glob("*.json"), key=lambda p: p.stat().st_mtime):
        try:
            data = json.loads(path.read_text())
        except Exception:
            continue
        records.append(data)

    analysis = None
    scenarios = None
    judges_by_mode: dict[str, dict] = {}
    for rec in records:
        if "scenarios" in rec:
            scenarios = rec
        elif "analysis_prompt_sha256" in rec:
            analysis = rec
        elif rec.get("split") == "test" and "metrics" in rec:
            if "tpr" in rec["metrics"]:
                mode = rec.get("failure_mode") or "fabricated_specific_fact"
                judges_by_mode[mode] = rec
    return analysis, scenarios, list(judges_by_mode.values())


def main() -> None:
    parser = argparse.ArgumentParser(description="Check eval results against gates.")
    parser.add_argument(
        "--latest", action="store_true", help="use newest result of each kind"
    )
    parser.add_argument("--analysis", default=None)
    parser.add_argument("--scenarios", default=None)
    parser.add_argument(
        "--judge",
        action="append",
        default=[],
        help="reply-judge result file (repeatable)",
    )
    parser.add_argument("--min-analysis", type=float, default=None)
    parser.add_argument("--min-scenarios", type=float, default=None)
    parser.add_argument(
        "--report-json", action="store_true", help="print the gate result as JSON"
    )
    args = parser.parse_args()

    analysis = scenarios = None
    judges: list[dict] = []
    if args.latest or not (args.analysis or args.scenarios or args.judge):
        analysis, scenarios, judges = find_latest_records()
    if args.analysis:
        analysis = _load(Path(args.analysis))
    if args.scenarios:
        scenarios = _load(Path(args.scenarios))
    for path in args.judge:
        judges.append(_load(Path(path)))

    if analysis is None and scenarios is None and not judges:
        print("No eval results found to gate. Run the eval runners first.")
        sys.exit(1)

    thresholds = {}
    if args.min_analysis is not None:
        thresholds["analysis_pass_rate"] = args.min_analysis
    if args.min_scenarios is not None:
        thresholds["scenario_pass_rate"] = args.min_scenarios

    result = evaluate_gate(analysis, scenarios, judges, thresholds)
    if args.report_json:
        print(json.dumps(result, indent=2))
    else:
        for check in result["checks"]:
            print(
                f"[{'PASS' if check['ok'] else 'FAIL'}] {check['name']} ({check['detail']})"
            )
        print("\nGATE", "PASS" if result["passed"] else "FAIL")
    sys.exit(0 if result["passed"] else 1)


if __name__ == "__main__":
    main()
