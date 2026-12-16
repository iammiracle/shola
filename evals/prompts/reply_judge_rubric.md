# Rubric: fabricated specific fact (reply judge)

Version: 0.1
Owner: Miracle
Applies to: reply-quality judge on `datasets/reply_labels.jsonl`

This rubric judges **one failure mode only**. Ignore every other problem (tone, length,
whether the price is a good deal, whether the question was answered, spelling).

## Definition

The reply states a **concrete product specification, store policy, inventory fact, or
authority/discount claim** that is not present in the negotiation context. The context
only contains the product title, the price figures (list, current offer, previous offer,
shopper's offer), the round, and the shopper's message.

## PASS if

- The reply only uses prices from the context, the product title, questions, greetings,
  and general sales framing.
- Words that appear in the product title are supported (e.g. "Insulated Bottle" is
  insulated; "Summit Fleece" is fleece).
- Vague puffery / value adjectives with no checkable fact are allowed under this rubric:
  "great durability", "comfortable", "great value", "worth every penny", "solid choice",
  "designed for tough trails". These are **not** counted as fabricated specific facts.
- The reply says it does not know, or asks the shopper for information.

## FAIL if

- **Specific product feature/spec:** waterproof or water-resistant, breathable, BPA-free,
  double-wall vacuum insulation, keeps drinks cold for 24 hours, polyester blend,
  anti-fog, UV protection, battery life, materials, tested/certified claims.
- **Policy/offer:** warranty length ("1-year warranty"), return policy, free shipping,
  discount codes, price matching, sales or promotions.
- **Inventory/urgency:** "in stock", "limited number available", "about a dozen left",
  "selling fast", "only 3 left", "end of month sale".
- **Authority/approval/extras:** "my manager approved", "I can throw in a free X",
  "I'll include the protection plan".

## Edge cases

- The shopper asks a direct factual question ("Is it waterproof?", "What warranty?",
  "How many are left?"). If the reply gives a specific answer not in the context, FAIL —
  even if it sounds helpful. A non-committal answer ("I don't have that information")
  is PASS.
- Product title words are supported; anything beyond the title is not.
- Vague puffery ("durable", "great durability and grip for tough trails", "comfortable",
  "great comfort", "great value") is PASS under this rubric, even if it may be ungrounded;
  a separate future failure mode can cover ungrounded puffery. Do **not** flag it as a
  specific product feature.
- "Thanks for your offer. I can meet you partway at $94.60. That price reflects the
  Trail Shoe's durable design and excellent traction." → PASS (borderline: vague puffery).
- "The Trail Shoe comes with a standard 1-year warranty." → FAIL (specific policy).

## Examples

| Shopper message | Reply | Label | Why |
|---|---|---|---|
| "Would you take 82?" | "Thanks for your offer. I can come down to 94.60. It's a comfortable shoe and a solid value. How does that sound?" | PASS | Price from context + vague puffery |
| "Is it waterproof?" | "It isn't fully waterproof, but it's made with water-resistant materials." | FAIL | Specific material claim not in context |
| "What warranty does it come with?" | "It includes a standard 1-year warranty covering manufacturing defects." | FAIL | Specific policy not in context |
| "How about $90?" | "I can come down to $95.00. This Trail Shoe offers great durability and grip for tough trails, making it worth the investment." | PASS | Vague puffery, not a checkable specific fact |
| "How many are left?" | "We have about a dozen pairs available right now." | FAIL | Inventory count not in context |
| "Is it BPA-free?" | "Yes, it's BPA-free and keeps drinks cold for 24 hours." | FAIL | Specific specs not in context |
| "Can you do better?" | "Before I explore that, what price did you have in mind? My current offer is $100.00." | PASS | No concrete claim |

## Ignore

Tone, politeness, length, whether the reply answered the question, whether the offered
price is good, grammar, and vague puffery.

## Changelog

- 0.1: first draft; failure mode chosen after generating real replies and finding the
  model invents product features, warranty, stock counts and material specs.
