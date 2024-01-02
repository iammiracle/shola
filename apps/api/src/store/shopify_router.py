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
        # Ensure the shop URL does not include 'https://' or a trailing slash
        shop_url = shopify_store_url.url.strip('/').replace('https://', '')
        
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

        # Convert the list of scopes into a comma-separated string
        scope_string = ','.join(scopes)
        redirect_uri = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/callback" 

        # Build the permission URL
        permission_url = (
            f"https://{shop_url}/admin/oauth/authorize?"
            f"client_id={os.getenv('SHOPIFY_API_KEY')}&"
            f"scope={scope_string}&"
            f"redirect_uri={redirect_uri}&"
            f"response_type=code&"
            f"state={binascii.b2a_hex(os.urandom(15)).decode('utf-8')}:{current_user.email}"
        )
        
        print(permission_url)
    
        # shopify.Session.setup(api_key=os.getenv('SHOPIFY_API_KEY'), secret=os.getenv('SHOPIFY_SECRET_KEY'))
        
        # # shop_url = "example-store.myshopify.com"
        # state = f"{binascii.b2a_hex(os.urandom(15)).decode('utf-8')}:{current_user.email}"
        # print(state)
        # redirect_uri = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/callback" 
        # print(redirect_uri)
        # scopes = [
        #     'read_products', 
        #     'read_orders', 
        #     'write_orders', 
        #     'write_checkouts', 
        #     'read_checkouts', 
        #     'read_price_rules', 
        #     'write_price_rules',
        #     'read_discounts', 
        #     'write_discounts'
        # ]

        # session = _shopify_session(shopify_store_url.url)
        # print(session)
        # auth_url = session.create_permission_url(scopes, redirect_uri, state)
        # print(auth_url)
        
    except Exception as e:
        print(e)
        raise HTTPException(
            detail="Something went wrong, ensure you have the correct shop url",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )
            
    resp = {
            "message": "Shopify Auth URL",
            "auth_url": permission_url,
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
    shop: str, code: str, state: str, request: Request, db: Session = Depends(get_db)
):
    # print("callback url=====", request.headers.get("origin"))
    params = request.query_params
    
    current_user_id = db.query(User).filter(User.email == state.split(':')[-1]).first()
            
    if not current_user_id:
        raise HTTPException(
            detail="This User does not have an account",
            status_code=status.HTTP_400_BAD_REQUEST,
        )
        
    try:
        token_url = f"https://{shop}/admin/oauth/access_token"
        print(token_url)
        # print(params)
        # print("code", code)
        payload = {
            "client_id": os.getenv('SHOPIFY_API_KEY'),
            "client_secret": os.getenv('SHOPIFY_SECRET_KEY'),
            "code": code
        }
        
        print(payload)
        
        response = requests.post(token_url, data=payload)
        print(response.reason)
            
        # if response.ok:
        #     print("response.json()", response.json())
        #     # return response.json().get('access_token')
        # else:
        #     raise Exception(f"Failed to get access token: {response.text}")
        
        # session = _shopify_session(shop)    
        # access_token = session.request_token(params)

        # shopify.ShopifyResource.activate_session(session)
        # shop = shopify.Shop.current()
    except Exception as e:
        return {
            "message": "Something went wrong, make this request again",
            "status": status.HTTP_500_INTERNAL_SERVER_ERROR,
        }
        
    # shopify_store_vals = {
    #     'name': f"{shop.name}-{str(uuid.uuid4())[:8]}",
    #     'type': 'SHOPIFY',
    #     'store_id': shop.name,
    #     'url': shop.domain,
    #     'access_token': response.json().get('access_token'),
    #     'timezone': shop.timezone
    # }
    
    # print(shopify_store_vals)
    
    # resp = store_service(db).create_shopify_store(current_user_id.id, request.headers.get("origin"), shopify_store_vals)        
    
    # return resp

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
    product_title: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    url = store['data']['url']
    access_token = store['data']['access_token']
    products = _process_products(get_shopify_products(url, access_token), product_title)
    
    return {
        "message": "Products Returned",
        "data": products,
        "status": status.HTTP_201_CREATED,
    }
    
def get_shopify_products(shop_url, access_token):
    fields = "id,title,price,image,images,handle,variants"
    
    products = []
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    # &title={query}
    url = f"https://{shop_url}/admin/api/2023-10/products.json?limit=250&fields={fields}&published_status=published"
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
    
    
def _process_products(all_products, query):
    filtered_products = []
    for product in all_products:
        if query.lower() in product['title'].lower():
            # Extract specific fields from product and its variants
            filtered_product = {
                "id": product["id"],
                "title": product["title"],
                "handle": product["handle"],
            }
            if product.get("image"):
                filtered_product.update({
                    "image": {
                        "id": product["image"]["id"], 
                        "product_id": product["image"]["product_id"],
                        "src": product["image"]["src"],
                    }
                })
            if product.get("images"):
                filtered_product.update({
                    "images": [
                        {
                            "id": image["id"], 
                            "product_id": image["product_id"],
                            "src": image["src"],
                        } for image in product["images"]
                    ],
                })
                
            if product.get("variants"):
                filtered_product.update({
                    "variants": [
                        {
                            "id": variant["id"], 
                            "title": variant["title"],
                            "price": variant["price"],
                        } for variant in product["variants"]
                    ]
                })
            filtered_products.append(filtered_product)
    return filtered_products

@shopify_router.get(
    "/{store_slug}/collections/",
    status_code=status.HTTP_200_OK,
)
def fetch_shopify_products(
    store_slug: str,
    collection_title: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    url = store['data']['url']
    access_token = store['data']['access_token']
    collections = _process_collections(get_shopify_collections(url, access_token), collection_title)
    if collections is not None:
        for product in collections:
            print(json.dumps(product, indent=4))  # Pretty print each product
    
    return {
        "message": "Collections Returned Successfully",
        "data": collections,
        "status": status.HTTP_201_CREATED,
    }
    
    
def get_shopify_collections(shop_url, access_token):
    collections = []
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    
    # Function to fetch collections
    def fetch_collections(url, collection_type):
        nonlocal collections  # allows us to modify the 'collections' list
        while url:
            response = requests.get(url, headers=headers)
            if response.status_code == 200:
                collections.extend(response.json().get(collection_type, []))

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
                print(f"Failed to fetch {collection_type}: {response.status_code}, {response.text}")
                break  # Exit the loop in case of an error
            
    # Fetch custom collections
    custom_collections_url = f"https://{shop_url}/admin/api/2023-10/custom_collections.json?limit=250"
    fetch_collections(custom_collections_url, "custom_collections")

    # Fetch smart collections
    smart_collections_url = f"https://{shop_url}/admin/api/2023-10/smart_collections.json?limit=250"
    fetch_collections(smart_collections_url, "smart_collections")

    return collections


def _process_collections(collections, query):
    filtered_colltions = []
    for collection in collections:
        if query.lower() in collection['title'].lower():
            # Extract specific fields from product and its variants
            filtered_colltion = {
                "id": collection["id"],
                "title": collection["title"],
                "handle": collection["handle"],
            }
            filtered_colltions.append(filtered_colltion)
    return filtered_colltions