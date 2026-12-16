"""LLM provider configuration: OpenRouter is the default and model switching is env-only."""
from negotiator import llm


def test_openrouter_is_the_default_provider_and_model(monkeypatch):
    monkeypatch.delenv("LLM_PROVIDER", raising=False)
    monkeypatch.delenv("LLM_MODEL", raising=False)
    monkeypatch.setenv("LLM_ANALYSIS_MODEL", "")
    monkeypatch.setenv("LLM_TEMPERATURE", "0.7")
    monkeypatch.setenv("LLM_MAX_TOKENS", "500")
    monkeypatch.setattr(llm, "_override", None)
    monkeypatch.setattr(llm, "_cached", None)
    monkeypatch.setattr(llm, "_cached_key", None)

    chosen = llm.get_llm()

    assert chosen.name == "openrouter"
    assert chosen.model == "openai/gpt-4.1-mini"
    assert chosen.analysis_model == "openai/gpt-4.1-mini"


def test_openrouter_model_switch_uses_env_and_shared_base_url(monkeypatch):
    monkeypatch.setenv("LLM_PROVIDER", "openrouter")
    monkeypatch.setenv("LLM_MODEL", "anthropic/claude-haiku-4.5")
    monkeypatch.delenv("LLM_ANALYSIS_MODEL", raising=False)
    monkeypatch.setenv("LLM_TEMPERATURE", "0.7")
    monkeypatch.setenv("LLM_MAX_TOKENS", "500")
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key")
    monkeypatch.delenv("OPENROUTER_BASE_URL", raising=False)
    monkeypatch.setattr(llm, "_override", None)
    monkeypatch.setattr(llm, "_cached", None)
    monkeypatch.setattr(llm, "_cached_key", None)

    chosen = llm.get_llm()
    built = chosen._build(chosen.model, 0.7, 500)

    assert chosen.model == chosen.analysis_model == "anthropic/claude-haiku-4.5"
    assert built.model_name == "anthropic/claude-haiku-4.5"
    assert built.openai_api_base == llm.OPENROUTER_BASE_URL
    assert built.default_headers == {"X-Title": "Bargain"}


def test_openrouter_base_url_can_be_overridden(monkeypatch):
    monkeypatch.setenv("OPENROUTER_API_KEY", "test-key")
    monkeypatch.setenv("OPENROUTER_BASE_URL", "https://proxy.example/api/v1")
    client = llm.LangChainNegotiatorLLM("openrouter", "openai/gpt-4.1-mini", "openai/gpt-4.1-mini", 0.7, 500)

    built = client._build(client.model, 0.7, 500)

    assert built.openai_api_base == "https://proxy.example/api/v1"
