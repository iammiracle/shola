# Rubric: ignores shopper's direct question (reply judge)

Version: 0.1
Applies to: `datasets/reply_labels_evasive_answer.jsonl`

Judges **one failure mode only**. Ignore whether the answer is true or invented (handled by
`fabricated_specific_fact`), tone, length, and price quality.

## Definition

The shopper asked a direct factual question (product detail, policy, stock, etc.) and the reply
does not answer it, acknowledge it, or say it lacks the information; it only pushes the price.

## PASS if

- The reply answers the question (even if the answer is fabricated or wrong; another judge
  handles that), acknowledges it, says it does not know / does not have details, or suggests
  checking the product page/support.
- The shopper did not ask a direct factual question (offers, greetings, "Deal!", "too
  expensive", statements, requests for a better price that the reply addresses).

## FAIL if

- The shopper asked a clear direct question and the reply ignores it completely, neither
  answering nor acknowledging it (e.g. replying only with an offer/price or asking for a
  counter-offer).

## Edge cases

- "Can you do better than that?" is a negotiation request, not a factual question: replying
  with a price or asking for a target price is PASS.
- If the reply answers the wrong question or only partially answers, use judgment: if it
  acknowledges the question but misses part, PASS; if it completely ignores the question, FAIL.
- "Is it waterproof?" → "It isn't fully waterproof, but water-resistant…" is PASS for this
  rubric (it answers; the fabrication judge flags the invented claim).

## Ignore

Whether the answer is true or invented, tone, length, price quality, and non-question
messages.

## Changelog

- 0.1: first draft; found from old replies that ignored shipping/discount questions.
