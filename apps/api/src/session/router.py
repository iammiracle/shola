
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
    session_dict = create_session.model_dump()
    rule_slug = session_dict['rule_slug']
    product_id = session_dict['product_id']
    variant_id = session_dict['variant_id']
    
    resp = session_service(db).create_session(store_slug, rule_slug, product_id, variant_id)
    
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
    resp = session_service(db).update_chat_session(store_slug, session_slug, update_session)
    return resp


@session_router.post(
    "/{session_slug}/checkout/",
    status_code=status.HTTP_200_OK,
)
async def _shopify_checkout(
    store_slug: str,
    session_slug: str,
    checkout_session: schemas.SessionCheckout,
    db: Session = Depends(get_db)
):
    """Shopify checkout with a one-time discount for the agreed price.

    Only for a session with an agreed deal (409 otherwise). Calling it again returns the same checkout
    (the widget asks again after a reload) instead of creating another discount.
    """
    try:
        session = session_service(db).get_checkout_session(store_slug, session_slug)
        if session.discount_code and session.checkout_url:
            return {
                "message": "Checkout Returned Successfully",
                "data": {"web_url": session.checkout_url, "token": session.checkout_token,
                         "discount_code": session.discount_code},
                "status": status.HTTP_201_CREATED,
            }
        truce = calculate_truce(checkout_session, session)
        store = store_service(db).get_store(store_slug)
        headers = {
            "Content-Type": "application/json",
            "Accept": "application/json",
            "X-Shopify-Access-Token": store['data']['access_token']
        }
        variant_id = checkout_session.variant_id or session.variant_id
        product_id_vals = await get_variant_details(store['data']['url'], headers, variant_id=variant_id)

        if product_id_vals:
            discount_vals = await apply_discount(store, product_id=product_id_vals.get('product_id'), truce=truce)
            if discount_vals:
                checkout_data = await create_checkout(store['data']['url'], headers, discount_vals, product_id_vals)
                update_session_discount = schemas.SessionUpdateDiscountCode(
                    discount_code=discount_vals.get('code'), active=False,
                    checkout_token=checkout_data.get('token'), checkout_url=checkout_data.get('web_url'),
                )
                session_service(db).update_session_discount_code(store_slug, session_slug, update_session_discount)
                return {
                    "message": "Checkout Returned Successfully",
                    "data": checkout_data,
                    "status": status.HTTP_201_CREATED,
                }

        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Checkout Failed")

    except HTTPException:
        raise  # keep 404 (unknown store/session), 409 (no deal), 400, ... instead of turning them into 500
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


def calculate_truce(checkout_session, session):
    """Discount in percent off the variant's list price that brings it down to the agreed price."""
    variant_id = str(checkout_session.variant_id or session.variant_id or "")
    items = [x for x in (session.rule.items or []) if str(x.get('variant_id')) == variant_id]
    if (checkout_session.variant_id and session.variant_id and str(session.variant_id) != variant_id) or not items or not items[-1].get('price'):
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="This variant is not part of the deal")
    price = items[-1].get('price')
    return ((price - session.truce) / price) * 100


async def create_checkout(shop_url, headers, discount_vals, product_id_vals):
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
    return await get_or_create_checkout(shop_url, headers, data)
    
async def get_product_details(shop_url, headers, product_id):
    response = requests.get(f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/products/{product_id}.json", headers=headers)
    
    if response.ok:
        return response.json()['product']
    raise HTTPException(status_code=404, detail="Product not found on shopify")

async def get_variant_details(shop_url, headers, variant_id):
    response = requests.get(f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/variants/{variant_id}.json", headers=headers)
    
    if response.ok:
        return response.json()['variant']
    raise HTTPException(status_code=404, detail="Product Variant not found on shopify")
        
    
async def get_or_create_checkout(shop_url, headers, data):
    response = requests.post(f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/checkouts.json", headers=headers, json=data)
                
    if response.status_code not in [200, 201]:
        raise HTTPException(status_code=400, detail="Failed to create/update checkout")
        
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
            "title": f"bargain_deal_{disc_code}",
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
                "code": f"bargain_deal_{disc_code}"
            }
        }

        discount_code_response = requests.post(f"https://{shop_url}/admin/api/2023-04/price_rules/{price_rule['id']}/discount_codes.json", headers=headers, json=discount_code_data)
        
        if discount_code_response.ok:
            discount_vals = discount_code_response.json()            
            return discount_vals["discount_code"]
    return False
