"""Estimated LLM cost from token counts.

Rates are USD per 1M tokens. OpenRouter model IDs can be added below, or override with
LLM_PRICE_INPUT_PER_M / LLM_PRICE_OUTPUT_PER_M env vars for a single model.
Returns None when the model's price is unknown (so missing cost is visible, not silently 0).
"""
import os
from typing import Optional, Tuple

# USD per 1M tokens (input, output)
PRICE_PER_MILLION: dict[str, Tuple[float, float]] = {
    "openai/gpt-4.1-mini": (0.40, 1.60),
}


def price_for(model: Optional[str]) -> Optional[Tuple[float, float]]:
    if not model:
        return None
    env_in = os.getenv("LLM_PRICE_INPUT_PER_M")
    env_out = os.getenv("LLM_PRICE_OUTPUT_PER_M")
    if env_in and env_out:
        try:
            return float(env_in), float(env_out)
        except ValueError:
            pass
    return PRICE_PER_MILLION.get(model)


def estimate_cost_usd(
    model: Optional[str], input_tokens: int, output_tokens: int
) -> Optional[float]:
    if input_tokens == 0 and output_tokens == 0:
        return 0.0
    rates = price_for(model)
    if rates is None:
        return None
    input_rate, output_rate = rates
    return round(
        (input_tokens * input_rate + output_tokens * output_rate) / 1_000_000, 8
    )
