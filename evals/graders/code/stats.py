"""Small statistics helpers for evals (no dependencies).

Ported from Marina Wyss's evaluating-ai-systems course repo:
- wilson_interval: 95% CI for a pass rate (small samples are noisy)
- mcnemar_exact: compare two runs on the SAME cases; only flipped cases count
- cohens_kappa: agreement between two labelers, corrected for chance
"""
import math
from collections.abc import Sequence


def wilson_interval(successes: int, n: int, z: float = 1.96) -> tuple[float, float]:
    """95% Wilson score interval for successes / n."""
    if n <= 0:
        return (0.0, 0.0)
    p = successes / n
    denom = 1 + z ** 2 / n
    center = (p + z ** 2 / (2 * n)) / denom
    half = z * math.sqrt(p * (1 - p) / n + z ** 2 / (4 * n ** 2)) / denom
    return (round(max(0.0, center - half), 4), round(min(1.0, center + half), 4))


def mcnemar_exact(before: Sequence[bool], after: Sequence[bool]) -> dict[str, float]:
    """Exact McNemar test on aligned pass/fail sequences from two runs of the same cases.

    fixed = failed before, passed after. broke = passed before, failed after.
    p_value is two-sided; small populations mean it is honest about weak evidence.
    """
    if len(before) != len(after):
        raise ValueError("before and after must have the same length")
    fixed = sum(1 for b, a in zip(before, after) if not b and a)
    broke = sum(1 for b, a in zip(before, after) if b and not a)
    n = fixed + broke
    if n == 0:
        p = 1.0
    else:
        k = min(fixed, broke)
        tail = sum(math.comb(n, i) for i in range(k + 1)) / (2 ** n)
        p = min(1.0, 2 * tail)
    return {"fixed": fixed, "broke": broke, "p_value": round(p, 4)}


def cohens_kappa(a: Sequence[str], b: Sequence[str]) -> float:
    """Agreement corrected for chance. 0 = chance, 1 = perfect; >0.6 acceptable, >0.8 strong."""
    if len(a) != len(b):
        raise ValueError("a and b must have the same length")
    labels_a = [str(x).strip().upper() for x in a]
    labels_b = [str(x).strip().upper() for x in b]
    n = len(labels_a)
    if n == 0:
        return 0.0
    observed = sum(1 for x, y in zip(labels_a, labels_b) if x == y) / n
    labels = set(labels_a) | set(labels_b)
    expected = sum(
        (sum(1 for x in labels_a if x == label) / n) * (sum(1 for y in labels_b if y == label) / n)
        for label in labels
    )
    if expected == 1:
        return 1.0
    return round((observed - expected) / (1 - expected), 4)
