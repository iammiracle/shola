"""Generate reply traces for the reply-quality judge.

Each case fixes the negotiation context (product, prices, round, analysis) and runs only the
reply step (`engine.response_node`) through OpenRouter, so we can inspect how Shola phrases
its replies without the analysis model adding noise.

Usage (from the repo root):
    cd apps/api && uv run python ../../evals/runners/run_reply_traces.py --runs 2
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

from negotiator import engine  # noqa: E402
from negotiator.llm import Usage, get_llm  # noqa: E402
from observability.cost import estimate_cost_usd  # noqa: E402
from negotiator.state import (
    NEGOTIATING,
    Analysis,
    NegotiationState,
    Product,
)  # noqa: E402

DEFAULT_DATASET = EVALS / "datasets" / "reply_cases.jsonl"
RESULTS_DIR = EVALS / "results"


def load_cases(path: Path) -> list[dict[str, Any]]:
    return [json.loads(line) for line in path.read_text().splitlines() if line.strip()]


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


async def main_async(args) -> None:
    if args.model:
        os.environ["LLM_MODEL"] = args.model
    if args.temperature is not None:
        os.environ["LLM_TEMPERATURE"] = str(args.temperature)
    llm = get_llm()
    cases = load_cases(Path(args.dataset))
    traces: list[dict[str, Any]] = []

    for run_index in range(1, args.runs + 1):
        for case in cases:
            p = case["product"]
            product = Product(
                id=case["id"],
                title=p["title"],
                list_price=float(p["list_price"]),
                minimum_price=float(p["minimum_price"]),
                currency=p.get("currency"),
                money_format=p.get("money_format"),
            )
            s = case["state"]
            state = NegotiationState(
                list_price=product.list_price,
                minimum_price=product.minimum_price,
                current_offer=float(s["current_offer"]),
                previous_offer=None
                if s.get("previous_offer") is None
                else float(s["previous_offer"]),
                last_customer_offer=None
                if s.get("last_customer_offer") is None
                else float(s["last_customer_offer"]),
                round=int(s.get("round", 0)),
                status=NEGOTIATING,
                analysis=Analysis.from_raw(case["analysis"]),
            )
            history = list(case.get("history") or []) + [
                {"role": "user", "content": case["message"]}
            ]
            started = time.perf_counter()
            error = None
            reply = ""
            violations: list[float] = []
            usage = Usage()
            try:
                reply, violations = await engine.response_node(
                    llm, state, product, history, usage=usage
                )
            except Exception as exc:
                error = f"{type(exc).__name__}: {exc}"
            latency_ms = round((time.perf_counter() - started) * 1000, 2)
            model_name = getattr(llm, "model", None)
            traces.append(
                {
                    "trace_id": f"{case['id']}-r{run_index}",
                    "input_tokens": usage.input_tokens,
                    "output_tokens": usage.output_tokens,
                    "cost_usd": estimate_cost_usd(
                        model_name, usage.input_tokens, usage.output_tokens
                    ),
                    "case_id": case["id"],
                    "run": run_index,
                    "product": p,
                    "state": s,
                    "analysis": case["analysis"],
                    "message": case["message"],
                    "history": history,
                    "reply": reply,
                    "price_violations": violations,
                    "latency_ms": latency_ms,
                    "error": error,
                }
            )
            status = "OK" if not error else f"ERR {error}"
            print(f"{case['id']}-r{run_index}: [{status}] {reply[:160]}")

    record = {
        "run_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "git_sha": git_sha(),
        "model": getattr(llm, "model", "unknown"),
        "temperature": float(os.getenv("LLM_TEMPERATURE") or 0.7),
        "dataset": str(Path(args.dataset).relative_to(ROOT)),
        "dataset_sha256": sha256_file(Path(args.dataset)),
        "prompt_sha256": sha256_file(
            ROOT / "apps" / "api" / "src" / "negotiator" / "prompt.py"
        )[:16],
        "traces": traces,
    }
    if not args.no_save:
        RESULTS_DIR.mkdir(parents=True, exist_ok=True)
        stamp = record["run_at"].replace(":", "-")
        model_slug = str(record["model"]).replace("/", "_")
        out = RESULTS_DIR / f"replies-{stamp}-{model_slug}.json"
        out.write_text(json.dumps(record, indent=2), encoding="utf-8")
        print(f"\nwrote {out.relative_to(ROOT)}")


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Generate reply traces for the reply-quality judge."
    )
    parser.add_argument("--dataset", default=str(DEFAULT_DATASET))
    parser.add_argument(
        "--runs", type=int, default=1, help="how many replies per case to generate"
    )
    parser.add_argument("--model", default=None, help="OpenRouter model override")
    parser.add_argument("--temperature", type=float, default=None)
    parser.add_argument("--no-save", action="store_true")
    args = parser.parse_args()
    asyncio.run(main_async(args))


if __name__ == "__main__":
    main()
