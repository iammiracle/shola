# framework import
import shopify
import binascii
import os
import uuid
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
        'name': f"{shop.name}-{str(uuid.uuid4())[:8]}",
        'type': 'SHOPIFY',
        'store_id': shop.name,
        'url': shop.domain,
        'access_token': access_token
    }
    
    resp = store_service(db).create_shopify_store(current_user_id.id, shopify_store_vals)        
    
    return resp

def _shopify_session(shop_url, access_token=None):
    api_version = '2023-01'
    session = shopify.Session(shop_url, api_version, access_token)
    return session


@shopify_router.patch(
    "/{store_slug}/products/",
    status_code=status.HTTP_200_OK,
    # response_model=schemas.MessageBargainRuleResp,
)
def fetch_shopify_products(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)
    print(store['data']['url'])
    session = _shopify_session(store['data']['url'], access_token=store['data']['access_token'])
    # session = _shopify_session('https://example-store.myshopify.com', access_token='REMOVED_SHOPIFY_TOKEN')    
    shopify.ShopifyResource.activate_session(session)
    
    all_products = []
    page = 1
    limit = 250  # The maximum number of products you can fetch in one call

    while True:
        products = shopify.Product.find(8186949796063)
    #     if not products:
    #         break  # Break out of the loop if no more products are returned

    #     all_products.extend(products)
        page += 1

    # Deactivate the session after use
    shopify.ShopifyResource.clear_session()

    return {
        "message": "Rule Created Successfully",
        "data": all_products,
        "status": status.HTTP_201_CREATED,
    }