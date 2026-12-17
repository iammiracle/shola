"""LLM client for Bargain AI: OpenRouter through LangChain chat models.

Env:
  LLM_MODEL            reply model (default openai/gpt-4.1-mini). Any model ID from
                       openrouter.ai/models, e.g. anthropic/claude-haiku-4.5.
  LLM_ANALYSIS_MODEL   analysis model (default: LLM_MODEL)
  LLM_TEMPERATURE      reply temperature (default 0.7; analysis always uses 0)
  LLM_MAX_TOKENS       reply length cap (default 500)
  OPENROUTER_API_KEY   required to call the model
  OPENROUTER_BASE_URL  optional OpenRouter API base override (default https://openrouter.ai/api/v1)

Clients are created on first use, so the API starts without any key set.
"""
import logging
import os
from dataclasses import dataclass
from typing import AsyncIterator, List, Literal, Optional, Protocol

from langchain_core.messages import AIMessage, HumanMessage, SystemMessage
from pydantic import BaseModel, Field

from negotiator import prompt as prompts
from negotiator.state import Analysis

logger = logging.getLogger(__name__)

DEFAULT_MODEL = "openai/gpt-4.1-mini"
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"


@dataclass
class Usage:
    input_tokens: int = 0
    output_tokens: int = 0


@dataclass
class ReplyRequest:
    system_prompt: str
    history: List[dict]  # [{"role": "user"|"assistant", "content": str}], oldest first
    offer_text: str  # the code-decided offer, formatted
    price_changed: bool
    product_title: str
    usage: Optional[Usage] = None


class NegotiatorLLM(Protocol):
    name: str

    async def analyze(
        self,
        customer_message: str,
        last_ai_message: Optional[str],
        usage: Optional[Usage] = None,
    ) -> Analysis:
        ...

    def stream_reply(self, request: ReplyRequest) -> AsyncIterator[str]:
        ...


class AnalysisOutput(BaseModel):
    """Structured output of the analysis node."""

    sentiment: Literal["positive", "neutral", "negative"] = Field(
        description="Tone of the user's message"
    )
    intent: Literal[
        "negotiate",
        "accept",
        "reject_offer",
        "reject_negotiation",
        "inquire",
        "clarify",
    ] = Field(description="The user's primary goal")
    priceRequested: Optional[float] = Field(
        default=None,
        description="Specific price the user mentioned wanting to pay, or null",
    )


# --- OpenRouter-backed client -------------------------------------------------------------------


def _chunk_text(chunk) -> str:
    content = getattr(chunk, "content", "")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "".join(
            part.get("text", "") for part in content if isinstance(part, dict)
        )
    return ""


def _record_usage(usage: Optional[Usage], message) -> None:
    if usage is None or message is None:
        return
    data = getattr(message, "usage_metadata", None) or {}
    usage.input_tokens += int(data.get("input_tokens") or 0)
    usage.output_tokens += int(data.get("output_tokens") or 0)


class OpenRouterNegotiatorLLM:
    name = "openrouter"

    def __init__(
        self, model: str, analysis_model: str, temperature: float, max_tokens: int
    ):
        self.model = model
        self.analysis_model = analysis_model
        self.temperature = temperature
        self.max_tokens = max_tokens
        self._reply_model = None
        self._analysis_model = None

    def _build(self, model: str, temperature: float, max_tokens: int):
        from langchain_openai import ChatOpenAI

        api_key = os.getenv("OPENROUTER_API_KEY")
        if not api_key:
            raise RuntimeError("OPENROUTER_API_KEY is not set")
        return ChatOpenAI(
            model=model,
            temperature=temperature,
            max_tokens=max_tokens,
            api_key=api_key,
            stream_usage=True,
            base_url=os.getenv("OPENROUTER_BASE_URL") or OPENROUTER_BASE_URL,
            default_headers={"X-Title": "Shola"},
        )

    def _reply(self):
        if self._reply_model is None:
            self._reply_model = self._build(
                self.model, self.temperature, self.max_tokens
            )
        return self._reply_model

    def _analysis(self):
        if self._analysis_model is None:
            self._analysis_model = self._build(
                self.analysis_model, 0, 300
            ).with_structured_output(AnalysisOutput, include_raw=True)
        return self._analysis_model

    async def analyze(
        self,
        customer_message: str,
        last_ai_message: Optional[str],
        usage: Optional[Usage] = None,
    ) -> Analysis:
        result = await self._analysis().ainvoke(
            [HumanMessage(prompts.analysis_prompt(customer_message, last_ai_message))]
        )
        if isinstance(result, dict):
            raw = result.get("raw")
            _record_usage(usage, raw)
            parsed = result.get("parsed")
            if parsed is None:
                raise RuntimeError(
                    f"Analysis output failed to parse: {result.get('parsing_error')}"
                )
            data = (
                parsed.model_dump() if isinstance(parsed, BaseModel) else dict(parsed)
            )
        else:
            data = (
                result.model_dump()
                if isinstance(result, BaseModel)
                else dict(result or {})
            )
        return Analysis.from_raw(data)

    async def stream_reply(self, request: ReplyRequest) -> AsyncIterator[str]:
        messages = [SystemMessage(request.system_prompt)]
        for message in request.history:
            cls = HumanMessage if message["role"] == "user" else AIMessage
            messages.append(cls(message["content"]))
        async for chunk in self._reply().astream(messages):
            _record_usage(request.usage, chunk)
            text = _chunk_text(chunk)
            if text:
                yield text


_override: Optional[NegotiatorLLM] = None
_cached: Optional[NegotiatorLLM] = None
_cached_key = None


def set_llm(llm: Optional[NegotiatorLLM]) -> None:
    """Use this LLM instead of the OpenRouter-configured one (tests). None restores the default."""
    global _override
    _override = llm


def get_llm() -> NegotiatorLLM:
    global _cached, _cached_key
    if _override is not None:
        return _override
    model = os.getenv("LLM_MODEL") or DEFAULT_MODEL
    key = (
        model,
        os.getenv("LLM_ANALYSIS_MODEL") or model,
        float(os.getenv("LLM_TEMPERATURE") or 0.7),
        int(os.getenv("LLM_MAX_TOKENS") or 500),
    )
    if _cached is None or key != _cached_key:
        _cached = OpenRouterNegotiatorLLM(*key)
        _cached_key = key
    return _cached


def provider_name() -> str:
    try:
        return get_llm().name
    except Exception:
        return "openrouter"
