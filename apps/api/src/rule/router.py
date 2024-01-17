# framework import
from fastapi import APIRouter, Depends, status, HTTPException

from typing import Optional

# application imports
from auth.models import User
from store.models import Store
from auth.oauth import get_current_user
from store import access_right
from rule import schemas
from rule.service import rule_service

from utils.db_utils import get_db
from sqlalchemy.orm import Session


# rule router
rule_router = APIRouter(prefix="/api/v1/bargain/{store_slug}/rule", tags=["Rules"])

# rule_router_2 = APIRouter(prefix="/api/v1/bargain/rule", tags=["Rules"])


@rule_router.post(
    "/create/",
    status_code=status.HTTP_201_CREATED,
)
def create_rule(
    store_slug: str,
    create_rule: schemas.RuleCreate,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = rule_service(db).create_rule(store_slug, current_user.id, create_rule)
    
    return resp


@rule_router.get(
    "s/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageListRuleResp,
)
def get_rules(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db:Session = Depends(get_db)
    ):
    """Get Store Rules

    Args:
        current_user (User, optional): _description_. Defaults to Depends(get_current_user): Logged in User.

    Returns:
        _type_: resp
    """
    resp = rule_service(db).get_store_rules(current_user.id, store_slug)

    return resp

@rule_router.get(
    "/{rule_slug}/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageRuleResp,
)
def get_rule(
    store_slug: str,
    rule_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    """Get Store

    Args:
        store_slug (str): slug
        current_user (User, optional): _description_. Defaults to Depends(access_right.member_of_store): Logged in Store Member

    Returns:
        _type_: resp
    """
    resp = rule_service(db).get_rule(store_slug, rule_slug)

    return resp

@rule_router.patch(
    "/{rule_slug}/update/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageRuleResp,
)
def update_rule(
    store_slug: str,
    rule_slug: str,
    update_rule: schemas.RuleUpdate,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = rule_service(db).update_rule(store_slug, rule_slug, update_rule)

    return resp


# @rule_router_2.get(
#     "s/shopify",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.MessageRuleResp,
# )
# def get_rule_based_product_store(
#     shopify_id: str, # store_id: 84859683129  slug: ecfe1ed53c544b
#     product_id: Optional[str] = None,
#     variant_id: Optional[str] = None,
#     # current_user: User = Depends(access_right.member_of_store),
#     db: Session = Depends(get_db)
# ):
#     resp = rule_service(db).get_store_rules_based_on_shopify_product(product_id, variant_id, shopify_id)

#     return resp


@rule_router.delete(
    "/{rule_slug}/delete/",
    status_code=status.HTTP_204_NO_CONTENT,
)
def rule_delete(store_slug: str, rule_slug: str, current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)):
    """Delete Storeanization

    Args:
        store_slug (str): Slug
        current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right)= Write access.

    Returns:
        _type_: 204
    """
    rule_service(db).delete_rule(store_slug, rule_slug)

    return {"status": status.HTTP_204_NO_CONTENT}