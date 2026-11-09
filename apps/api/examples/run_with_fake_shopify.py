"""Run the real API with Shopify's Admin API stubbed, to try the whole widget flow locally (checkout included).

Only the `requests` module used by the checkout endpoint (session/router.py) is replaced; everything else
(Postgres, Socket.IO, the negotiation engine) is the real app. The fake checkout's `web_url` points at
E2E_PAGE_ORIGIN/fake-checkout.html.

    cd apps/api/src && LLM_PROVIDER=fake ../.venv/bin/python ../examples/run_with_fake_shopify.py

E2E_API_PORT (default 8471) and E2E_PAGE_ORIGIN (default http://127.0.0.1:8472) change the ports.
For local testing only: it never talks to Shopify.
"""
import json
import os
import re
import sys

import uvicorn

sys.path.insert(0, os.getcwd())

import main  # noqa: E402  (creates tables, applies schema updates)
from session import router as session_router  # noqa: E402

PAGE = os.getenv("E2E_PAGE_ORIGIN", "http://127.0.0.1:8472")
VARIANT_PRODUCT = {"47526031294777": 8941757595961, "47526031950137": 8941757989177}
CALLS = []


class Resp:
    def __init__(self, status, body):
        self.status_code = status
        self.ok = 200 <= status < 300
        self._body = body

    def json(self):
        return self._body


class FakeShopify:
    """Stand-in for requests.get/post against https://<shop>/admin/api/..."""

    def _log(self, method, url, body=None):
        CALLS.append((method, url, body))
        print(f"[fake-shopify] {method} {url} {json.dumps(body) if body else ''}", flush=True)

    def get(self, url, headers=None, **kw):
        self._log("GET", url)
        m = re.search(r"/variants/(\d+)\.json$", url)
        if m and m.group(1) in VARIANT_PRODUCT:
            return Resp(200, {"variant": {"id": int(m.group(1)), "product_id": VARIANT_PRODUCT[m.group(1)]}})
        return Resp(404, {"errors": "Not Found"})

    def post(self, url, headers=None, json=None, **kw):
        self._log("POST", url, json)
        if url.endswith("/price_rules.json"):
            return Resp(201, {"price_rule": {"id": 990001, **json["price_rule"]}})
        if url.endswith("/discount_codes.json"):
            return Resp(201, {"discount_code": {"id": 1, "code": json["discount_code"]["code"]}})
        if url.endswith("/checkouts.json"):
            code = json["checkout"]["discount_code"]
            variant = json["checkout"]["line_items"][0]["variant_id"]
            return Resp(201, {"checkout": {
                "token": "fake-checkout-token",
                "web_url": f"{PAGE}/fake-checkout.html?code={code}&variant={variant}",
            }})
        return Resp(404, {"errors": "Not Found"})


session_router.requests = FakeShopify()

if __name__ == "__main__":
    uvicorn.run(main.app, host="127.0.0.1", port=int(os.getenv("E2E_API_PORT", "8471")), log_level="info")
