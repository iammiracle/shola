# python imports
import os
import openai
from openai import OpenAI, AsyncOpenAI
from typing import List

# fastapi  imports
from fastapi import Depends, FastAPI, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

from fastapi.responses import HTMLResponse, JSONResponse
from sqlalchemy import text

# application imports
from auth.router import user_router
from store.router import store_router
from store.shopify_router import shopify_router
from rule.router import rule_router
from session.router import session_router
from session.chat_socket import asgi_app as chat_socket_app
from negotiator.llm import provider_name
from utils import schema_updates

Base.metadata.create_all(bind=engine)
schema_updates.apply(engine)  # adds columns introduced since the tables were first created

# fastapi initialization
app = FastAPI()

# m

# CORS Middleware
origins: List = ['*']


app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Routers from the application
app.include_router(user_router)
app.include_router(store_router)
app.include_router(shopify_router)
app.include_router(rule_router)
# app.include_router(rule_router_2)

app.include_router(session_router)

# Real-time bargaining chat (Socket.IO, chat contract v1): /socket.io
app.mount("/socket.io", chat_socket_app)



# root of the server
@app.get("/", status_code=status.HTTP_200_OK)
def root() -> dict:
    return {"message": "Welcome to FastAPI SAAS Template", "docs": "/docs"}


# health check (Railway/Render probes)
@app.get("/health", status_code=status.HTTP_200_OK)
def health():
    try:
        with engine.connect() as conn:
            conn.execute(text("SELECT 1"))
    except Exception:
        return JSONResponse(status_code=status.HTTP_503_SERVICE_UNAVAILABLE, content={"status": "error", "database": "unavailable"})
    return {"status": "ok", "database": "ok", "llmProvider": provider_name()}
