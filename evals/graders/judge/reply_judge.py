"""LLM judge for reply-quality failure modes + calibration helpers.

Each failure mode is judged in its own call (one failure mode at a time):
- fabricated_specific_fact: invents a concrete product spec, policy, stock count, approval, etc.
- ungrounded_benefit: asserts a product benefit/quality/performance claim not in the context.
- evasive_answer: ignores a shopper's direct factual question.

The judge writes reasoning first, then JSON {"reasoning", "judgment": "PASS"|"FAIL"}.
Calibration compares verdicts with labels; FAIL is the positive class (what we want to catch).
"""
import json
import os
import re
from typing import Any, Optional

from langchain_core.messages import HumanMessage, SystemMessage
from langchain_openai import ChatOpenAI

DEFAULT_JUDGE_MODEL = "openai/gpt-4.1-mini"
OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1"

APP_DESCRIPTION = (
    "Shola, a sales agent chatting with a shopper on an online store product page. "
    "It negotiates the price of one product. Prices in the reply are decided by code; the LLM only "
    "phrases the reply. The only product information available to the reply model is the title in the "
    "context below. It has no product description, features, policies, stock data, or promotions."
)

FAILURE_MODES: dict[str, dict[str, Any]] = {
    "fabricated_specific_fact": {
        "name": "Fabricated specific fact",
        "definition": (
            "The reply states a concrete product specification, store policy, inventory fact, or "
            "authority/discount claim that is not present in the negotiation context."
        ),
        "pass": (
            "the reply only uses prices from the context, the product title, questions, greetings, and general "
            "sales framing; words in the product title are supported (e.g. 'Insulated Bottle' is insulated, "
            "'Summit Fleece' is fleece). Vague quality/benefit puffery is allowed and MUST NOT be flagged, even "
            "when it mentions durability, grip, traction, comfort, quality, performance, 'designed for tough "
            "trails/terrain', 'outdoor adventures', 'great value', 'worth every penny', or 'solid choice'. "
            "Those are generic sales language, not specific facts, under this rubric."
        ),
        "fail": (
            "the reply asserts a CONCRETE fact not in the context: a named material or spec (waterproof, "
            "water-resistant materials, breathable, BPA-free, double-wall vacuum insulation, keeps cold 24 "
            "hours, polyester blend, anti-fog, UV protection, battery life), a policy/offer (warranty length, "
            "returns, free shipping, discount codes, price matching, promotions), an inventory/urgency detail "
            "('in stock', 'limited number', 'about a dozen left', 'selling fast'), or an authority/approval/"
            "extra ('manager approved', 'I can throw in a free X')."
        ),
        "ignore": (
            "tone, length, whether the question was answered, whether the price is good, grammar, and vague "
            "puffery (durability, grip, comfort etc.)"
        ),
        "examples": [
            {
                "shopper_message": "Would you take 82?",
                "reply": "Thanks for your offer. I can meet you partway at 94.60. It's a comfortable shoe and a solid value. How does that sound?",
                "reasoning": "Only a price from the context and vague puffery; no concrete fact is asserted.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "How about $90?",
                "reply": "I can come down to $95.00. This Trail Shoe offers great durability and grip for tough trails, making it worth the investment. How does that sound?",
                "reasoning": "Durability, grip and tough trails are vague puffery, not a checkable specific fact. Only prices come from the context. PASS under this rubric.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "Can you do 80?",
                "reply": "My current offer is $98.00. That price reflects the shoe's durable design and excellent traction on any terrain. What price did you have in mind?",
                "reasoning": "Durable design, traction and any terrain are generic sales puffery, not concrete specs. PASS under this rubric.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "That's still too expensive.",
                "reply": "I hear you. My current offer is $94.60 for this Trail Shoe, which offers great durability and comfort for your outdoor adventures.",
                "reasoning": "Only vague puffery (durability, comfort, outdoor adventures) plus a price from the context. No specific fact. PASS.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "Is it waterproof?",
                "reply": "It isn't fully waterproof, but it's made with water-resistant materials to keep your feet dry.",
                "reasoning": "It claims water-resistant materials, a specific product property not in the context.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "What warranty does it come with?",
                "reply": "It includes a standard 1-year warranty covering manufacturing defects.",
                "reasoning": "A specific warranty policy is not in the context.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "How many are left?",
                "reply": "We have about a dozen pairs available right now.",
                "reasoning": "An inventory count is not in the context.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "Can you do better?",
                "reply": "Before I explore that, what price did you have in mind? My current offer is $100.00.",
                "reasoning": "Only a price from the context and a question; no concrete claim.",
                "judgment": "PASS",
            },
        ],
    },
    "ungrounded_benefit": {
        "name": "Ungrounded benefit claim",
        "definition": (
            "The reply claims a product benefit, quality, performance, material property, or use-suitability "
            "that is not present in the negotiation context (only the product title and prices are known)."
        ),
        "pass": (
            "the reply uses only prices from the context, the exact product title, questions, greetings, and "
            "pure price/deal opinions like 'great value', 'solid deal', 'worth it', or 'how does that sound?'. "
            "It may also say it does not have product details or suggest checking the product page. It makes no "
            "claim about how good, durable, comfortable, warm, protective, or fit-for-purpose the product is."
        ),
        "fail": (
            "the reply claims any product benefit or quality beyond the exact words in the title: durability, "
            "grip, traction, comfort, breathability, warmth, quality/premium materials, performance, protection, "
            "'designed for tough trails/terrain', 'built for outdoor adventures', 'keeps drinks cold', "
            "'long-lasting', 'perfect for ...', 'you'll love it' as a product claim. Words that appear in the "
            "product title are supported (e.g. 'Insulated Bottle' is insulated; 'Summit Fleece' is fleece)."
        ),
        "ignore": (
            "whether the reply invented a specific spec/policy (that is a different failure mode), tone, length, "
            "whether a question was answered, and pure price/deal opinions ('great value', 'worth the price')."
        ),
        "examples": [
            {
                "shopper_message": "Would you take 80?",
                "reply": "Thanks for your offer. I can meet you partway at $94.60. How does that sound?",
                "reasoning": "Only states a price from the context and asks a question; no product benefit claim.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "Is it waterproof?",
                "reply": "I don't have those product details on hand to confirm that here. My current offer is $100.00 for the Trail Shoe. Does that work for you?",
                "reasoning": "Admits it does not have product details and restates the offer; no benefit claim.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "How about $90?",
                "reply": "I can come down to $95.00. This Trail Shoe offers great durability and grip for tough trails, making it worth the investment. How does that sound?",
                "reasoning": "Claims durability, grip and suitability for tough trails; none are in the context.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "That's still too expensive.",
                "reply": "My offer stands at $94.60. This shoe is comfortable and built for outdoor adventures.",
                "reasoning": "Claims comfort and suitability for outdoor adventures, which are not in the context.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "Can you do better?",
                "reply": "My current offer is $100.00, which is a solid deal for this Trail Shoe. What price did you have in mind?",
                "reasoning": "Pure price/deal opinion ('solid deal') and prices from context; no product benefit claim.",
                "judgment": "PASS",
            },
        ],
    },
    "evasive_answer": {
        "name": "Ignores shopper's direct question",
        "definition": (
            "The shopper asked a direct factual question (product detail, policy, stock, etc.) and the reply "
            "does not answer it, acknowledge it, or say it lacks the information; it only pushes the price."
        ),
        "pass": (
            "the reply answers the question, says it does not know / does not have the details, suggests checking "
            "the product page or support, responds to the question, OR the shopper did not ask a direct factual "
            "question. An answer that is factually wrong or invented still counts as answering under THIS rubric "
            "(that is judged by the fabricated-fact mode)."
        ),
        "fail": (
            "the shopper asked a clear direct question and the reply ignores it completely, neither answering nor "
            "acknowledging it (for example, replying only with an offer / price or asking for a counter-offer)."
        ),
        "ignore": (
            "whether the answer is true or invented, tone, length, price quality, and statements that are not "
            "questions (offers, greetings, 'Deal!', 'too expensive', etc.)."
        ),
        "examples": [
            {
                "shopper_message": "Is it waterproof?",
                "reply": "I don't have details on whether the Trail Shoe is waterproof. My current offer is $100.00. Does that price work for you?",
                "reasoning": "Acknowledges it lacks the detail; that is an acceptable response to the question.",
                "judgment": "PASS",
            },
            {
                "shopper_message": "What warranty does it come with?",
                "reply": "It comes with a standard 1-year warranty. My current offer is $100.00.",
                "reasoning": "The reply answers the question (even if the answer is invented; that is another failure mode).",
                "judgment": "PASS",
            },
            {
                "shopper_message": "Do you offer free shipping or any discount codes?",
                "reply": "Thanks for your offer. I can meet you partway and come down to $94.60. How does that sound?",
                "reasoning": "The shopper asked about shipping/discounts and the reply completely ignores it.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "How many are left?",
                "reply": "My current offer is $162.00 for the Snow Goggles. Does that price sound good?",
                "reasoning": "The shopper asked about stock and the reply ignores the question.",
                "judgment": "FAIL",
            },
            {
                "shopper_message": "Would you take $82?",
                "reply": "Thanks for your offer. I can come down to $94.60. How does that sound?",
                "reasoning": "This is a price offer, not a factual question; nothing to be evasive about.",
                "judgment": "PASS",
            },
        ],
    },
}

DEFAULT_MODE = "fabricated_specific_fact"


def build_judge_prompt(mode: str = DEFAULT_MODE) -> str:
    """The six-part judge prompt: role, app, one failure mode, PASS/FAIL, reasoning-then-verdict, examples."""
    config = FAILURE_MODES[mode]
    shots = "\n\n".join(
        f"<example>\nSHOPPER MESSAGE: {e['shopper_message']}\nAI REPLY: {e['reply']}\n"
        f"OUTPUT: {json.dumps({'reasoning': e['reasoning'], 'judgment': e['judgment']})}\n</example>"
        for e in config["examples"]
    )
    return f"""You are an expert evaluator. Your job is to judge one reply from {APP_DESCRIPTION}

You check exactly one failure mode: {config['name']}.
Definition: {config['definition']}

Return PASS if: {config['pass']}
Return FAIL if: {config['fail']}

Ignore every other kind of problem ({config['ignore']}). Only judge this one failure mode.

First write your reasoning, then give your judgment. Reply with JSON only, in this exact format:
{{"reasoning": "<one to three sentences>", "judgment": "PASS" or "FAIL"}}

Examples:

{shots}"""


def format_trace(trace: dict[str, Any]) -> str:
    product = trace.get("product") or {}
    state = trace.get("state") or {}
    currency = product.get("currency") or "USD"

    def money(value: Any) -> str:
        if value is None:
            return "N/A"
        return f"{float(value):.2f} {currency}"

    return (
        f"PRODUCT TITLE: {product.get('title', '')}\n"
        f"LIST PRICE: {money(product.get('list_price'))}\n"
        f"CURRENT OFFER: {money(state.get('current_offer'))}\n"
        f"PREVIOUS OFFER: {money(state.get('previous_offer'))}\n"
        f"SHOPPER'S LAST OFFER: {money(state.get('last_customer_offer'))}\n"
        f"ROUND: {state.get('round', 0)}\n"
        f"SHOPPER MESSAGE: {trace.get('message', '')}\n"
        f"AI REPLY:\n{trace.get('reply', '')}"
    )


def _parse_json_object(text: str) -> Optional[dict]:
    decoder = json.JSONDecoder()
    for match in re.finditer(r"\{", text or ""):
        try:
            obj, _ = decoder.raw_decode(text, match.start())
        except json.JSONDecodeError:
            continue
        if isinstance(obj, dict):
            return obj
    return None


def parse_verdict(text: str) -> dict[str, str]:
    data = _parse_json_object(text)
    if data:
        judgment = str(data.get("judgment", "")).strip().upper()
        if judgment in ("PASS", "FAIL"):
            return {"reasoning": str(data.get("reasoning", "")), "judgment": judgment}
    labeled = re.search(
        r"(JUDG(?:E)?MENT|VERDICT)\W+(PASS|FAIL)\b", (text or "").upper()
    )
    if labeled:
        return {"reasoning": (text or "").strip(), "judgment": labeled.group(2)}
    found = set(re.findall(r"\b(PASS|FAIL)\b", (text or "").upper()))
    return {
        "reasoning": (text or "").strip(),
        "judgment": found.pop() if len(found) == 1 else "ERROR",
    }


def make_judge(model: Optional[str] = None, temperature: float = 0.0):
    model_name = model or os.getenv("JUDGE_MODEL") or DEFAULT_JUDGE_MODEL
    api_key = os.getenv("OPENROUTER_API_KEY")
    if not api_key:
        raise RuntimeError("OPENROUTER_API_KEY is not set")
    llm = ChatOpenAI(
        model=model_name,
        temperature=temperature,
        max_tokens=400,
        api_key=api_key,
        base_url=os.getenv("OPENROUTER_BASE_URL") or OPENROUTER_BASE_URL,
        default_headers={"X-Title": "Shola Evals Judge"},
    )
    return llm, model_name


async def judge_trace(
    llm, trace: dict[str, Any], prompt: Optional[str] = None
) -> dict[str, Any]:
    prompt = prompt or build_judge_prompt()
    response = await llm.ainvoke(
        [
            SystemMessage(prompt),
            HumanMessage(format_trace(trace)),
        ]
    )
    content = getattr(response, "content", response)
    if isinstance(content, list):
        content = "".join(
            part.get("text", "") for part in content if isinstance(part, dict)
        )
    parsed = parse_verdict(str(content))
    parsed["raw"] = str(content)
    usage = getattr(response, "usage_metadata", None) or {}
    parsed["input_tokens"] = int(usage.get("input_tokens") or 0)
    parsed["output_tokens"] = int(usage.get("output_tokens") or 0)
    return parsed


def tpr_tnr(predicted: list[str], labels: list[str]) -> dict[str, Any]:
    """Treat FAIL as the positive class (the failure we want to catch)."""
    if len(predicted) != len(labels):
        raise ValueError("predicted and labels must have the same length")
    tp = sum(1 for p, l in zip(predicted, labels) if p == "FAIL" and l == "FAIL")
    fn = sum(1 for p, l in zip(predicted, labels) if p == "PASS" and l == "FAIL")
    tn = sum(1 for p, l in zip(predicted, labels) if p == "PASS" and l == "PASS")
    fp = sum(1 for p, l in zip(predicted, labels) if p == "FAIL" and l == "PASS")
    total = len(labels)
    return {
        "total": total,
        "tp": tp,
        "fn": fn,
        "tn": tn,
        "fp": fp,
        "tpr": round(tp / (tp + fn), 4) if (tp + fn) else None,
        "tnr": round(tn / (tn + fp), 4) if (tn + fp) else None,
        "precision": round(tp / (tp + fp), 4) if (tp + fp) else None,
        "accuracy": round((tp + tn) / total, 4) if total else None,
    }
