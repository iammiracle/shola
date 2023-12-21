# framework import
from fastapi import APIRouter, Depends, status, HTTPException

# application imports
from auth.models import User
from store.models import Store
from auth.oauth import get_current_user
from store import access_right
from rule import schemas
from rule.service import bargain_rule_service

from utils.db_utils import get_db
from sqlalchemy.orm import Session


# bargin rule router
bargain_rule_router = APIRouter(prefix="/api/v1/bargain/{store_slug}/rule", tags=["Bargain Rules"])


@bargain_rule_router.post(
    "/create/",
    status_code=status.HTTP_201_CREATED,
)
def create_bargain_rule(
    store_slug: str,
    create_rule: schemas.BargainRuleCreate,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = bargain_rule_service(db).create_rule(store_slug, current_user.id, create_rule)
    
    return resp


@bargain_rule_router.get(
    "s/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageListBargainRuleResp,
)
def get_bargain_rules(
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
    resp = bargain_rule_service(db).get_store_rules(current_user.id, store_slug)

    return resp

@bargain_rule_router.get(
    "/{rule_id}/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageBargainRuleResp,
)
def get_rule(
    store_slug: str,
    rule_id: int,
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
    resp = bargain_rule_service(db).get_rule(store_slug, rule_id)

    return resp

@bargain_rule_router.patch(
    "/{rule_id}/update/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageBargainRuleResp,
)
def update_bargain_rule(
    store_slug: str,
    rule_id: int,
    update_rule: schemas.BargainRuleUpdate,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = bargain_rule_service(db).update_rule(store_slug, rule_id, update_rule)

    return resp
