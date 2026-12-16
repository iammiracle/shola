"""LLM providers for Bargain AI.

The provider is picked by env:
  LLM_PROVIDER         openrouter (default) | openai | anthropic | google | fake
  LLM_MODEL            reply model (default per provider, below). On OpenRouter this is any
                       model ID from openrouter.ai/models, e.g. anthropic/claude-haiku-4.5.
  LLM_ANALYSIS_MODEL   analysis model (default: LLM_MODEL)
  LLM_TEMPERATURE      reply temperature (default 0.7; analysis always uses 0)
  LLM_MAX_TOKENS       reply length cap (default 500)
  OPENROUTER_BASE_URL  optional OpenRouter API base override (default https://openrouter.ai/api/v1)
Keys: OPENROUTER_API_KEY, OPENAI_SECRET_KEY (or OPENAI_API_KEY), ANTHROPIC_API_KEY, GOOGLE_API_KEY.

`fake` is a deterministic offline provider (keyword/number analysis and templated replies) for local
development and tests. It never calls a network API.

Clients are created on first use, so the API starts without any key set.
"""
import logging
import os
import re
from dataclasses import dataclass
from typing import AsyncIterator, List, Literal, Optional, Protocol

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from pydantic import BaseModel, Field

from negotiator import prompt as prompts
from negotiator.price_guard import parse_number
from negotiator.state import Analysis

logger = logging.getLogger(__name__)

DEFAULT_MODELS = {
    "openrouter": "openai/gpt-4.1-mini",
    "openai": "gpt-4.1-mini",
    "anthropic": "claude-haiku-4-5",
    "google": "gemini-2.5-flash",
}
PROVIDERS = (*DEFAULT_MODELS, "fake")
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"


@dataclass
class ReplyRequest:
    system_prompt: str
    history: List[dict]          # [{"role": "user"|"assistant", "content": str}], oldest first
    offer_text: str              # the code-decided offer, formatted
    price_changed: bool
    product_title: str


class NegotiatorLLM(Protocol):
    name: str

    async def analyze(self, customer_message: str, last_ai_message: Optional[str]) -> Analysis: ...

    def stream_reply(self, request: ReplyRequest) -> AsyncIterator[str]: ...


class AnalysisOutput(BaseModel):
    """Structured output of the analysis node."""

    sentiment: Literal["positive", "neutral", "negative"] = Field(description="Tone of the user's message")
    intent: Literal["negotiate", "accept", "reject_offer", "reject_negotiation", "inquire", "clarify"] = Field(
        description="The user's primary goal"
    )
    priceRequested: Optional[float] = Field(
        default=None, description="Specific price the user mentioned wanting to pay, or null"
    )


# --- Keyword analysis (the fake provider, and the fallback when an LLM call fails) -------------

_NUMBER_RE = re.compile(r"\d+(?:[.,]\d+)*")
_END_RE = re.compile(r"\b(not interested|no,? thanks?|forget it|never ?mind|i'?ll pass|goodbye|bye|stop)\b")
_ACCEPT_RE = re.compile(r"\b(deal|accept(ed)?|agreed?|i'?ll take it|sounds good|ok(ay)?|yes|yeah|sure|let'?s do it|perfect)\b")
_REJECT_RE = re.compile(r"\b(no|nope|too (high|much|expensive)|that'?s a lot|can'?t afford)\b")
_POSITIVE_RE = re.compile(r"\b(great|thanks|thank you|love|perfect|nice|deal|yes)\b")
_NEGATIVE_RE = re.compile(r"\b(no|too|expensive|high|steep|bad|ridiculous)\b")


def keyword_analysis(message: str) -> Analysis:
    text = (message or "").lower()
    price = None
    for m in _NUMBER_RE.finditer(text):
        if text[m.end():m.end() + 1] == "%":
            continue
        value = parse_number(m.group())
        if value and value > 0:
            price = value
    sentiment = "positive" if _POSITIVE_RE.search(text) else "negative" if _NEGATIVE_RE.search(text) else "neutral"
    if _END_RE.search(text):
        intent = "reject_negotiation"
    elif _ACCEPT_RE.search(text):
        intent = "accept"
    elif price is not None:
        intent = "negotiate"
    elif _REJECT_RE.search(text):
        intent = "reject_offer"
    else:
        intent = "inquire"
    return Analysis(sentiment=sentiment, intent=intent, price_requested=price)


class FakeNegotiatorLLM:
    """Deterministic, offline. Streams a templated reply word by word."""

    name = "fake"

    async def analyze(self, customer_message: str, last_ai_message: Optional[str]) -> Analysis:
        return keyword_analysis(customer_message)

    async def stream_reply(self, request: ReplyRequest) -> AsyncIterator[str]:
        if request.price_changed:
            text = f"Thanks for your offer. I can meet you partway and come down to {request.offer_text}. How does that sound?"
        else:
            text = (
                f"I hear you. My offer is {request.offer_text} for the {request.product_title}, "
                "and it's worth every bit. What price did you have in mind?"
            )
        for word in re.findall(r"\S+\s*", text):
            yield word


# --- LangChain-backed providers ------------------------------------------------------------------

def _chunk_text(chunk) -> str:
    text = getattr(chunk, "text", None)
    if callable(text):  # older langchain-core
        text = text()
    if isinstance(text, str):
        return text
    content = getattr(chunk, "content", "")
    if isinstance(content, str):
        return content
    return "".join(part.get("text", "") for part in content if isinstance(part, dict))


class LangChainNegotiatorLLM:
    def __init__(self, provider: str, model: str, analysis_model: str, temperature: float, max_tokens: int):
        self.name = provider
        self.provider = provider
        self.model = model
        self.analysis_model = analysis_model
        self.temperature = temperature
        self.max_tokens = max_tokens
        self._reply_model = None
        self._analysis_model = None

    def _build(self, model: str, temperature: float, max_tokens: int):
        # Provider SDKs load lazily so only the selected provider is imported.
        if self.provider == "openrouter":
            from langchain_openai import ChatOpenAI

            return ChatOpenAI(
                model=model, temperature=temperature, max_tokens=max_tokens,
                api_key=os.getenv("OPENROUTER_API_KEY"),
                base_url=os.getenv("OPENROUTER_BASE_URL") or OPENROUTER_BASE_URL,
                default_headers={"X-Title": "Bargain"},
            )
        if self.provider == "openai":
            from langchain_openai import ChatOpenAI

            return ChatOpenAI(
                model=model, temperature=temperature, max_tokens=max_tokens,
                api_key=os.getenv("OPENAI_SECRET_KEY") or os.getenv("OPENAI_API_KEY"),
            )
        if self.provider == "anthropic":
            from langchain_anthropic import ChatAnthropic

            return ChatAnthropic(
                model=model, temperature=temperature, max_tokens=max_tokens, api_key=os.getenv("ANTHROPIC_API_KEY"),
            )
        if self.provider == "google":
            from langchain_google_genai import ChatGoogleGenerativeAI

            return ChatGoogleGenerativeAI(
                model=model, temperature=temperature, max_output_tokens=max_tokens,
                google_api_key=os.getenv("GOOGLE_API_KEY"),
            )
        raise ValueError(f"Unsupported LLM provider: {self.provider}")

    def _reply(self):
        if self._reply_model is None:
            self._reply_model = self._build(self.model, self.temperature, self.max_tokens)
        return self._reply_model

    def _analysis(self):
        if self._analysis_model is None:
            self._analysis_model = self._build(self.analysis_model, 0, 300).with_structured_output(AnalysisOutput)
        return self._analysis_model

    async def analyze(self, customer_message: str, last_ai_message: Optional[str]) -> Analysis:
        result = await self._analysis().ainvoke([HumanMessage(prompts.analysis_prompt(customer_message, last_ai_message))])
        data = result.model_dump() if isinstance(result, BaseModel) else dict(result or {})
        return Analysis.from_raw(data)

    async def stream_reply(self, request: ReplyRequest) -> AsyncIterator[str]:
        messages = [SystemMessage(request.system_prompt)]
        for message in request.history:
            cls = HumanMessage if message["role"] == "user" else AIMessage
            messages.append(cls(message["content"]))
        async for chunk in self._reply().astream(messages):
            text = _chunk_text(chunk)
            if text:
                yield text


_override: Optional[NegotiatorLLM] = None
_cached: Optional[NegotiatorLLM] = None
_cached_key = None


def set_llm(llm: Optional[NegotiatorLLM]) -> None:
    """Use this LLM instead of the env-configured one (tests). None restores the env config."""
    global _override
    _override = llm


def get_llm() -> NegotiatorLLM:
    global _cached, _cached_key
    if _override is not None:
        return _override
    provider = (os.getenv("LLM_PROVIDER") or "openrouter").strip().lower()
    if provider not in PROVIDERS:
        raise ValueError(f"LLM_PROVIDER must be one of {', '.join(PROVIDERS)} (got {provider!r})")
    model = os.getenv("LLM_MODEL") or DEFAULT_MODELS.get(provider, "")
    key = (
        provider, model, os.getenv("LLM_ANALYSIS_MODEL") or model,
        float(os.getenv("LLM_TEMPERATURE") or 0.7), int(os.getenv("LLM_MAX_TOKENS") or 500),
    )
    if _cached is None or key != _cached_key:
        _cached = FakeNegotiatorLLM() if provider == "fake" else LangChainNegotiatorLLM(*key)
        _cached_key = key
    return _cached


def provider_name() -> str:
    try:
        return get_llm().name
    except ValueError:
        return "invalid"
