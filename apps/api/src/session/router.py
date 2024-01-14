
import os
import traceback
from datetime import datetime, timezone, timedelta
import json
import openai
import requests
from utils.slugger import slug_gen
import asyncio
import pytz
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
from store.service import store_service
from session.service import session_service

from utils.db_utils import get_db
from sqlalchemy.orm import Session

load_dotenv()

# session router
session_router = APIRouter(prefix="/api/v1/bargain/{store_slug}/session", tags=["Sessions"])


@session_router.post(
    "/create/",
    status_code=status.HTTP_201_CREATED,
    response_model=schemas.MessageSessionResp,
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

# html = """
# <!DOCTYPE html>
# <html>
#     <head>
#         <title>Chat</title>
#     </head>
#     <body>
#         <h1>WebSocket Chat</h1>
#         <h2>Your ID: <span id="ws-id"></span></h2>
#         <form action="" onsubmit="sendMessage(event)">
#             <input type="text" id="messageText" autocomplete="off"/>
#             <button>Send</button>
#         </form>
#         <ul id='messages'>
#         </ul>
#         <script>
#             var client_id = Date.now()
#             document.querySelector("#ws-id").textContent = 19;
#             var ws_scheme = window.location.protocol === "https:" ? "wss" : "ws";
#             var ws = new WebSocket(`${ws_scheme}://${window.location.host}/api/v1/bargain/3120f3d4b77248/session/ws/43c66ba182cc49`);
#             ws.onmessage = function(event) {
#                 var messages = document.getElementById('messages')
#                 console.log(event)
#                 var message = document.createElement('li')
#                 var content = document.createTextNode(event.data)
#                 message.appendChild(content)
#                 messages.appendChild(message)
#             };
#             function sendMessage(event) {
#                 var input = document.getElementById("messageText")
#                 var messageData = {
#                     chats: [
#                         { sender: "client", message: input.value }
#                     ]
                    
#                 };
#                 ws.send(JSON.stringify(messageData))
#                 input.value = ''
#                 event.preventDefault()
#             }
#         </script>
#     </body>
# </html>
# """

# @session_router.get("/ws")
# async def get():
#     return HTMLResponse(html)

# manager = ConnectionManager()
# openai.api_key = os.getenv('OPENAI_SECRET_KEY')

# def ai_response(user_message: str) -> str:
#     try:        
#         completion = openai.chat.completions.create(
#             model="gpt-4",
#             messages=[
#                 {
#                     "role": "user",
#                     "content": user_message,
#                 },
#             ],
#         )
#         return completion.choices[0].message.content
#     except Exception as e:
#         return f"AI Error: {str(e)}"
    
# async def async_ai_response(user_message: str) -> str:
#     return await asyncio.to_thread(ai_response, user_message)
    
# async def handle_ai_response(client_message, session_slug, db, store_slug, websocket):
#     try:
#         ai_reply = await async_ai_response(client_message)
#         ai_json_reply = {'chats': [{'sender': "bot", 'message': ai_reply}]}
#         update_data = schemas.ChatSession.parse_raw(json.dumps(ai_json_reply))

#         session_service(db).update_chat_session(store_slug, session_slug, update_data)
#         await manager.broadcast(update_data.dict()['chats'][-1])
#     except Exception as e:
#         print(f"Error in handle_ai_response: {e}")

# @session_router.websocket("/ws/{session_slug}")
# async def websocket_endpoint(
#     websocket: WebSocket, 
#     store_slug: str,
#     session_slug: str,
#     db: Session = Depends(get_db)
# ):
#     await manager.connect(websocket)
#     try:
#         while True:
#             try:
#                 json_data = await websocket.receive_text()
#                 update_data = schemas.ChatSession.parse_raw(json_data) 
                                                                
#                 # Update chat session
#                 try:
#                     session_service(db).update_chat_session(store_slug, session_slug, update_data)
#                 except Exception as e:
#                     print(f"Error updating chat session: {e}")

#                 # Send personal message
#                 try:
#                     message = update_data.chats[0].message  # Assuming your schema structure
#                     await manager.send_personal_message(update_data.dict()['chats'][-1], websocket)
#                 except Exception as e:
#                     print(f"Error sending personal message: {e}")

#                 # Handle AI response in a separate task                
#                 asyncio.create_task(handle_ai_response(message, session_slug, db, store_slug, websocket))
#             except json.JSONDecodeError:
#                 await websocket.send_text("Error: Invalid JSON format")
#             except KeyError:
#                 await websocket.send_text("Error: Required data missing in JSON")
#             except Exception as e:
#                 print(f"Unexpected error: {e}")
#                 break  # Break the loop on unexpected errors

#     except WebSocketDisconnect:
#         manager.disconnect(websocket)
#         await manager.broadcast(f"Bot #{session_slug} left the chat")
#     finally:
#         manager.disconnect(websocket)
        # await websocket.close()
    

@session_router.post(
    "/{session_slug}/checkout/",
    status_code=status.HTTP_200_OK,
)
async def _shopify_checkout(
    store_slug: str,
    session_slug: str,
    checkout_session: schemas.SessionCheckout,
    # current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    checkout_data = False
        
    session_data = session_service(db).get_session(store_slug, session_slug)
        
    # store_slug: 3120f3d4b77248, session_slug: 43c66ba182cc49
        
    truce = session_data['data']['truce']        
    
    store = store_service(db).get_store(store_slug) 
    shop_url = store['data']['url']
            
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Shopify-Access-Token": store['data']['access_token']
    }
    # product_id: 8186949304543; variant_id: 44527664365791
    
    product_id_vals = await get_variant_details(shop_url, headers, variant_id=checkout_session.variant_id)
        
    if product_id_vals:    
        discount_vals = await apply_discount(store, product_id=product_id_vals.get('product_id'), truce=truce)
                
        data = {
            "checkout": {
                "discount_code": discount_vals.get('code'),
                "line_items": [
                    {
                        "variant_id": product_id_vals.get('id'), 
                        "quantity": 1,
                    }
                ]
            }
        }
        checkout_data = await get_or_create_checkout(shop_url, headers, data)
            
    return {
        "message": "Checkout Returned Successfully",
        "data": checkout_data,
        "status": status.HTTP_201_CREATED,
    }
    
async def get_product_details(shop_url, headers, product_id):
    response = requests.get(f"https://{shop_url}/admin/api/2023-10/products/{product_id}.json", headers=headers)
    
    if response.ok:
        return response.json()['product']
    raise HTTPException(status_code=404, detail="Product not found on shopify")

async def get_variant_details(shop_url, headers, variant_id):
    response = requests.get(f"https://{shop_url}/admin/api/2023-10/variants/{variant_id}.json", headers=headers)
    
    if response.ok:
        return response.json()['variant']
    raise HTTPException(status_code=404, detail="Product Variant not found on shopify")
        
    
async def get_or_create_checkout(shop_url, headers, data):
    response = requests.get(f"https://{shop_url}/admin/api/2023-10/checkouts.json", headers=headers)
    json_response = response.json()
    
    if json_response.get('checkout'):
        response = requests.put(f"https://{shop_url}/admin/api/2023-10/checkouts.json", headers=headers, json=data)
    else:
        response = requests.post(f"https://{shop_url}/admin/api/2023-10/checkouts.json", headers=headers, json=data)
        
    if response.status_code not in [200, 201]:
        raise HTTPException(status_code=400, detail="Failed to create/update checkout")
    
    # checkout_token = response.json()['checkout']['token']
    
    return response.json()['checkout']

async def apply_discount(store, product_id, truce):
    shop_url = store['data']['url']
    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": store['data']['access_token']
    }
    # product_id: 8186949304543; variant_id: 44527664365791
    if store['data']['timezone']:
        timezone = pytz.timezone(store['data']['timezone'])
    else:
        timezone = pytz.timezone("Europe/Stockholm")
        
    disc_code = slug_gen()[:10]
    
    price_rule_data = {
        "price_rule": {
            "title": f"haggle_truce_{disc_code}",
            "target_type": "line_item",
            "target_selection": "entitled",
            "allocation_method": "across",
            "value_type": "percentage",
            "value": -(truce),
            "customer_selection": "all",
            "usage_limit": 1,
            "entitled_product_ids": [product_id],
            "prerequisite_subtotal_range": {"greater_than_or_equal_to": "100.00"},
            "starts_at": datetime.now(timezone).strftime("%Y-%m-%dT%H:%M:%S%z"),
            "ends_at": (datetime.now(timezone) + timedelta(hours=1)).strftime("%Y-%m-%dT%H:%M:%S%z")
        }
    }
        
    price_rule_response = requests.post(f"https://{shop_url}/admin/api/2023-04/price_rules.json", headers=headers, json=price_rule_data)
        
    if price_rule_response.status_code in [200, 201]:
        price_rule = price_rule_response.json()["price_rule"]  
              
        discount_code_data = {
            "discount_code": {
                "code": f"haggle_truce_{disc_code}"
            }
        }

        discount_code_response = requests.post(f"https://{shop_url}/admin/api/2023-04/price_rules/{price_rule['id']}/discount_codes.json", headers=headers, json=discount_code_data)
        
        if discount_code_response.ok:
            discount_vals = discount_code_response.json()            
            return discount_vals["discount_code"]
