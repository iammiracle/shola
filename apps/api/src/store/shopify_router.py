# framework import
import shopify
import binascii
import os
from fastapi import APIRouter, Depends, status, Request, HTTPException

# application imports
from auth.models import User
import hmac
import hashlib
from urllib.parse import urlencode, quote
from auth.oauth import get_current_user
from store import schemas
from dotenv import load_dotenv
from store.service import store_service
from store import access_right
from utils.db_utils import get_db
from sqlalchemy.orm import Session
from utils.token import auth_retrieve_token, auth_settings, auth_token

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
        shopify.Session.setup(api_key='REMOVED', secret='REMOVED')
        
        # shop_url = "example-store.myshopify.com"
        state = f"{binascii.b2a_hex(os.urandom(15)).decode('utf-8')}:{current_user.email}"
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

def generate_hmac(params, secret):
    sorted_params = sorted(params.items())
    encoded_params = urlencode(sorted_params, quote_via=quote)
    return hmac.new(
        secret.encode('utf-8'),
        encoded_params.encode('utf-8'),
        hashlib.sha256
    ).hexdigest()

@shopify_router.get("/callback/", status_code=status.HTTP_200_OK)
def connect_shopify_store_callback(
    shop: str, code: str, hmac: str, state: str, timestamp: str, request: Request, db: Session = Depends(get_db)
):
    params = request.query_params
    
    current_user_id = db.query(User).filter(User.email == state.split(':')[-1]).first()
            
    if not current_user_id:
        raise HTTPException(
            detail="This User does not have an account",
            status_code=status.HTTP_400_BAD_REQUEST,
        )
        
    try:
        session = _shopify_session(shop)    
        access_token = session.request_token(params)

        shopify.ShopifyResource.activate_session(session)
        shop = shopify.Shop.current()
    except Exception as e:
        return {
            "message": "Something went wrong, make this request again",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
        }
        
    shopify_store_vals = {
        'name': shop.name,
        'type': 'SHOPIFY',
        'store_id': shop.name,
        'url': shop.domain,
        'access_token': access_token
    }
    
    resp = store_service(db).create_store(current_user_id.id, shopify_store_vals)
    
    
    if resp.get('status') in [200, 201]:
        return {
            "message": resp.get('message'),
            "auth_url": f"{auth_settings.frontend_url}/welcome?store-created=success",
            "status": status.HTTP_201_CREATED,
        }
    else:
        return {
            "message": resp.get('detail'),
            "auth_url": f"{auth_settings.frontend_url}/welcome?store-created=fail",
            "status": status.HTTP_409_CONFLICT,
        }
        

def _shopify_session(shop_url, access_token=None):
    api_version = '2023-01'
    session = shopify.Session(shop_url, api_version, access_token)
    return session
