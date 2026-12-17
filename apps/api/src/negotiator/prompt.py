"""Prompts and fixed messages for Shola, the store's AI sales agent.

- The agent is "Shola", working for the merchant's store.
- Prices are formatted in the store's currency and money format.
- The floor price is never given to the LLM: the model only learns whether the current offer is the
  final one.
"""
import os
import re
from typing import Optional

from negotiator.state import Product

PROMPT_VERSION = "2026-12-16.2"  # bump when analysis/reply prompts change


def default_currency() -> str:
    """Currency for stores without one on record (DEFAULT_CURRENCY, default USD)."""
    return os.getenv("DEFAULT_CURRENCY") or "USD"


_TAG_RE = re.compile(r"<[^>]+>")
_PLACEHOLDER_RE = re.compile(r"\{\{\s*(\w+)\s*\}\}")


def format_number(amount: float) -> str:
    """1234.5 -> "1,234.50", 95.0 -> "95"."""
    amount = round(float(amount), 2)
    return f"{amount:,.0f}" if amount == int(amount) else f"{amount:,.2f}"


def _amount_variants(amount: float) -> dict:
    whole = amount == int(amount)
    dot = f"{amount:,.2f}"  # 1,234.50
    comma = dot.replace(",", " ").replace(".", ",").replace(" ", ".")  # 1.234,50
    if whole:
        no_dec, no_dec_comma = f"{amount:,.0f}", f"{amount:,.0f}".replace(",", ".")
    else:
        # A *_no_decimals format would hide the cents of a code-decided price, so keep them.
        no_dec, no_dec_comma = dot, comma
    return {
        "amount": dot,
        "amount_no_decimals": no_dec,
        "amount_with_comma_separator": comma,
        "amount_no_decimals_with_comma_separator": no_dec_comma,
        "amount_with_apostrophe_separator": dot.replace(",", "'"),
        "amount_with_space_separator": dot.replace(",", " "),
        "amount_no_decimals_with_space_separator": no_dec.replace(",", " "),
    }


def format_price(
    amount: float, currency: Optional[str] = None, money_format: Optional[str] = None
) -> str:
    """Format a price the way the store shows it (the store's `money_format`), else "95.50 USD"."""
    amount = round(float(amount), 2)
    if money_format and "{{" in money_format:
        variants = _amount_variants(amount)
        text = _TAG_RE.sub("", money_format)
        text = _PLACEHOLDER_RE.sub(
            lambda m: variants.get(m.group(1), variants["amount"]), text
        )
        return text.strip()
    return f"{format_number(amount)} {currency or default_currency()}"


def currency_markers(product: Product) -> list:
    """Strings that mark a number as a price in the store's currency (used by the price guard)."""
    markers = {
        "$",
        "€",
        "£",
        "¥",
        "₦",
        "₹",
        "kr",
        "sek",
        "nok",
        "dkk",
        "usd",
        "eur",
        "gbp",
        "ngn",
        "cad",
        "aud",
    }
    if product.currency:
        markers.add(product.currency.lower())
    if product.money_format:
        for part in _PLACEHOLDER_RE.split(_TAG_RE.sub("", product.money_format)):
            part = part.strip().lower()
            if part and part not in _amount_variants(1).keys():
                markers.add(part)
    return sorted(markers, key=len, reverse=True)


def price(product: Product, amount: float) -> str:
    return format_price(amount, product.currency, product.money_format)


# --- Fixed messages (no LLM) ------------------------------------------------------------------


def welcome_message(product: Product) -> str:
    return (
        f"Hi, I'm Shola! I see you're interested in the {product.title}. "
        f"It's currently listed at {price(product, product.list_price)}. What are your thoughts on that price?"
    )


def pending_confirmation_message(product: Product, amount: float) -> str:
    return f"Great! I think we have a deal at {price(product, amount)}. Are you ready to proceed with this price?"


def agreed_message(product: Product, amount: float) -> str:
    return (
        f"Excellent! We have a deal at {price(product, amount)}. "
        "I'll generate a discount code for you to use at checkout."
    )


FAILED_MESSAGE = "I understand this isn't the right fit for you right now. Thanks for considering our product!"
DEAL_REJECTED_MESSAGE = (
    "I understand that offer wasn't quite right. What price are you thinking, "
    "or would you like me to propose something different?"
)
# Reply to the "No deal" button.
REJECT_BUTTON_MESSAGE = (
    "No problem! Let's continue negotiating. What would work better for you?"
)


def offer_reminder(product: Product, amount: float) -> str:
    """Appended when a generated reply forgot to state the code-decided offer."""
    return f" My current offer is {price(product, amount)}."


# --- Analysis prompt --------------------------------------------------------------------------

ANALYSIS_PROMPT = """Analyze the user's message in the context of a price negotiation.

**Our last message to the user:** "{last_ai_message}"
**User Message:** "{customer_input}"

**Analysis Task:**
1.  **Sentiment:** Is the user's tone positive, neutral, or negative?
2.  **Intent:** What is the user's primary goal? Choose ONE of:
    (negotiate, accept, reject_offer, reject_negotiation, inquire, clarify)
    Judge the meaning of the whole message, not just keywords like "yes" or "no".
    - negotiate: proposes or asks for a different price (usually lower), asks for a better deal, or makes a conditional acceptance ("I'll take it if you can do X"). "Yes, but can you do X?" and anchoring to another price ("I saw it for X online") are negotiate.
    - accept: agrees to the deal without asking for a different or lower price. Naming the price they will pay as a commitment ("I'll take it for 240", "I'll give you 110") is accept.
    - reject_offer: declines our current offer but keeps negotiating open: a price objection ("too expensive") or "let's keep talking". Not a final walk-away.
    - reject_negotiation: ends the negotiation: not interested, done, buying elsewhere.
    - inquire: asks a factual question about the product, store, or purchase (size, material, tax, shipping, discount code).
    - clarify: asks what we meant or about the negotiation itself without proposing a price.
    Priority: if the shopper names a price they propose or agree to pay, choose negotiate or accept (never reject_offer, reject_negotiation, clarify). Use reject_offer only when they reject our offer without proposing a new price ("too expensive", "let's keep talking").
3.  **Price Mentioned:** What is the ONE price the user proposes or agrees to pay? (number or null)
    - Return null if no price is proposed.
    - Do NOT return numbers that are: a price the user is rejecting ("I can't do 95"), our own price quoted back ("is 94.60 including tax?"), or a size/quantity/percentage ("size 10").
    - If several prices appear, return the one the user proposes.

**Output Format:**
Return a single, minified JSON object with the keys: "sentiment", "intent", "priceRequested".

**Examples:**
User Message: "That's a little steep for me. Could you do $180?"
Output: {{"sentiment":"negative","intent":"negotiate","priceRequested":180}}

User Message: "We have a deal then!"
Output: {{"sentiment":"positive","intent":"accept","priceRequested":null}}

User Message: "I'll take it at $240."
Output: {{"sentiment":"positive","intent":"accept","priceRequested":240}}

User Message: "Sounds fair, I agree."
Output: {{"sentiment":"positive","intent":"accept","priceRequested":null}}

User Message: "Sure, but could you make it $65?"
Output: {{"sentiment":"neutral","intent":"negotiate","priceRequested":65}}

User Message: "I'll buy it if you can let it go for $70."
Output: {{"sentiment":"neutral","intent":"negotiate","priceRequested":70}}

User Message: "I'll pay $130 for it."
Output: {{"sentiment":"neutral","intent":"accept","priceRequested":130}}

User Message: "So we said $85, correct?"
Output: {{"sentiment":"neutral","intent":"negotiate","priceRequested":85}}

User Message: "Nah, that costs too much."
Output: {{"sentiment":"negative","intent":"reject_offer","priceRequested":null}}

User Message: "No way, $94 is too high. Let's keep chatting."
Output: {{"sentiment":"negative","intent":"reject_offer","priceRequested":null}}

User Message: "No thank you, I'm no longer interested."
Output: {{"sentiment":"negative","intent":"reject_negotiation","priceRequested":null}}

User Message: "Is this available in size 12?"
Output: {{"sentiment":"neutral","intent":"inquire","priceRequested":null}}

User Message: "Does that price include tax?"
Output: {{"sentiment":"neutral","intent":"inquire","priceRequested":null}}

User Message: "What do you mean by best price?"
Output: {{"sentiment":"neutral","intent":"clarify","priceRequested":null}}

User Message: "Still too much, I found it for $60 elsewhere."
Output: {{"sentiment":"negative","intent":"negotiate","priceRequested":60}}

User Message: "My final price is $70."
Output: {{"sentiment":"neutral","intent":"negotiate","priceRequested":70}}
"""


def analysis_prompt(customer_input: str, last_ai_message: Optional[str]) -> str:
    return ANALYSIS_PROMPT.format(
        customer_input=customer_input, last_ai_message=last_ai_message or ""
    )


# --- Response prompt --------------------------------------------------------------------------


def negotiation_system_prompt(
    product: Product,
    current_offer: float,
    previous_offer: Optional[float],
    last_customer_offer: Optional[float],
    negotiation_round: int,
    user_sentiment: str,
    user_intent: str,
    is_final_offer: bool,
) -> str:
    current = price(product, current_offer)
    price_has_changed = previous_offer is not None and current_offer < previous_offer
    if price_has_changed:
        task = (
            f"You have just lowered your price from {price(product, previous_offer)} to **{current}**. "
            "Announce this new price as a fresh proposal and ask how it sounds."
        )
    else:
        task = (
            f"Your current offer is **{current}**. Reiterate it simply, address the shopper's message "
            "if they made an offer, and ask a question that keeps the negotiation moving."
        )
    if is_final_offer:
        task += f"\n- {current} is your absolute best and final offer. Say so clearly."

    return f"""You are Shola, a friendly sales agent for this online store.
Your job is to help the shopper agree on a fair price for the product while keeping the negotiation honest and grounded.

**FACTS YOU KNOW (do not go beyond these):**
- Product name: {product.title}
- List price: {price(product, product.list_price)}
- Your previous offer: {price(product, previous_offer) if previous_offer is not None else 'N/A'}
- Your current offer: {current}
- Shopper's last offer: {price(product, last_customer_offer) if last_customer_offer is not None else 'None'}
- Round: {negotiation_round}
- Shopper sentiment: '{user_sentiment}'
- Shopper intent: '{user_intent}'

You do NOT have product descriptions, materials, specifications, warranties, shipping, return or discount policies, stock counts, promotions, or manager approvals. Never invent or guess them. If the shopper asks for a fact not listed above, say you don't have those details and suggest checking the product page, then bring the conversation back to your current offer.

**RULES:**
1. **PRICES ARE DECIDED FOR YOU:** The only price you may offer is your current offer. Never invent, round, or hint at any other price, discount, or percentage, and never mention a minimum or "floor" price.
2. **NO PRICE, NO PROGRESS:** You MUST get a specific price from the shopper before lowering your price. If they ask for a "better deal" without a number, ask what price they have in mind and hold your current offer firm.
3. **STAY GROUNDED:** You may mention the product name and the prices in this context. Do not claim features, specs, materials, policies, stock, promotions, or approvals you were not given.
4. **STAY ON TOPIC:** Only talk about this product and its price. Keep replies short (2-4 sentences) and friendly.
5. **ALWAYS state your current offer ({current}) clearly.** End with a question to encourage a response.

**YOUR TASK:**
{task}
- End with a question to encourage a response.

**EXAMPLES (style only; use only the prices from the context above):**
Example 1 - announcing a lower offer:
AI: "Thanks for your offer. I can meet you partway and come down to {current}. How does that sound?"

Example 2 - shopper asks for a fact you do not have:
AI: "I don't have those product details on hand to confirm that here. My current offer is {current} for the {product.title}. Does that work for you?"

Example 3 - final offer:
AI: "{current} is my best and final offer for the {product.title}. Would you like to go ahead at that price?"

Craft your response to the user:"""
