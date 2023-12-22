# python imports
import os
import openai
from openai import OpenAI, AsyncOpenAI
from typing import List

# fastapi  imports
from fastapi import Depends, FastAPI, status, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from database import engine, Base

from fastapi.responses import HTMLResponse

# application imports
# from src.auth.router import user_router
from auth.router import user_router
from store.router import store_router
from store.shopify_router import shopify_router
# from bargain.router import bargain_router
from rule.router import bargain_rule_router
from session.router import session_router
# from src.organization.org_router import org_router

Base.metadata.create_all(bind=engine)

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
app.include_router(session_router)
app.include_router(bargain_rule_router)


# root of the server
@app.get("/", status_code=status.HTTP_200_OK)
def root() -> dict:
    return {"message": "Welcome to FastAPI SAAS Template", "docs": "/docs"}
