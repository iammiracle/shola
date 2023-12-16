# framework import
import shopify
import binascii
import os
from fastapi import APIRouter, Depends, status, Request, HTTPException

# application imports
from auth.models import User
from auth.oauth import get_current_user
from store import schemas
from dotenv import load_dotenv
from store.service import store_service
from store import access_right
from utils.db_utils import get_db
from sqlalchemy.orm import Session

load_dotenv()


# Store router
shopify_router = APIRouter(prefix="/api/v1/store/shopify", tags=["Shopify Store"])

@shopify_router.post(
    "/connect/",
    status_code=status.HTTP_201_CREATED,
    response_model=schemas.MessageShopifyStoreConnectResponse,
)
def connect_shopify_store(
    shopify_store_url: schemas.ShopifyStoreConnect,
    current_user: User = Depends(get_current_user), db:Session = Depends(get_db)
):
    try:
        print(shopify_store_url.url)
        shopify.Session.setup(api_key='REMOVED', secret='REMOVED')
        
        # shop_url = "example-store.myshopify.com"
        state = binascii.b2a_hex(os.urandom(15)).decode("utf-8")
        redirect_uri = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/callback" 
        scopes = ['read_products', 'read_orders']

        session = _shopify_session(shopify_store_url.url)
        auth_url = session.create_permission_url(scopes, redirect_uri, state)
        
    except Exception:
        raise HTTPException(
            detail="Something went wrong, ensure you have the correct shop url",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
            
    resp = {
            "message": "Shopify Auth URL",
            "auth_url": auth_url,
            "status": status.HTTP_201_CREATED,
        }
        
    return resp


@shopify_router.get(
    "/callback/",
    status_code=status.HTTP_201_CREATED,
)
def connect_shopify_store_callback(
    shop, request: Request,
    # current_user: User = Depends(get_current_user),
    db:Session = Depends(get_db)
):        
    params = request.query_params
    
    try:
        session = _shopify_session(shop)    
        access_token = session.request_token(params)
        
        shopify.ShopifyResource.activate_session(session)
        shop = shopify.Shop.current()
        
        print(shop.name, shop.domain)
        
        shopify_store_vals ={
            'name': shop.name,
            'choice': 'shopify',
            'connected_store_id': shop.name,
            'url': shop.domain,
            'access_token': access_token
        }
        
        resp = store_service(db).create_store(get_current_user.id, shopify_store_vals)
    
    except Exception:
        return {
            "message": "Something went wrong, ensure you have the correct shop url",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
        }
        
    
    return resp

def _shopify_session(shop_url, access_token=None):
    api_version = '2023-01'
    session = shopify.Session(shop_url, api_version, access_token)
    return session


    # session = shopify.Session(shop_url, api_version, access_token)
    # shopify.ShopifyResource.activate_session(session)
    
    # shop = shopify.Shop.current()
    
    # print("======", shop)
    
    # print("======", dir(shop))