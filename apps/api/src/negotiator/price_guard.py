"""Keeps generated replies from stating a price the strategy did not decide.

The response LLM only phrases the reply. Any price-like number in its text that is not one of the
allowed amounts (current offer, list price, previous offer, the shopper's own offer, the saving) is
replaced with the current offer, and a reply that forgets the offer gets it appended. The floor price
is never allowed unless it is the current offer.

It works on a token stream: text is released only once every number in it has been fully seen
(including a few characters after it, to spot "%", units or a trailing currency), so what the shopper
sees streamed is exactly the final, repaired message.
"""
import re
from typing import Iterable, List, Optional

NUMBER_RE = re.compile(r"\d+(?:[.,]\d+)*")
# Characters needed after a number before it can be judged (unit words, "%", "kr", ...).
LOOKAHEAD = 8
LOOKBEHIND = 4
_UNITS = (
    "%",
    "percent",
    "x ",
    "year",
    "yr",
    "month",
    "week",
    "day",
    "hour",
    "hr",
    "min",
    "sec",
    "-year",
    "-month",
    "-week",
    "-day",
    "-hour",
    "-inch",
    "-pack",
    "-piece",
    "gb",
    "tb",
    "mb",
    "mm",
    "cm",
    "km",
    "kg",
    "ml",
    "mah",
    "hz",
    "inch",
    '"',
    "pcs",
    "piece",
    "item",
    "unit",
    "star",
    "people",
    "person",
    "colo",
    "size",
    "pack",
    "w ",
    "g ",
    "l ",
)


def parse_number(token: str) -> Optional[float]:
    """ "1,234.50" / "1.234,50" / "95,50" / "95" -> float."""
    if "," in token and "." in token:
        if token.rfind(",") > token.rfind("."):
            token = token.replace(".", "").replace(",", ".")
        else:
            token = token.replace(",", "")
    elif "," in token or "." in token:
        sep = "," if "," in token else "."
        parts = token.split(sep)
        if len(parts) > 2 or len(parts[-1]) == 3:
            token = "".join(parts)  # thousands separators
        else:
            token = parts[0] + "." + parts[1]
    try:
        return float(token)
    except ValueError:
        return None


def format_amount(amount: float) -> str:
    amount = round(float(amount), 2)
    return f"{amount:,.0f}" if amount == int(amount) else f"{amount:,.2f}"


class PriceGuard:
    def __init__(
        self,
        current_offer: float,
        allowed: Iterable[Optional[float]],
        floor: float,
        list_price: float,
        markers: Iterable[str] = ("$",),
        require_offer: bool = True,
        reminder: Optional[str] = None,
    ):
        self.current_offer = round(float(current_offer), 2)
        self.allowed = {round(float(a), 2) for a in allowed if a is not None} | {
            self.current_offer
        }
        self.floor = floor
        self.list_price = list_price
        self.markers = [m.lower() for m in markers if m]
        self.require_offer = require_offer
        self.reminder = (
            reminder
            if reminder is not None
            else f" My current offer is {format_amount(current_offer)}."
        )
        self.low = 0.5 * min(floor, current_offer)
        self.high = 1.5 * max(list_price, current_offer)

        self._raw = ""
        self._emitted = ""
        self.violations: List[float] = []
        self._offer_seen = False
        self._finished = False

    # -- classification --------------------------------------------------------------------
    def _has_marker_before(self, text: str, start: int) -> bool:
        before = text[max(0, start - LOOKBEHIND) : start].rstrip().lower()
        return any(before.endswith(m) for m in self.markers)

    def _has_marker_after(self, text: str, end: int) -> bool:
        after = text[end : end + LOOKAHEAD].lstrip().lower()
        for m in self.markers:
            if after.startswith(m):
                rest = after[len(m) : len(m) + 1]
                if not m.isalpha() or not rest.isalpha():
                    return True
        return False

    def _has_unit_after(self, text: str, end: int) -> bool:
        after = text[end : end + LOOKAHEAD].lower()
        stripped = after.lstrip()
        return any(stripped.startswith(u) for u in _UNITS) or after.startswith("%")

    def _is_price(self, text: str, start: int, end: int, value: float) -> bool:
        if self._has_marker_before(text, start) or self._has_marker_after(text, end):
            return True
        if self._has_unit_after(text, end):
            return False
        return self.low <= value <= self.high

    def _is_allowed(self, value: float) -> bool:
        return any(abs(value - a) < 0.005 for a in self.allowed)

    # -- repair ----------------------------------------------------------------------------
    def _repair(self, text: str, upto: int, record: bool) -> str:
        """Repaired text[:upto]. Numbers are judged with the full `text` around them."""
        out, pos = [], 0
        for m in NUMBER_RE.finditer(text, 0, upto):
            value = parse_number(m.group())
            if value is None or not self._is_price(text, m.start(), m.end(), value):
                continue
            replacement = m.group()
            if self._is_allowed(value):
                if record and abs(value - self.current_offer) < 0.005:
                    self._offer_seen = True
            else:
                replacement = format_amount(self.current_offer)
                if record:
                    self.violations.append(value)
                    self._offer_seen = True
            out.append(text[pos : m.start()])
            out.append(replacement)
            pos = m.end()
        out.append(text[pos:upto])
        return "".join(out)

    def _safe_cut(self) -> int:
        """End of the text whose numbers can all be judged now."""
        for m in NUMBER_RE.finditer(self._raw):
            if m.end() + LOOKAHEAD > len(self._raw):
                return m.start()
        return len(self._raw)

    def feed(self, chunk: str) -> str:
        """Add streamed text; return the newly releasable, repaired text."""
        if not chunk:
            return ""
        self._raw += chunk
        cut = self._safe_cut()
        repaired = self._repair(self._raw, cut, record=False)
        out = repaired[len(self._emitted) :]
        self._emitted = repaired
        return out

    def finish(self) -> str:
        """Release the rest (and the offer reminder if the reply never stated the offer)."""
        if self._finished:
            return ""
        self._finished = True
        repaired = self._repair(self._raw, len(self._raw), record=True)
        out = repaired[len(self._emitted) :]
        self._emitted = repaired
        if self.require_offer and not self._offer_seen:
            reminder = self.reminder.strip()
            if self._emitted and not self._emitted[-1].isspace():
                reminder = " " + reminder
            out += reminder
            self._emitted += reminder
        return out

    @property
    def text(self) -> str:
        return self._emitted


def guard_text(text: str, **kwargs) -> tuple:
    """Non-streaming helper: (repaired_text, violations)."""
    guard = PriceGuard(**kwargs)
    guard.feed(text)
    guard.finish()
    return guard.text, guard.violations
