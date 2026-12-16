#!/usr/bin/env python
"""Wrapper so `evals/runners/gate.py` works from any cwd; logic lives in graders/code/gate.py."""
import sys
from pathlib import Path

EVALS = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(EVALS))

from graders.code.gate import main  # noqa: E402

if __name__ == "__main__":
    main()
