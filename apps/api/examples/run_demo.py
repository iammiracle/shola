"""Run the real API for a local demo: no LLM key and no Shopify.

Uses the deterministic `fake` LLM provider and the `mock` checkout provider (a local demo checkout page
served by this API). Postgres, Socket.IO and the negotiation engine are the real app.

    cd apps/api/src && uv run python ../examples/run_demo.py

The API listens on http://127.0.0.1:8471 by default (`DEMO_API_PORT` changes it).
For local testing only: it never talks to Shopify and takes no payments.
"""
import os
import sys

import uvicorn

sys.path.insert(0, os.getcwd())

PORT = int(os.getenv("DEMO_API_PORT", "8471"))
os.environ.setdefault("LLM_PROVIDER", "fake")
os.environ.setdefault("CHECKOUT_PROVIDER", "mock")
os.environ.setdefault("PUBLIC_API_URL", f"http://127.0.0.1:{PORT}")

import main  # noqa: E402

if __name__ == "__main__":
    uvicorn.run(main.app, host="127.0.0.1", port=PORT, log_level="info")
