"""Bargain AI, the AI sales agent: analysis (LLM) -> strategy (code) -> response (LLM, price-guarded).

- state.py        negotiation state and statuses
- strategy.py     deterministic pricing
- prompt.py       Bargain AI persona, prompts, fixed messages, price formatting
- price_guard.py  repairs replies that state a price the strategy did not decide
- llm.py          OpenRouter / OpenAI / Anthropic / Google (or the offline fake) chosen by LLM_PROVIDER
- engine.py       one negotiation turn, plus confirm / reject / cancel

Used by session.negotiation (REST and Socket.IO), which persists the state on the Bargain session.
"""
