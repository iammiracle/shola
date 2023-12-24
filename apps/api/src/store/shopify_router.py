# framework import
import shopify
import binascii
import requests
import os
import json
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


@shopify_router.get(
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
    products = get_shopify_products(store['data']['url'], store['data']['access_token'])
    if products is not None:
        for product in products:
            print(json.dumps(product, indent=4))  # Pretty print each product
    
    # all_products = []

    return {
        "message": "Products Returned",
        # "data": all_products,
        "status": status.HTTP_201_CREATED,
    }
    
def get_shopify_products(shop_url, access_token):
    products = []
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    url = f"https://{shop_url}/admin/api/2023-01/products.json"
    response = requests.get(url, headers=headers)

    while url:
        response = requests.get(url, headers=headers)

        if response.status_code == 200:
            products.extend(response.json().get("products", []))

            # Check for the 'Link' header to find the next page URL
            link_header = response.headers.get('Link', None)
            next_link = None
            if link_header:
                links = link_header.split(',')
                for link in links:
                    if 'rel="next"' in link:
                        next_link = link.split(';')[0].strip('<> ')
                        break

            url = next_link  # Set URL for the next page, or None if there's no next page
        else:
            print(f"Failed to fetch products: {response.status_code}, {response.text}")
            break  # Exit the loop in case of an error

    return products
    
    
@shopify_router.get(
    "/{store_slug}/collections/",
    status_code=status.HTTP_200_OK,
    # response_model=schemas.MessageBargainRuleResp,
)
def fetch_shopify_products(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    collections = get_shopify_collections(store['data']['url'], store['data']['access_token'])
    if collections is not None:
        for product in collections:
            print(json.dumps(product, indent=4))  # Pretty print each product
    
    return {
        "message": "Collections Returned Successfully",
        # "data": all_products,
        "status": status.HTTP_201_CREATED,
    }
    
    
def get_shopify_collections(shop_url, access_token):
    collections = []
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    url = f"https://{shop_url}/admin/api/2023-01/custom_collections.json"  # or use 'smart_collections.json'

    while url:
        response = requests.get(url, headers=headers)

        if response.status_code == 200:
            collections.extend(response.json().get("custom_collections", []))  # or 'smart_collections'

            # Check for the 'Link' header to find the next page URL
            link_header = response.headers.get('Link', None)
            next_link = None
            if link_header:
                links = link_header.split(',')
                for link in links:
                    if 'rel="next"' in link:
                        next_link = link.split(';')[0].strip('<> ')
                        break

            url = next_link  # Set URL for the next page, or None if there's no next page
        else:
            print(f"Failed to fetch collections: {response.status_code}, {response.text}")
            break  # Exit the loop in case of an error

    return collections