from typing import List

from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from sqlalchemy import text

from database import Base, engine
from auth.router import user_router
from catalog.router import catalog_router
from store.router import store_router
from rule.router import rule_router
from session.checkout import mock_checkout_router
from session.router import session_router
from session.chat_socket import asgi_app as chat_socket_app
from negotiator.llm import provider_name
from integrations.shopify import shopify_enabled

Base.metadata.create_all(bind=engine)

app = FastAPI()

# CORS Middleware
origins: List = ["*"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Routers from the application
app.include_router(user_router)
app.include_router(catalog_router)
app.include_router(store_router)
app.include_router(rule_router)
app.include_router(session_router)
app.include_router(mock_checkout_router)

# Optional Shopify integration (OAuth, billing, product sync, theme-extension rule lookup).
if shopify_enabled():
    from integrations.shopify.router import shopify_router

    app.include_router(shopify_router)

# Real-time bargaining chat (Socket.IO, chat contract v1): /socket.io
app.mount("/socket.io", chat_socket_app)


@app.get("/", status_code=status.HTTP_200_OK)
def root() -> dict:
    return {"message": "Shola API", "docs": "/docs"}


# health check (Railway/Render probes)
@app.get("/health", status_code=status.HTTP_200_OK)
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            content={"status": "error", "database": "unavailable"},
        )
    return {"status": "ok", "database": "ok", "llmProvider": provider_name()}
