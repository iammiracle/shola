# framework import
from fastapi import APIRouter, Depends, status, HTTPException

# application imports
from auth.models import User
from store.models import Store
from auth.oauth import get_current_user
from store import access_right
from session import schemas
from session.service import session_service

from utils.db_utils import get_db
from sqlalchemy.orm import Session


# bargin session router
session_router = APIRouter(prefix="/api/v1/bargain/{store_slug}/session", tags=["Bargain Sessions"])


@session_router.post(
    "/create/",
    status_code=status.HTTP_201_CREATED,
)
def create_session(
    store_slug: str,
    create_session: schemas.SessionCreate,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = session_service(db).create_session(store_slug, current_user.id, create_session)
    
    return resp


@session_router.get(
    "s/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageListSessionResp,
)
def get_sessions(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db:Session = Depends(get_db)
    ):
    """Get Store Sessions

    Args:
        current_user (User, optional): _description_. Defaults to Depends(get_current_user): Logged in User.

    Returns:
        _type_: resp
    """
    resp = session_service(db).get_sessions(current_user.id, store_slug)

    return resp

@session_router.get(
    "/{session_id}/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageSessionResp,
)
def get_session(
    store_slug: str,
    session_id: int,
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
    resp = session_service(db).get_session(store_slug, session_id)

    return resp

@session_router.patch(
    "/{session_id}/update/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageSessionResp,
)
def update_session(
    store_slug: str,
    session_id: int,
    update_session: schemas.SessionUpdate,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db)
):
    resp = session_service(db).update_session(store_slug, session_id, update_session)

    return resp