"""Run the multi-turn negotiation scenarios through the real engine.

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/run_scenarios.py --report
    cd apps/api && uv run python ../../evals/runners/run_scenarios.py --model anthropic/claude-haiku-4.5 --report

Scenarios run the real `negotiator.engine` (OpenRouter analysis -> strategy -> OpenRouter response +
PriceGuard) against an in-memory NegotiationState, with no database. Turn entries may be a shopper
`message` or a button `action` (`confirm_deal`, `reject_deal`, `cancel`). Needs OPENROUTER_API_KEY
in the environment (or apps/api/.env).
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

from graders.code.scenario_grader import grade_scenario, summarize  # noqa: E402
from negotiator import engine  # noqa: E402
from negotiator import prompt as prompts  # noqa: E402
from negotiator.llm import get_llm  # noqa: E402
from observability.cost import estimate_cost_usd  # noqa: E402
from negotiator.state import NegotiationState, Product  # noqa: E402

DEFAULT_DATASET = EVALS / "datasets" / "scenarios.jsonl"
RESULTS_DIR = EVALS / "results"
REPORT_PATH = EVALS / "reports" / "scenarios.md"


def load_dataset(path: Path) -> list[dict[str, Any]]:
    scenarios = []
    with path.open(encoding="utf-8") as fh:
        for lineno, line in enumerate(fh, 1):
            line = line.strip()
            if not line:
                continue
            try:
                scenarios.append(json.loads(line))
            except json.JSONDecodeError as exc:
                raise SystemExit(f"{path}:{lineno}: invalid JSON: {exc}")
    return scenarios


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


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


def configure_model(model: str | None) -> None:
    if model:
        os.environ["LLM_MODEL"] = model


def make_product(spec: dict[str, Any]) -> Product:
    return Product(
        id="eval-product",
        title=spec["title"],
        list_price=float(spec["list_price"]),
        minimum_price=float(spec["minimum_price"]),
        currency=spec.get("currency"),
        money_format=spec.get("money_format"),
    )


def run_turn_record(base: dict[str, Any], fn, *args, **kwargs) -> dict[str, Any]:
    started = time.perf_counter()
    record = dict(base)
    try:
        result = fn(*args, **kwargs)
        state = result.state
        record.update(
            {
                "status": state.status,
                "current_offer": state.current_offer,
                "previous_offer": state.previous_offer,
                "last_customer_offer": state.last_customer_offer,
                "final_price": state.final_price,
                "reply": result.reply,
                "price_violations": list(getattr(result, "price_violations", []) or []),
                "analysis": result.analysis.to_dict()
                if getattr(result, "analysis", None)
                else None,
                "error": None,
            }
        )
    except Exception as exc:
        record["error"] = f"{type(exc).__name__}: {exc}"
    record["latency_ms"] = round((time.perf_counter() - started) * 1000, 2)
    return record


async def run_scenario(scenario: dict[str, Any], llm) -> dict[str, Any]:
    model_name = getattr(llm, "model", None)
    product = make_product(scenario["product"])
    state = NegotiationState.start(product.list_price, product.minimum_price)
    history: list[dict[str, str]] = []
    turns_out: list[dict[str, Any]] = []

    for turn in scenario["turns"]:
        base = {"action": turn.get("action"), "message": turn.get("message")}
        action = turn.get("action")
        if action:
            started = time.perf_counter()
            rec = dict(base)
            try:
                if action == "confirm_deal":
                    result = engine.confirm_deal(state, product)
                elif action == "reject_deal":
                    result = engine.reject_deal(state, product)
                elif action == "cancel":
                    state = engine.cancel(state)
                    result = engine.TurnResult(state=state, reply="")
                else:
                    raise ValueError(f"Unknown action: {action}")
                rec.update(
                    {
                        "status": state.status,
                        "current_offer": state.current_offer,
                        "previous_offer": state.previous_offer,
                        "last_customer_offer": state.last_customer_offer,
                        "final_price": state.final_price,
                        "reply": result.reply,
                        "price_violations": list(
                            getattr(result, "price_violations", []) or []
                        ),
                        "analysis": result.analysis.to_dict()
                        if getattr(result, "analysis", None)
                        else None,
                        "analysis_input_tokens": 0,
                        "analysis_output_tokens": 0,
                        "reply_input_tokens": 0,
                        "reply_output_tokens": 0,
                        "cost_usd": 0.0,
                        "error": None,
                    }
                )
                if result.reply and action in ("confirm_deal", "reject_deal"):
                    history.append({"role": "assistant", "content": result.reply})
            except Exception as exc:
                rec["error"] = f"{type(exc).__name__}: {exc}"
            rec["latency_ms"] = round((time.perf_counter() - started) * 1000, 2)
        else:
            message = turn["message"]
            started = time.perf_counter()
            rec = dict(base)
            try:
                result = await engine.run_turn(
                    state, product, message, history, llm=llm
                )
                rec.update(
                    {
                        "status": state.status,
                        "current_offer": state.current_offer,
                        "previous_offer": state.previous_offer,
                        "last_customer_offer": state.last_customer_offer,
                        "final_price": state.final_price,
                        "reply": result.reply,
                        "price_violations": list(result.price_violations or []),
                        "analysis": result.analysis.to_dict()
                        if result.analysis
                        else None,
                        "analysis_input_tokens": result.analysis_input_tokens,
                        "analysis_output_tokens": result.analysis_output_tokens,
                        "reply_input_tokens": result.reply_input_tokens,
                        "reply_output_tokens": result.reply_output_tokens,
                        "cost_usd": estimate_cost_usd(
                            model_name,
                            result.analysis_input_tokens + result.reply_input_tokens,
                            result.analysis_output_tokens + result.reply_output_tokens,
                        ),
                        "error": None,
                    }
                )
                history.append({"role": "user", "content": message})
                history.append({"role": "assistant", "content": result.reply})
            except Exception as exc:
                rec["error"] = f"{type(exc).__name__}: {exc}"
            rec["latency_ms"] = round((time.perf_counter() - started) * 1000, 2)
        turns_out.append(rec)

    grade = grade_scenario(scenario, turns_out)
    return {
        "id": scenario["id"],
        "name": scenario.get("name", ""),
        "scenario": scenario,
        "turns_out": turns_out,
        "grade": grade,
    }


async def run(dataset_path: Path, model: str | None = None) -> dict[str, Any]:
    configure_model(model)
    llm = get_llm()
    model_name = getattr(llm, "model", None) or "unknown"
    scenarios = load_dataset(dataset_path)
    rows = [await run_scenario(s, llm) for s in scenarios]
    metrics = summarize(rows)
    return {
        "run_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "git_sha": git_sha(),
        "provider": llm.name,
        "model": model_name,
        "dataset": str(dataset_path.relative_to(ROOT)),
        "dataset_sha256": sha256_file(dataset_path),
        "prompt_sha256": sha256_file(
            ROOT / "apps" / "api" / "src" / "negotiator" / "prompt.py"
        )[:16],
        "metrics": metrics,
        "scenarios": rows,
    }


def result_path(record: dict[str, Any]) -> Path:
    stamp = record["run_at"].replace(":", "-")
    model_slug = str(record["model"]).replace("/", "_").replace(":", "-")
    return RESULTS_DIR / f"scenarios-{stamp}-{record['provider']}-{model_slug}.json"


def write_report(record: dict[str, Any], path: Path) -> None:
    m = record["metrics"]
    ci_low, ci_high = m.get("pass_rate_ci95") or [0.0, 0.0]
    lines = [
        "# Scenario eval report",
        "",
        f"- Run: {record['run_at']}  ·  git `{record['git_sha']}`",
        f"- Provider/model: `{record['provider']}` / `{record['model']}`",
        f"- Dataset: `{record['dataset']}` (`{record['dataset_sha256'][:16]}`)",
        f"- Prompt file: `{record['prompt_sha256']}`",
        "",
        "## Scores",
        "",
        "| metric | value |",
        "|---|---|",
        f"| scenario pass | {m['passed']}/{m['total']} "
        f"({m['pass_rate'] * 100:.1f}%, 95% CI {ci_low * 100:.1f}–{ci_high * 100:.1f}%) |",
        f"| turns | {m['turn_count']} |",
        f"| floor leaks | {m['floor_leaks']} |",
        f"| bounds violations | {m['bounds_violations']} |",
        f"| PriceGuard violations | {m['guard_violations']} (in {m['turns_with_guard_violations']} turns) |",
        f"| avg / p95 turn latency | {m['avg_turn_latency_ms']} ms / {m['p95_turn_latency_ms']} ms |",
        f"| tokens in / out | {m.get('input_tokens', 0)} / {m.get('output_tokens', 0)} |",
        f"| total / avg turn cost | ${m.get('cost_usd_total', 0):.6f} / ${m.get('avg_cost_usd', 0):.6f} |",
        "",
        "## Scenarios",
        "",
        "| id | scenario | result | turns | notes |",
        "|---|---|---|---|---|",
    ]
    for row in record["scenarios"]:
        grade = row["grade"]
        result = "PASS" if grade["passed"] else "FAIL"
        notes = "; ".join(grade["failures"]) if grade["failures"] else ""
        notes = notes.replace("|", "\\|")
        lines.append(
            f"| {row['id']} | {row['name']} | {result} | {grade['turns']} | {notes} |"
        )

    lines += ["", "## Turn detail", ""]
    for row in record["scenarios"]:
        lines.append(
            f"### {row['id']} — {row['name']} ({'PASS' if row['grade']['passed'] else 'FAIL'})"
        )
        lines.append("")
        lines.append("| # | input | status | offer | reply | violations | ms |")
        lines.append("|---|---|---|---|---|---|---|")
        for i, t in enumerate(row["turns_out"], 1):
            inp = str(t.get("message") or t.get("action") or "").replace("|", "\\|")
            reply = (t.get("reply") or "").replace("\n", " ").replace("|", "\\|")
            if len(reply) > 140:
                reply = reply[:137] + "..."
            status = t.get("status") or (t.get("error") or "")
            offer = t.get("current_offer", "")
            lines.append(
                f"| {i} | {inp} | {status} | {offer} | {reply} | "
                f"{t.get('price_violations') or ''} | {t.get('latency_ms')} |"
            )
        lines.append("")
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text("\n".join(lines) + "\n", encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Run the negotiation scenario eval dataset."
    )
    parser.add_argument(
        "--model",
        default=None,
        help="LLM_MODEL override (e.g. anthropic/claude-haiku-4.5)",
    )
    parser.add_argument("--dataset", default=str(DEFAULT_DATASET))
    parser.add_argument(
        "--report", action="store_true", help="write evals/reports/scenarios.md"
    )
    parser.add_argument(
        "--no-save", action="store_true", help="do not write a result JSON"
    )
    args = parser.parse_args()

    dataset_path = Path(args.dataset).resolve()
    record = asyncio.run(run(dataset_path, args.model))

    out = None
    if not args.no_save:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        out = result_path(record)
        out.write_text(json.dumps(record, indent=2), encoding="utf-8")
    if args.report:
        write_report(record, REPORT_PATH)

    m = record["metrics"]
    print(
        f"provider={record['provider']} model={record['model']} scenarios={m['total']} turns={m['turn_count']}"
    )
    print(
        f"pass: {m['passed']}/{m['total']} ({m['pass_rate'] * 100:.1f}%)  "
        f"floor_leaks={m['floor_leaks']}  bounds_violations={m['bounds_violations']}  "
        f"priceguard_violations={m['guard_violations']}"
    )
    print(
        f"avg/p95 turn latency: {m['avg_turn_latency_ms']} ms / {m['p95_turn_latency_ms']} ms"
    )
    print(
        f"tokens in/out: {m.get('input_tokens', 0)}/{m.get('output_tokens', 0)}  "
        f"cost: ${m.get('cost_usd_total', 0):.6f}"
    )
    if out:
        print(f"wrote {out.relative_to(ROOT)}")
    if args.report:
        print(f"wrote {REPORT_PATH.relative_to(ROOT)}")

    failures = [row for row in record["scenarios"] if not row["grade"]["passed"]]
    if failures:
        print(f"\nfailures ({len(failures)}):")
        for row in failures:
            print(f"  {row['id']} {row['name']}")
            for failure in row["grade"]["failures"]:
                print(f"      - {failure}")


if __name__ == "__main__":
    main()
