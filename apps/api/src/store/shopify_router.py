# framework import
from datetime import datetime, timedelta, timezone
import shopify
import pytz
import binascii
import requests
import os
from utils.slugger import slug_gen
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
        shopify.Session.setup(api_key=os.getenv('SHOPIFY_API_KEY'), secret=os.getenv('SHOPIFY_SECRET_KEY'))
        
        # shop_url = "example-store.myshopify.com"
        state = f"{binascii.b2a_hex(os.urandom(15)).decode('utf-8')}:{current_user.email}"
        redirect_uri = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/callback" 
        scopes = [
            'read_products', 
            
            'read_orders', 
            'write_orders', 
            
            'write_checkouts', 
            'read_checkouts', 
            
            'read_price_rules', 
            'write_price_rules',
             
            'read_discounts', 
            'write_discounts'
        ]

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
    shop: str, state: str, request: Request, db: Session = Depends(get_db)
):
    print("callback url=====", request.headers.get("origin"))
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
        'access_token': access_token,
        'timezone': shop.timezone
    }
    
    resp = store_service(db).create_shopify_store(current_user_id.id, request.headers.get("origin"), shopify_store_vals)        
    
    return resp

def _shopify_session(shop_url, access_token=None):
    api_version = '2023-10'
    session = shopify.Session(shop_url, api_version, access_token)
    return session


@shopify_router.get(
    "/{store_slug}/products/",
    status_code=status.HTTP_200_OK,
)
def fetch_shopify_products(
    store_slug: str,
    product_name: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    products = get_shopify_products(store['data']['url'], store['data']['access_token'], product_name)
    # if products is not None:
    #     for product in products:
    #         print(json.dumps(product, indent=4))  # Pretty print each product
    
    # all_products = []

    return {
        "message": "Products Returned",
        "data": products,
        "status": status.HTTP_201_CREATED,
    }
    
def get_shopify_products(shop_url, access_token, query):
    fields = "id,title,price,image,images,handle,variants"
    
    products = []
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    url = f"https://{shop_url}/admin/api/2023-10/products.json?limit=250&fields={fields}&title={query}"
    response = requests.get(url, headers=headers)

    while url:
        response = requests.get(url, headers=headers)

        if response.status_code == 200:
            # products.extend(response.json().get("products", []))
            products = response.json().get("products", [])
            
            filtered_products = [product for product in products if query.lower() in product['title'].lower()]
            return filtered_products

            # Check for the 'Link' header to find the next page URL
            
            # link_header = response.headers.get('Link', None)
            # next_link = None
            # if link_header:
            #     links = link_header.split(',')
            #     for link in links:
            #         if 'rel="next"' in link:
            #             next_link = link.split(';')[0].strip('<> ')
            #             break

            # url = next_link  # Set URL for the next page, or None if there's no next page
        else:
            print(f"Failed to fetch products: {response.status_code}, {response.text}")
            break  # Exit the loop in case of an error

    return products
    
    
@shopify_router.get(
    "/{store_slug}/collections/",
    status_code=status.HTTP_200_OK,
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
    url = f"https://{shop_url}/admin/api/2023-10/custom_collections.json"  # or use 'smart_collections.json'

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


@shopify_router.get(
    "/{store_slug}/checkout/",
    status_code=status.HTTP_200_OK,
)
async def _shopify_checkout(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug) 
    shop_url = store['data']['url']
    
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "X-Shopify-Access-Token": store['data']['access_token']
    }
    # product_id: 8186949304543; variant_id: 44527664365791
    discount_vals, discount_code = await apply_discount(store, product_id=8186949304543)
            
    data = {
        "checkout": {
            "discount_code": discount_vals.get('code'),
            "line_items": [
                {
                    "variant_id": 44527664365791, 
                    "quantity": 1,
                }
            ]
        }
    }
    checkout_data = await get_or_create_checkout(shop_url, headers, data)
    
    print(checkout_data)
    
    return {
        "message": "Checkout Returned Successfully",
        "data": checkout_data,
        "status": status.HTTP_201_CREATED,
    }
    
async def get_or_create_checkout(shop_url, headers, data):
    response = requests.get(f"https://{shop_url}/admin/api/2023-10/checkouts.json", headers=headers)
    json_response = response.json()
    
    if json_response.get('checkout'):
        response = requests.put(f"https://{shop_url}/admin/api/2023-10/checkouts.json", headers=headers, json=data)
    else:
        response = requests.post(f"https://{shop_url}/admin/api/2023-10/checkouts.json", headers=headers, json=data)
        print(response.json())
        
    if response.status_code not in [200, 201]:
        raise HTTPException(status_code=400, detail="Failed to create/update checkout")
    
    # checkout_token = response.json()['checkout']['token']
    
    return response.json()['checkout']

async def apply_discount(store, product_id):
    shop_url = store['data']['url']
    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": store['data']['access_token']
    }
    # product_id: 8186949304543; variant_id: 44527664365791
    if store['data']['timezone']:
        timezone = pytz.timezone(store['data']['timezone'].split(" ")[-1])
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
            "value": "-10.0",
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
            return discount_vals["discount_code"], discount_vals["discount_code"]['code']
            
    
@shopify_router.get(
    "/{store_slug}/discounts/",
    status_code=status.HTTP_200_OK,
)
def get_shopify_discount(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug) 
    apply_discount(store=store)
    
    
    return {
        "message": "Discount Returned Successfully",
        # "data": all_products,
        "status": status.HTTP_201_CREATED,
    }