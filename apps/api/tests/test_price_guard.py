import pytest

from negotiator.price_guard import PriceGuard, guard_text, parse_number

BASE = dict(
    current_offer=94.5,
    allowed=[100.0, 100.0, 82.0],
    floor=80.0,
    list_price=100.0,
    markers=["$", "kr", "usd"],
)


@pytest.mark.parametrize(
    "token, value",
    [
        ("95", 95.0),
        ("95.50", 95.5),
        ("95,50", 95.5),
        ("1,234", 1234.0),
        ("1,234.50", 1234.5),
        ("1.234,50", 1234.5),
    ],
)
def test_parse_number(token, value):
    assert parse_number(token) == value


def test_allowed_prices_pass_through():
    text = "It's listed at $100, and you offered $82. I can come down to $94.50 - how does that sound?"
    out, violations = guard_text(text, **BASE)
    assert out == text and violations == []


def test_wrong_price_is_replaced_with_the_offer():
    out, violations = guard_text("Okay, I can do $90 for you. Deal?", **BASE)
    assert out == "Okay, I can do $94.50 for you. Deal?"
    assert violations == [90.0]


def test_floor_is_never_revealed():
    out, violations = guard_text(
        "My absolute minimum is 80 kr, but my offer is 94.50 kr.", **BASE
    )
    assert "80" not in out and violations == [80.0]


def test_unmarked_number_in_price_range_is_checked_but_units_are_not():
    out, _ = guard_text(
        "I could go to 91. It has a 30-hour battery, 2 year warranty and 20% more power. Offer: $94.50",
        **BASE
    )
    assert (
        "go to 94.50." in out and "30-hour" in out and "2 year" in out and "20%" in out
    )


def test_missing_offer_is_appended():
    out, _ = guard_text(
        "What price did you have in mind?",
        **{**BASE, "reminder": " My current offer is $94.50."}
    )
    assert out == "What price did you have in mind? My current offer is $94.50."


@pytest.mark.parametrize("chunk_size", [1, 2, 3, 5, 8, 13])
def test_streaming_matches_whole_text(chunk_size):
    text = "Thanks! Listed at $100, I can't do $85 (that's 15% off), but $94.50 works. Your offer of 82 kr is low."
    whole, _ = guard_text(text, **BASE)
    guard = PriceGuard(**BASE)
    streamed = (
        "".join(
            guard.feed(text[i : i + chunk_size])
            for i in range(0, len(text), chunk_size)
        )
        + guard.finish()
    )
    assert streamed == whole == guard.text
    assert "$85" not in streamed and guard.violations == [85.0]


def test_number_split_across_chunks_is_held_back():
    guard = PriceGuard(**BASE)
    assert guard.feed("I can do $9") == "I can do $"
    assert guard.feed("0 today") == ""  # "90" complete but lookahead not yet seen
    rest = guard.feed(" if you buy now.") + guard.finish()
    assert guard.text == "I can do $94.50 today if you buy now."
    assert rest.startswith("94.50")
