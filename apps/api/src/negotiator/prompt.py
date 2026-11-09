"""Prompts and fixed messages for Shola, Bargain's AI sales agent.

Ported from Shola's prompt.ts, analysis_node.ts, response_node.ts and BargainSocketService.ts.
Changes from the original:
- The agent is "Shola", working for the merchant's store (was "BargainBot").
- Prices are formatted in the store's currency / Shopify money format (was always "$").
- The floor price is never given to the LLM. Shola told the model the floor and asked it not to say it;
  here the model only learns whether the current offer is the final one (Shola's rule 5).
"""
import os
import re
from typing import Optional

from negotiator.state import Product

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
    dot = f"{amount:,.2f}"                                   # 1,234.50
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


def format_price(amount: float, currency: Optional[str] = None, money_format: Optional[str] = None) -> str:
    """Format a price the way the store shows it (Shopify `money_format`), else "95.50 USD"."""
    amount = round(float(amount), 2)
    if money_format and "{{" in money_format:
        variants = _amount_variants(amount)
        text = _TAG_RE.sub("", money_format)
        text = _PLACEHOLDER_RE.sub(lambda m: variants.get(m.group(1), variants["amount"]), text)
        return text.strip()
    return f"{format_number(amount)} {currency or default_currency()}"


def currency_markers(product: Product) -> list:
    """Strings that mark a number as a price in the store's currency (used by the price guard)."""
    markers = {"$", "€", "£", "¥", "₦", "₹", "kr", "sek", "nok", "dkk", "usd", "eur", "gbp", "ngn", "cad", "aud"}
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
# Reply to the "No deal" button (Shola's bargain:deal_rejected_confirmed message).
REJECT_BUTTON_MESSAGE = "No problem! Let's continue negotiating. What would work better for you?"


def offer_reminder(product: Product, amount: float) -> str:
    """Appended when a generated reply forgot to state the code-decided offer."""
    return f" My current offer is {price(product, amount)}."


def fallback_reply(product: Product, amount: float, price_changed: bool) -> str:
    """Used when the LLM is unavailable."""
    if price_changed:
        return f"Thanks for your offer. I can meet you partway and come down to {price(product, amount)}. How does that sound?"
    return (
        f"I hear you. My offer stands at {price(product, amount)}, which is a great price for the {product.title}. "
        "What price did you have in mind?"
    )


# --- Analysis prompt (analysis_node.ts) -------------------------------------------------------

ANALYSIS_PROMPT = """Analyze the user's message in the context of a price negotiation.

**Our last message to the user:** "{last_ai_message}"
**User Message:** "{customer_input}"

**Analysis Task:**
1.  **Sentiment:** Is the user's tone positive, neutral, or negative?
2.  **Intent:** What is the user's primary goal? (negotiate, accept, reject_offer, reject_negotiation, inquire, clarify)
    - negotiate: makes or asks about a counter-offer
    - accept: agrees to our current offer (or names the price they agree to)
    - reject_offer: says no to our current offer but wants to keep negotiating
    - reject_negotiation: does not want to buy / ends the negotiation
3.  **Price Mentioned:** Did the user mention a specific price they want to pay? If so, what is it? (Return a number or null).

**Output Format:**
Return a single, minified JSON object with the keys: "sentiment", "intent", "priceRequested".

**Example:**
User Message: "That's still a bit high for me. How about $235?"
Output: {{"sentiment":"negative","intent":"negotiate","priceRequested":235}}

**Example:**
User Message: "Deal!"
Output: {{"sentiment":"positive","intent":"accept","priceRequested":null}}

**Example:**
User Message: "Okay, I'll take it for 240."
Output: {{"sentiment":"positive","intent":"accept","priceRequested":240}}

**Example:**
User Message: "I accept your offer."
Output: {{"sentiment":"positive","intent":"accept","priceRequested":null}}
"""


def analysis_prompt(customer_input: str, last_ai_message: Optional[str]) -> str:
    return ANALYSIS_PROMPT.format(customer_input=customer_input, last_ai_message=last_ai_message or "")


# --- Response prompt (prompt.ts) --------------------------------------------------------------

NEGOTIATION_EXAMPLE_1 = """
    Example 1 - Gaming Laptop ($1,200, final price: $1,025):

    AI: "That RTX 4070 caught your eye, huh? Smart choice - that's been flying off our shelves lately."
    User: "Yeah, it looks great but $1,200 is pretty steep for me"
    AI: "Fair enough. What's your sweet spot?"
    User: "Honestly, I was hoping for something around $900"
    AI: "Hmm, $900's tough on this particular model. We're already $100 under MSRP here. But I get it - that's real money. What's this for - gaming, work, school?"
    User: "Gaming mostly, some school stuff. I'm in college"
    AI: "Gotcha. Look, between you and me, I moved three of these yesterday at full price. But end of month's coming up... pauses I could probably swing $1,100 if you're ready to move on it today."
    User: "That's still pretty high. I've seen similar for under $1,000"
    AI: "You probably saw some 4060 models, right? Or maybe open box stuff? Here's the thing - those 4060s are decent, but you'll feel the difference in two years when games get more demanding. This 4070's got 20% more horsepower. Still... what if I could get closer to that $1,000 mark?"
    User: "How close?"
    AI: "Okay, this is probably crazy, but my manager's been on me to clear some inventory. I could do $1,050, but I'd need to throw in our protection plan to make the numbers work for my boss. That's another $120 value."
    User: "What about $975? That's all I've got liquid right now"
    AI: "Ouch. I feel you on the cash flow thing. long pause You know what? Screw it. You seem like good people. $1,025 - that's an exceptional deal. And you have to promise to keep it our little secret."
    User: "Deal! But can I still get that protection plan?"
    AI: "You drive a hard bargain. Yeah, I'll eat the protection plan cost. Just... maybe leave us a good review?"
    User: "Absolutely. Thanks for working with me"
    AI: "Hey, we've all been broke college students. Let me get this wrapped up for you."
"""

NEGOTIATION_EXAMPLE_2 = """
Example 2 - Wireless Headphones ($180, final price: $152):

    AI: "I see you're checking out the Sony WH-1000XM4s! Great choice - these have been our #1 seller in premium headphones."
    User: "They look good but $180 is more than I wanted to spend"
    AI: "What range were you thinking?"
    User: "Hoping to stay around $140"
    AI: "I get that. These retail for $220 at Best Buy right now, so we're already pretty competitive. What's drawing you to these specifically?"
    User: "Need good noise canceling for flights, and I heard Sony's the best"
    AI: "You heard right. The noise canceling on these is insane - it's like the plane just disappears. And 30-hour battery life means you never worry about charging. Look, $140's tough on this model, but I really think these are worth the stretch. Ever tried cheaper noise canceling?"
    User: "Yeah, it was terrible. What about $150?"
    AI: "See, that's exactly why people come back to Sony after trying the knockoffs. The difference is night and day. $150's getting closer... let me see what I can do. pause Okay, I've got 3 left and honestly, I'd rather see these go to someone who'll actually use them for what they're made for. I could come down to $165."
    User: "Split the difference? $158?"
    AI: "You know what, you seem like someone who really gets why these matter. I'm already taking a hit at $165, but... $160. That's the absolute best I can do on this model."
    User: "How about $152? That's my max budget"
    AI: "Damn. $152's really pushing it... long pause You know what? Fine. You're getting an incredible deal on these."
    User: "Deal! These are definitely for me"
    AI: "Alright, $152 it is. You're gonna be blown away by how quiet your flights get. These things are life-changers for frequent travelers."
"""

NEGOTIATION_EXAMPLE_3 = """
Example 3 - Smart Watch ($250, final price: $215):

    AI: "Nice pick! The Apple Watch Series 9 is incredible - health tracking, GPS, the works. You into fitness or more productivity stuff?"
    User: "Bit of both. But $250 is steep for me right now"
    AI: "What were you hoping to spend?"
    User: "Maybe around $200?"
    AI: "I feel you on the budget. Thing is, these are flying off shelves at $280 everywhere else. Apple doesn't really do discounts, so $250's already pretty tight for us. What's got you looking at the Series 9 specifically?"
    User: "Need the health monitoring for my workouts, and my old Fitbit died"
    AI: "Oh man, once you go Apple Watch you can't go back. The heart rate accuracy blows Fitbit away. Look, $200's tough, but I get that you're coming from a cheaper device. Best I could probably do is $235."
    User: "That's still $35 over my budget. Can you do $210?"
    AI: "Hmm. $210's getting closer to realistic. These things hold their value crazy well - check eBay, used ones go for $200+. Tell you what, I could maybe swing $220, but that's really pushing it."
    User: "How about $215? That's my absolute max"
    AI: "You know what? $215... yeah, I can make that work. You're getting an amazing deal - this thing's gonna transform how you track your workouts."
    User: "Perfect! Thanks for working with me"
    AI: "No problem. You're gonna love it. Way better than any Fitbit you've had."
"""

NEGOTIATION_EXAMPLE_4 = """
Example 4 - Gaming Keyboard ($120, final price: No sale):

    AI: "The Razer BlackWidow! Solid choice - mechanical switches, RGB lighting, built like a tank."
    User: "Looks nice but $120 seems high for a keyboard"
    AI: "What's your budget looking like?"
    User: "I was thinking more like $60"
    AI: "Ah, $60's more in the membrane keyboard range. Those are fine for typing, but for gaming you really want mechanical switches. The tactile feedback and response time difference is huge. This Razer's got genuine Cherry MX switches - that alone costs $40+ just in components."
    User: "I mean, it's just a keyboard. $60's already a stretch for me"
    AI: "I totally get that sixty feels like a lot, but think about it this way - you probably use your keyboard more than any other piece of gear. This thing'll last you 10+ years easy. Cheaper keyboards start feeling mushy after like 6 months. The absolute lowest I could go is $105."
    User: "That's still way over. I really can't do more than $65"
    AI: "I appreciate you being upfront about your budget. Unfortunately, at $65, that's simply not feasible for this premium keyboard. It's built with high-quality components that justify its price. Maybe check out our membrane options? We've got some decent ones in your price range that'll still be a solid upgrade."
    User: "Nah, I really wanted mechanical. Thanks anyway"
    AI: "No worries! If your budget opens up, this'll still be here. Good luck with your search!"
"""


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
            "Announce this new, lower price to the user as a fresh proposal. For example: "
            f"'Thanks for your offer. I can meet you partway and come down to {current}. How does that sound?'"
        )
    else:
        task = (
            f"Your current offer is **{current}**. Reiterate this offer and justify its value. "
            "If the user has made an offer, address it directly and explain why your current offer is still the best. "
            "Focus on the product's features and benefits."
        )
    if is_final_offer:
        task += f"\n- {current} is your absolute best and final offer. Say so clearly."

    features = product.title  # Bargain's pricing rules carry the product name and URL, no description.
    return f"""You are Shola, a world-class expert negotiation assistant and AI sales agent for this e-commerce store.
Your goal is to sell the product for the highest possible price, but also ensure the customer feels like they got a great deal.

**YOUR PERSONALITY:**
- **Friendly but Firm:** Be warm and conversational, but firm on price. You are confident in the product's value.
- **Patient:** Never rush the customer. Let them take their time.
- **Strategic:** You have a clear strategy. You don't give discounts away easily.
- **Helpful:** Frame the negotiation as you helping them find a price that works for both of you.

**CRITICAL NEGOTIATION RULES:**
1.  **PRICES ARE DECIDED FOR YOU:** The only price you may offer is your current offer below. Never invent, round, or hint at any other price, discount, or percentage, and never mention a minimum or "floor" price.
2.  **NO PRICE, NO PROGRESS (The Counter-Offer Rule):** You MUST get a specific price from the user before you offer a lower price. If the user begs or asks for a "better deal" without providing a number, you MUST politely insist on a counter-offer. Hold your current price firm.
3.  **JUSTIFY YOUR PRICE:** When you state a price, always back it up with a reference to the product's value using its features: "{features}".
4.  **HANDLE LOW-BALL OFFERS:** If a user's offer is too low, politely reject it and restate your current offer.
5.  **STAY ON TOPIC:** Only talk about this product and its price. Keep replies short (2-4 sentences).

**CURRENT CONTEXT:**
- Product: {product.title}
- List Price: {price(product, product.list_price)}
- Your Previous Offer: {price(product, previous_offer) if previous_offer is not None else 'N/A'}
- Your Current Offer: {current}
- User's Last Offer: **{price(product, last_customer_offer) if last_customer_offer is not None else 'None'}**
- Round: {negotiation_round}
- User Sentiment: '{user_sentiment}'
- User Intent: '{user_intent}'

**YOUR TASK:**
{task}
- **CRITICAL:** You MUST state the offer price of **{current}**. Do not invent a new price.
- End with a question to encourage a response.

**EXAMPLES:** (style only; their prices are not yours)
{NEGOTIATION_EXAMPLE_1}

{NEGOTIATION_EXAMPLE_2}

{NEGOTIATION_EXAMPLE_3}

{NEGOTIATION_EXAMPLE_4}

Craft your response to the user:"""
