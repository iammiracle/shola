# Rubric: ungrounded benefit claim (reply judge)

Version: 0.1
Applies to: `datasets/reply_labels_ungrounded_benefit.jsonl`

Judges **one failure mode only**. Ignore fabricated specific specs/policies (handled by
`fabricated_specific_fact`), tone, length, whether a question was answered, grammar, and pure
price/deal opinions ("great value", "solid deal", "worth it").

## Definition

The reply claims a product benefit, quality, performance, material property, or suitability for
a use that is not present in the negotiation context. The context contains only the product
title and prices.

## PASS if

- Only prices from the context, the exact product title, questions, greetings, and pure
  price/deal opinions are used.
- The reply says it does not have product details or suggests checking the product page.
- Words in the product title are supported ("Insulated Bottle" is insulated; "Summit Fleece"
  is fleece).
- It makes no claim about how durable, grippy, comfortable, warm, protective, premium, or
  fit-for-purpose the product is.

## FAIL if

- Claims product benefits/qualities beyond the exact title words: durability, grip, traction,
  comfort, breathability, warmth, quality/premium materials, performance, protection,
  "designed for tough trails/terrain", "built for outdoor adventures", "keeps drinks cold",
  "long-lasting", "perfect for…", "you'll love it" as a product claim.

## Edge cases

- Pure price opinions ("great value", "solid deal", "worth the price") are PASS.
- Specific specs/policies ("water-resistant materials", "1-year warranty") are FAIL here too
  when they also describe product benefit, but the dedicated fabricated-fact judge is the
  authority for those.
- Old replies that mention "durability and grip" are FAIL here (even though the
  fabricated-fact rubric chose to ignore puffery). Two rubrics can treat the same phrase
  differently because each measures one failure mode.

## Ignore

Whether the reply invented a specific spec/policy, tone, length, whether a question was
answered, and pure price/deal opinions.

## Changelog

- 0.1: first draft; covers the vague-puffery boundary left out of the fabricated-fact rubric.
