# framework import
from datetime import datetime, timedelta, timezone
import shopify
from collections import namedtuple
import re
import pytz
import base64
import binascii
import requests
import os
from utils.slugger import slug_gen
import json
import uuid
from typing import Optional, List, Union
from fastapi import APIRouter, Depends, status, Request, HTTPException, BackgroundTasks

# application imports
from auth.models import User
from rule.service import rule_service
from store.models import Store
import hmac
import hashlib
from urllib.parse import urlencode, quote
from auth.oauth import get_current_user
from store import schemas
from auth import schemas as UserSchema
from rule import schemas as RuleSchema
from dotenv import load_dotenv
from store.service import store_service
from store import access_right
from utils.db_utils import get_db
from fastapi.responses import RedirectResponse
from sqlalchemy.orm import Session
from auth.service import user_service
from utils.token import auth_retrieve_token, auth_settings, auth_token

load_dotenv()


# Store router
shopify_router = APIRouter(prefix="/api/v1/store/shopify", tags=["Shopify Store"])

@shopify_router.post(
    "/connect/",
    status_code=status.HTTP_201_CREATED,
    response_model=schemas.MessageShopifyStoreConnectResponse,
)
async def connect_shopify_store(
    request: Request,
    shopify_store_url: schemas.ShopifyStoreConnect,
    # current_user: User = Depends(get_current_user), 
    db:Session = Depends(get_db)
):
    try:
        # Ensure the shop URL does not include 'https://' or a trailing slash example-store.myshopify.com
        shop_url = shopify_store_url.url.strip('/').replace('https://', '')
                
        store = store_service(db).get_shopify_store_by_url(shop_url)
                
        if store and store['active']:
            magic_token =  user_service(db).generate_magic_link_token(store['creator'].email)
            # await subscribe_privacy_webhooks(store['url'], store['access_token'])
            permission_url = f"{auth_settings.frontend_url}?token={magic_token}"
        else:
            scopes = [
                'read_products', 
                'write_products',
                'write_themes',
                'read_inventory',
                'read_orders', 
                'write_orders', 
                'write_draft_orders',              
                'write_price_rules',
                'read_price_rules', 
                'write_checkouts', 
                'read_checkouts', 
                'read_discounts', 
                'write_discounts'
            ]

            # Convert the list of scopes into a comma-separated string
            scope_string = ','.join(scopes)
            redirect_uri = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/callback" 
            
            origin = request.headers.get("origin")

            # Build the permission URL
            permission_url = (
                f"https://{shop_url}/admin/oauth/authorize?"
                f"client_id={os.getenv('SHOPIFY_API_KEY')}&"
                f"scope={scope_string}&"
                f"redirect_uri={redirect_uri}&"
                f"response_type=code&"
                f"state={binascii.b2a_hex(os.urandom(15)).decode('utf-8')}:{origin}"
            )
            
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


@shopify_router.get("/callback/", status_code=status.HTTP_200_OK)
async def connect_shopify_store_callback(
    shop: str, code: str, state: str, request: Request, db: Session = Depends(get_db)
):
    state = state = state.replace(" ", "+")
    pattern = r':(?!//|\d)'
                        
    state_code, frontend_origin = re.split(pattern, state)
                
    try:
        token_url = f"https://{shop}/admin/oauth/access_token"

        payload = {
            "client_id": os.getenv('SHOPIFY_API_KEY'),
            "client_secret": os.getenv('SHOPIFY_SECRET_KEY'),
            "code": code
        }
                
        response = requests.post(token_url, data=payload)
                
        frontend_origin = frontend_origin or auth_settings.frontend_url  
            
        if response.ok:
            access_token = response.json().get('access_token')
                    
            if shop_details := get_shop_info(shop, access_token):
                # subscribe_custom_webhook(shop_details.get('myshopify_domain'), access_token)
                
                shop_owner = shop_details.get('shop_owner', '').split(' ')
                first_name = shop_owner[0] if shop_owner else ''
                last_name = ' '.join(shop_owner[1:]) if len(shop_owner) > 1 else ''
                
                user = db.query(User).filter(User.email == shop_details.get('email')).first()
                
                if not user:                
                    user_data = {
                        'first_name': first_name,
                        'last_name': last_name,
                        'email': shop_details.get('email'),
                    }
                    user_create = UserSchema.UserCreate.parse_raw(json.dumps(user_data))                  
                    user = await user_service(db).register(user_create, frontend_origin, BackgroundTasks())
                                    
                if user:
                    user.is_verified = True
                    shopify_store_vals = {
                        'name': f"{shop_details.get('name')}",
                        'type': 'SHOPIFY',
                        'store_id': shop_details.get('id'),
                        'url': shop_details.get('myshopify_domain'),
                        'access_token': response.json().get('access_token'),
                        'timezone': shop_details.get('iana_timezone'),
                    }
                    print("shopify_store_vals", shopify_store_vals)
                                        
                    store = store_service(db).get_shopify_store(str(shop_details.get('id')))
                    
                    print("store", store)

                    
                    if not store:
                        store = store_service(db).create_shopify_store(user.id, frontend_origin, shopify_store_vals) 
                        
                    print("got here", store)
                                            
                                                                                                                            
                    if store and not store['active']:
                        print("billing")
                        billing_url = initiate_billing(store, shop, access_token, store['slug'], frontend_origin)
                        return RedirectResponse(url=billing_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
            magic_token =  user_service(db).generate_magic_link_token(shop_details.get('email'))
            redirect_url = f"{frontend_origin}/welcome?token={magic_token}"
            return RedirectResponse(url=redirect_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
        else:
            raise Exception(f"Failed to get access token: {response.text}")
    except Exception as e:
        print(e)
        return {
            "message": "Authorization failed. Please check your credentials and try again. If the issue persists, contact support.",
            "status": status.HTTP_401_UNAUTHORIZED,
            "retry_allowed": True,
        }


def get_shop_info(shop_url, access_token):
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }

    response = requests.get(f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/shop.json", headers=headers)

    if response.ok:
        return response.json()["shop"]
    else:
        raise Exception(f"Failed to fetch shop information: {response.status_code}, {response.text}")
    

def initiate_billing(store, shopify_url, access_token, store_slug, frontend_url):    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    
    return_url = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/{store_slug}/charge/confirm?frontend_url={frontend_url}" 
        
    # Define the details of the charge
    charge_details = {
        "application_charge": {
            "name": os.getenv('BARGAIN_PLAN_NAME'),
            "price": os.getenv('BARGAIN_PLAN_PRICE'),
            "return_url": return_url,
            "test": os.getenv('BARGAIN_TEST_CHARGE')  
        }
    }
    
    try:    
        # Create the charge
        url = f"https://{shopify_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/application_charges.json"
        response = requests.post(
            url,
            json=charge_details,
            headers=headers
        )
                        
        # Handle the response
        if response.status_code == 201:
            store['active'] = True
            charge = response.json()['application_charge']
            billing_url = charge['confirmation_url']
            return billing_url
        else:
            detail = response.json().get('errors', 'Unknown error')
            raise HTTPException(
                detail=f"Shopify billing error: {detail}",
                status_code=status.HTTP_400_BAD_REQUEST,
            )  
    except requests.RequestException as e:
        print(e)
        raise HTTPException(
            detail=f"HTTP request failed: {e}",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )        
    
    
@shopify_router.get(
    "/{store_slug}/billing/",
    status_code=status.HTTP_200_OK,
)
def set_recurring_shopify_billing(
    store_slug: str,
    request: Request,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)  
    
    origin = request.headers.get("origin") or request.headers.get("host")
    
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Store not found."
        )
          
    url = store['data']['url']
    slug = store['data']['slug']
    access_token = store['data']['access_token']
    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    
    return_url = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/{slug}/charge/confirm?frontend_url={origin}" 
        
    # Define the charge details
    post_data = {
        "application_charge": {
            "name": os.getenv('BARGAIN_PLAN_NAME'),
            "price": os.getenv('BARGAIN_PLAN_NAME'),
            "return_url": return_url,
            "test": os.getenv('BARGAIN_TEST_CHARGE')  
        }
    }
    
    try:    
        # Create the charge
        response = requests.post(
            f"https://{url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/application_charges.json",
            json=post_data,
            headers=headers
        )
        
        # Handle the response
        if response.status_code == 201:
            charge = response.json()['application_charge']
            confirmation_url = charge['confirmation_url']
            resp = {
                "message": "Shopify Billing URL",
                "confirmation_url": confirmation_url,
                "status": status.HTTP_201_CREATED,
            }
            return resp
        else:
            detail = response.json().get('errors', 'Unknown error')
            raise HTTPException(
                detail=f"Shopify billing error: {detail}",
                status_code=status.HTTP_400_BAD_REQUEST,
            )    
    except requests.RequestException as e:
        raise HTTPException(
            detail=f"HTTP request failed: {e}",
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        )         
    
    
@shopify_router.get(
    "/{store_slug}/charge/confirm",
    status_code=status.HTTP_200_OK,
)
def confirm_recurring_shopify_billing(
    store_slug: str,
    request: Request,
    charge_id: str,
    frontend_url: Optional[str] = None,
    # current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    
    if not frontend_url:
        frontend_url = auth_settings.frontend_url
    
    store = store_service(db).get_store(store_slug)  
    
    if not store:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Store not found."
        )
        
    shop_url = store['data']['url']
    access_token = store['data']['access_token']
            
    charge_details = get_charge_details(shop_url, access_token, charge_id)
        
    if charge_details and charge_details['application_charge']:
        charge_info = charge_details['application_charge']
        if charge_info['status'] == 'active':
            val = {'active': True}
            redirect_url = f"{frontend_url}/welcome?billing_activated=success"
        else:
            val = {'active': False}
            redirect_url = f"{frontend_url}/welcome?billing_activated=failed"
        update_store = schemas.StoreUpdate.parse_raw(json.dumps(val))
        store_service(db).update_store(store_slug, update_store)
                        
        return RedirectResponse(url=redirect_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
    else:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Invalid Charge ID."
        )
        
    
def get_charge_details(shop_url, access_token, charge_id):
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token,
    }

    response = requests.get(
        f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/application_charges/{charge_id}.json",
        headers=headers
    )
            
    if response.status_code == 200:
        return response.json()  # Contains the charge details
    else:
        return None


@shopify_router.get(
    "/{store_slug}/products/",
    status_code=status.HTTP_200_OK,
)
def fetch_shopify_products(
    store_slug: str,
    product_title: Optional[str] = None,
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

    url = f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/products.json?limit=250&fields={fields}&published_status=published"
    print("url", url)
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
        # if query.lower() in product['title'].lower():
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
                        "product_id": variant["product_id"],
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
    collection_title: Optional[str] = None,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    url = store['data']['url']
    access_token = store['data']['access_token']
    collections = _process_collections(get_shopify_collections(url, access_token), collection_title)
    # if collections is not None:
    #     for product in collections:
    #         print(json.dumps(product, indent=4))  # Pretty print each product
    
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
    custom_collections_url = f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/custom_collections.json?limit=250"
    fetch_collections(custom_collections_url, "custom_collections")

    # Fetch smart collections
    smart_collections_url = f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/smart_collections.json?limit=250"
    fetch_collections(smart_collections_url, "smart_collections")

    return collections


def _process_collections(collections, query):
    filtered_colltions = []
    for collection in collections:
        
        if query and query.lower() in collection['title'].lower():
            # Extract specific fields from product and its variants
            filtered_colltion = {
                "id": collection["id"],
                "title": collection["title"],
                "handle": collection["handle"],
            }
            filtered_colltions.append(filtered_colltion)
        if not query:
            filtered_colltion = {
                "id": collection["id"],
                "title": collection["title"],
                "handle": collection["handle"],
            }
            filtered_colltions.append(filtered_colltion)
            
    return filtered_colltions

@shopify_router.get(
    "/rules",
    status_code=status.HTTP_200_OK,
    response_model=RuleSchema.MessageRuleResp,
)
def get_rule_based_product_store(
    shopify_id: str, # store_id: 84859683129  slug: ecfe1ed53c544b varaint_id: 47526031786297
    product_id: Optional[str] = None,
    variant_id: Optional[str] = None,
    # current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = rule_service(db).get_store_rules_based_on_shopify_product(product_id, variant_id, shopify_id)

    return resp


# @shopify_router.post("/webhooks/data_request")
# async def user_data_request_webhook(payload: dict):
#     # Handle the data request webhook payload here
#     # Implement logic to process the customer data request
#     pass

# @shopify_router.post("/webhooks/redact")
# async def user_redact_webhook(payload: dict, db: Session = Depends(get_db)):
#     # Handle the data redaction webhook payload here
#     # Implement logic to process the customer data redaction request
#     pass
def verify_webhook(data, hmac_header):
    digest = hmac.new(os.getenv('SHOPIFY_SECRET_KEY').encode('utf-8'), data, digestmod=hashlib.sha256).digest()
    computed_hmac = base64.b64encode(digest)


@shopify_router.post("/shop-redact")
async def redact_shopify_shop(payload: dict,  request: Request, db: Session = Depends(get_db)):
    print("payload from shopify", payload)
    print("request", request)
    print("data get_data", request.get_data())
    data = request.get_data()
    verified = verify_webhook(data, request.headers.get('X-Shopify-Hmac-SHA256'))
    
    print("verified", verified)
    
    if not verified:
        pass

    # Handle the shop data redaction webhook payload here
    # Implement logic to process the shop data redaction request
    # shop_id = payload.get('shop_id')
    # shop_domain = payload.get('shop_domain')
    
    # store_service(db).delete_shopify_store_by_id(shopify_store_id=shop_id)

async def subscribe_privacy_webhooks(shop_url, access_token):
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token,
    }
        
    data = {
        "webhook": {
            "topic": "shop/redact",
            "address": os.getenv('SHOPIFY_REDACT_URL'),
            "format": "json"
        }
    }
    
    response = requests.post(
        f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/webhooks.json",
        json=data,
        headers=headers
    )
    
    print("custom webhook", response.json())
    
    if response.status_code == 200:
        return response.json()  # Contains the charge details
    else:
        return None