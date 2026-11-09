# framework import
from datetime import datetime, timedelta, timezone
import shopify
from collections import namedtuple
import re
import pytz
import hashlib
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
import urllib.parse

load_dotenv()

# Store router
shopify_router = APIRouter(prefix="/api/v1/store/shopify", tags=["Shopify Store"])

def verify_hmac_header(query_params):
    provided_hmac = query_params.get('hmac')
    
    # Sort and clean the parameters (excluding 'hmac' and 'signature')
    cleaned_params = []
    for (k, v) in sorted(query_params.items()):
        if k in ['hmac', 'signature']:
            continue
        cleaned_params.append((k, v))

    # Construct a new query string from the cleaned parameters
    new_qs = urllib.parse.urlencode(cleaned_params, safe=":/")
    
    secret_key = os.getenv('SHOPIFY_SECRET_KEY').encode('utf-8')  # shopify secret key
    hmac_digest = hmac.new(secret_key, msg=new_qs.encode('utf-8'), digestmod=hashlib.sha256).hexdigest() # Calculate the HMAC digest
    return hmac.compare_digest(hmac_digest, provided_hmac) # Compare the calculated digest with the provided HMAC

@shopify_router.get(
    "/connect/",
    status_code=status.HTTP_201_CREATED,
    # response_model=schemas.MessageShopifyStoreConnectResponse,
)
async def connect_shopify_store(
    request: Request,
    db:Session = Depends(get_db)
):

    query_params = dict(request.query_params)
        
    if verified := verify_hmac_header(query_params):
        store = store_service(db).get_shopify_store_by_url(query_params.get('shop'))
        
        if store and store['active']:
            magic_token =  user_service(db).generate_magic_link_token(store['creator'].email)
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
                f"https://{query_params.get('shop')}/admin/oauth/authorize?"
                f"client_id={os.getenv('SHOPIFY_API_KEY')}&"
                f"scope={scope_string}&"
                f"redirect_uri={redirect_uri}&"
                f"response_type=code&"
                f"state={binascii.b2a_hex(os.urandom(15)).decode('utf-8')}"
            )
            
        return RedirectResponse(url=permission_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)

    
def verify_webhook(data, hmac_header):        
    secret_key = os.getenv('SHOPIFY_SECRET_KEY').encode('utf-8') # shopify secret key
    hmac_digest = hmac.new(secret_key, data, hashlib.sha256).digest() # Calculate the HMAC digest
    genHmac = base64.b64encode(hmac_digest)
    return hmac.compare_digest(genHmac, hmac_header.encode('utf-8'))  # Compare the calculated digest with the provided HMAC
    
@shopify_router.post("/uninstall")
async def uninstall_shopify_store(request: Request, db:Session = Depends(get_db)):    
    data = await request.body()
        
    verified = verify_webhook(data, request.headers.get('x-shopify-hmac-sha256'))
            
    data_dict = json.loads(data.decode('utf-8'))
    
    if not verified:
        raise HTTPException(status_code=400, detail="Could not verify HMAC Header", headers={"X-Error": "There goes my error"})
    
    topic = request.headers.get('x-shopify-topic')
    if topic == "app/uninstalled":
        store_service(db).delete_shopify_store_by_id(shopify_store_id=data_dict.get("id"))
    elif topic == "shop/update":
        update_store_from_shop(db, data_dict)


def update_store_from_shop(db, shop: dict):
    """Keep the store's name, currency, money format and timezone in sync (port of Shola's SHOP_UPDATE).

    The negotiator formats prices with the store's currency and money format. Unlike Shola, the shop
    owner's email is not copied onto the Bargain user: it is the login identity for magic links.
    """
    store = db.query(Store).filter(Store.store_id == str(shop.get("id"))).first()
    if not store:
        return None
    for column, key in (("name", "name"), ("currency", "currency"), ("money_format", "money_format"), ("timezone", "iana_timezone")):
        if shop.get(key):
            setattr(store, column, shop[key])
    db.commit()
    return store


# Webhooks registered on install. Both are delivered to /uninstall, which dispatches on the topic.
INSTALL_WEBHOOK_TOPICS = ("app/uninstalled", "shop/update")


async def register_uninstall_webhooks(shop_url, access_token):
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token,
    }

    results = []
    for topic in INSTALL_WEBHOOK_TOPICS:
        data = {
            "webhook": {
                "topic": topic,
                "address": f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/uninstall",
                "format": "json"
            }
        }

        response = requests.post(
            f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/webhooks.json",
            json=data,
            headers=headers
        )
        results.append(response.json() if response.status_code in (200, 201) else None)

    return results[0]
    

@shopify_router.get("/callback/", status_code=status.HTTP_200_OK)
async def connect_shopify_store_callback(
    request: Request, background_tasks: BackgroundTasks, db: Session = Depends(get_db)
):
    query_params = dict(request.query_params)
        
    token_url = f"https://{query_params.get('shop')}/admin/oauth/access_token"

    payload = {
        "client_id": os.getenv('SHOPIFY_API_KEY'),
        "client_secret": os.getenv('SHOPIFY_SECRET_KEY'),
        "code": query_params.get('code')
    }
    
    if verify_hmac_header(query_params):            
        response = requests.post(token_url, data=payload)
            
        if response.ok:
            access_token = response.json().get('access_token')
                        
            await register_uninstall_webhooks(query_params.get('shop'), access_token)
                    
            if shop_details := get_shop_info(query_params.get('shop'), access_token):
                if user := await get_or_create_user(shop_details=shop_details, db=db, background_tasks=background_tasks):
                    store = await get_or_create_store(shop_details, db, user, access_token)
                    
                    if store and not store['active']:
                        billing_url = initiate_billing(store, query_params.get('shop'), access_token, store['slug'])
                        return RedirectResponse(url=billing_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
                    
                magic_token =  user_service(db).generate_magic_link_token(shop_details.get('email'))
                redirect_url = f"{auth_settings.frontend_url}/?token={magic_token}"
                return RedirectResponse(url=redirect_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
                                        
        
async def get_or_create_user(shop_details, db, background_tasks):
    shop_owner = shop_details.get('shop_owner', '').split(' ')
    first_name = shop_owner[0] if shop_owner else ''
    last_name = ' '.join(shop_owner[1:]) if len(shop_owner) > 1 else ''
    
    user = db.query(User).filter(User.email == shop_details.get('email')).first()
    
    if not user:                
        user_data = {
            'first_name': first_name,
            'last_name': last_name,
            'email': shop_details.get('email'),
            'is_verified': True
        }
        user_create = UserSchema.UserCreate.parse_raw(json.dumps(user_data))                  
        user = await user_service(db).register(user_create, background_tasks)
    return user

async def get_or_create_store(shop_details, db, user, access_token):
    shopify_store_vals = {
        'name': f"{shop_details.get('name')}",
        'type': 'SHOPIFY',
        'store_id': shop_details.get('id'),
        'url': shop_details.get('myshopify_domain'),
        'access_token': access_token,
        'timezone': shop_details.get('iana_timezone'),
        'currency': shop_details.get('currency'),
        'money_format': shop_details.get('money_format')
    }                        
    store = store_service(db).get_shopify_store(str(shop_details.get('id')))
    
    if not store:
        store = store_service(db).create_shopify_store(user.id, shopify_store_vals) 
        
    return store
        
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
    

def get_shop_billing_info(shop_url, access_token):
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token,
    }

    response = requests.get(
        f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/application_charges.json",
        headers=headers
    )
                
    if response.status_code == 200:
        return response.json()  # Contains the charge details
    else:
        return None
    

def initiate_billing(store, shopify_url, access_token, store_slug):    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }
    
    return_url = f"{os.getenv('APP_URL', 'http://127.0.0.1:8000')}/api/v1/store/shopify/{store_slug}/charge/confirm" 
        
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
def shopify_billing(
    store_slug: str,
    request: Request,
    current_user: User = Depends(access_right.member_of_store_for_billing),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_inactive_store(store_slug)  
        
    billing_url = initiate_billing(store, store['data']['url'], store['data']['access_token'], store['data']['slug'])
    return {
        "message": "Billing URL",
        "billing_url": billing_url,
        "status": status.HTTP_201_CREATED,
    }
    # return RedirectResponse(url=billing_url, status_code=status.HTTP_307_TEMPORARY_REDIRECT)
    
@shopify_router.get(
    "/{store_slug}/charge/confirm",
    status_code=status.HTTP_200_OK,
)
def confirm_shopify_billing(
    store_slug: str,
    request: Request,
    charge_id: str,
    # current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_inactive_store(store_slug)  
            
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
            magic_token =  user_service(db).generate_magic_link_token(store['data']['creator'].email)
            redirect_url = f"{auth_settings.frontend_url}/?token={magic_token}"
                
            update_store = schemas.ActivateStore.parse_raw(json.dumps({'active': True}))
            store_service(db).activate_store(store_slug, update_store)
                        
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
def fetch_shopify_collection(
    store_slug: str,
    collection_title: Optional[str] = None,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    url = store['data']['url']
    access_token = store['data']['access_token']
    collections = _process_collections(get_shopify_collections(url, access_token), collection_title)
    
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
    response_model=RuleSchema.MessagePublicRuleResp,  # public: no threshold (the floor), no creator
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


@shopify_router.get(
    "/{store_slug}/checkout/",
    status_code=status.HTTP_200_OK,
)
def fetch_shopify_checkout(
    store_slug: str,
    checkout_token: Optional[str],
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    store = store_service(db).get_store(store_slug)    
    shop_url = store['data']['url']
    access_token = store['data']['access_token']
    
    headers = {
        "Content-Type": "application/json",
        "X-Shopify-Access-Token": access_token
    }

    checkout_url = f"https://{shop_url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/checkouts/{checkout_token}.json"
    response = requests.get(checkout_url, headers=headers)
    
    if response.status_code == 200:    
        return {
            "message": "Checkout Details",
            "data": response.json()['checkout'],
            "status": status.HTTP_201_CREATED,
        }