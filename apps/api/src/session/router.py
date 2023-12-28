
import os
import traceback
from datetime import datetime, timezone
import json
import openai
import asyncio
from fastapi.responses import HTMLResponse
from openai.types.chat import ChatCompletionMessageParam
from session.connection import ConnectionManager
# framework import
from fastapi import APIRouter, Depends, status, HTTPException, WebSocket, WebSocketDisconnect

# application imports
from auth.models import User
from typing import Dict, List
from store.models import Store
from dotenv import load_dotenv
from auth.oauth import get_current_user
from store import access_right
from session import schemas
from session.service import session_service

from utils.db_utils import get_db
from sqlalchemy.orm import Session

load_dotenv()

# session router
session_router = APIRouter(prefix="/api/v1/bargain/{store_slug}/session", tags=["Sessions"])


@session_router.post(
    "/create/",
    status_code=status.HTTP_201_CREATED,
)
def create_session(
    store_slug: str,
    create_session: schemas.SessionCreate,
    db: Session = Depends(get_db)
):
    session_dict = create_session.dict()
    rule_slug = session_dict['rule_slug']
    
    resp = session_service(db).create_session(store_slug, rule_slug)
    
    return resp


@session_router.get(
    "s/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageListSessionResp,
)
def get_sessions(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db:Session = Depends(get_db)
    ):
    """Get Store Sessions

    Args:
        current_user (User, optional): _description_. Defaults to Depends(get_current_user): Logged in User.

    Returns:
        _type_: resp
    """
    resp = session_service(db).get_sessions(store_slug)

    return resp

@session_router.get(
    "/{session_slug}/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageSessionResp,
)
def get_session(
    store_slug: str,
    session_slug: str,
    db: Session = Depends(get_db)
):
    """Get Store

    Args:
        store_slug (str): slug
        current_user (User, optional): _description_. Defaults to Depends(access_right.member_of_store): Logged in Store Member

    Returns:
        _type_: resp
    """
    resp = session_service(db).get_session(store_slug, session_slug)

    return resp

@session_router.patch(
    "/{session_slug}/update/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageSessionResp,
)
def update_session(
    store_slug: str,
    session_slug: str,
    update_session: schemas.SessionUpdate,
    db: Session = Depends(get_db)
):
    resp = session_service(db).update_session(store_slug, session_slug, update_session)
    
    # chat format - {'sender': 'Bot', 'timestamp': '2023-12-20T10:00:10Z', 'message': 'Hello, I have a question about my account.'}

    return resp

html = """
<!DOCTYPE html>
<html>
    <head>
        <title>Chat</title>
    </head>
    <body>
        <h1>WebSocket Chat</h1>
        <h2>Your ID: <span id="ws-id"></span></h2>
        <form action="" onsubmit="sendMessage(event)">
            Store: <input type="text" id="store_id" autocomplete="off"/>
            Session: <input type="text" id="session_id" autocomplete="off"/>
            <input type="text" id="messageText" autocomplete="off"/>
            <button>Send</button>
        </form>
        <ul id='messages'>
        </ul>
        <script>
            var client_id = Date.now()
            document.querySelector("#ws-id").textContent = 19;
            var ws_scheme = window.location.protocol === "https:" ? "wss" : "ws";
            var ws = new WebSocket(`${ws_scheme}://${window.location.host}/api/v1/bargain/3bda9b9a9f244c/session/ws/19`);
            ws.onmessage = function(event) {
                var messages = document.getElementById('messages')
                console.log(event)
                var message = document.createElement('li')
                var content = document.createTextNode(event.data)
                message.appendChild(content)
                messages.appendChild(message)
            };
            function sendMessage(event) {
                var input = document.getElementById("messageText")
                var messageData = {
                    chats: [
                        { sender: "client", message: input.value }
                    ]
                    
                };
                ws.send(JSON.stringify(messageData))
                input.value = ''
                event.preventDefault()
            }
        </script>
    </body>
</html>
"""

@session_router.get("/ws")
async def get():
    return HTMLResponse(html)

manager = ConnectionManager()
openai.api_key = os.getenv('OPENAI_SECRET_KEY')

def ai_response(user_message: str) -> str:
    try:        
        completion = openai.chat.completions.create(
            model="gpt-4",
            messages=[
                {
                    "role": "user",
                    "content": user_message,
                },
            ],
        )
        return completion.choices[0].message.content
    except Exception as e:
        return f"AI Error: {str(e)}"
    
async def async_ai_response(user_message: str) -> str:
    return await asyncio.to_thread(ai_response, user_message)
    
async def handle_ai_response(client_message, session_slug, db, store_slug, websocket):
    try:
        ai_reply = await async_ai_response(client_message)
        ai_json_reply = {'chats': [{'sender': "bot", 'message': ai_reply}]}
        update_data = schemas.ChatSession.parse_raw(json.dumps(ai_json_reply))
        session_service(db).update_chat_session(store_slug, session_slug, update_data)
        await manager.broadcast(ai_reply)
    except Exception as e:
        print(f"Error in handle_ai_response: {e}")

@session_router.websocket("/ws/{session_slug}")
async def websocket_endpoint(
    websocket: WebSocket, 
    store_slug: str,
    session_slug: str,
    db: Session = Depends(get_db)
):
    await manager.connect(websocket)
    try:
        while True:
            try:
                json_data = await websocket.receive_text()
                update_data = schemas.ChatSession.parse_raw(json_data) 
                                
                # Update chat session
                try:
                    print("Updating chat session")
                    session_service(db).update_chat_session(store_slug, session_slug, update_data)
                    print("ending chat session")
                except Exception as e:
                    print(f"Error updating chat session: {e}")

                # Send personal message
                try:
                    message = update_data.chats[0].message  # Assuming your schema structure
                    await manager.send_personal_message(update_data.dict()['chats'], websocket)
                except Exception as e:
                    print(f"Error sending personal message: {e}")

                # Handle AI response in a separate task                
                asyncio.create_task(handle_ai_response(message, session_slug, db, store_slug, websocket))
            except json.JSONDecodeError:
                await websocket.send_text("Error: Invalid JSON format")
            except KeyError:
                await websocket.send_text("Error: Required data missing in JSON")
            except Exception as e:
                print(f"Unexpected error: {e}")
                break  # Break the loop on unexpected errors

    except WebSocketDisconnect:
        manager.disconnect(websocket)
        await manager.broadcast(f"Bot #{session_slug} left the chat")
    finally:
        manager.disconnect(websocket)
        # await websocket.close()
    


