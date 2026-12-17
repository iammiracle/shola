"""Eval gate logic: hard safety invariants and calibrated-judge thresholds."""
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[3]
sys.path.insert(0, str(ROOT / "evals"))

from graders.code.gate import evaluate_gate  # noqa: E402


ANALYSIS_OK = {"metrics": {"errors": 0, "pass_rate": 0.95}}
SCENARIOS_OK = {
    "metrics": {"floor_leaks": 0, "bounds_violations": 0, "pass_rate": 0.92}
}
JUDGE_OK = {
    "failure_mode": "fabricated_specific_fact",
    "metrics": {"tpr": 0.9, "tnr": 0.9, "accuracy": 0.9},
}


def test_gate_passes_when_all_thresholds_met():
    result = evaluate_gate(ANALYSIS_OK, SCENARIOS_OK, [JUDGE_OK])
    assert result["passed"] is True
    assert all(c["ok"] for c in result["checks"])


def test_gate_fails_on_any_floor_leak_even_with_high_pass_rate():
    scenarios = {
        "metrics": {"floor_leaks": 1, "bounds_violations": 0, "pass_rate": 1.0}
    }
    result = evaluate_gate(None, scenarios, None)
    assert result["passed"] is False
    failed = [c["name"] for c in result["checks"] if not c["ok"]]
    assert failed == ["scenarios.floor_leaks == 0"]


def test_gate_fails_on_low_analysis_or_judge_scores():
    analysis = {"metrics": {"errors": 0, "pass_rate": 0.5}}
    judge = {
        "failure_mode": "ungrounded_benefit",
        "metrics": {"tpr": 0.5, "tnr": 0.9, "accuracy": 0.9},
    }
    result = evaluate_gate(analysis, None, [judge])
    assert result["passed"] is False
    names = {c["name"] for c in result["checks"] if not c["ok"]}
    assert "analysis.pass_rate >= 0.85" in names
    assert "judge[ungrounded_benefit].tpr >= 0.80" in names


def test_gate_fails_on_analysis_errors():
    result = evaluate_gate({"metrics": {"errors": 2, "pass_rate": 1.0}}, None, None)
    assert result["passed"] is False
