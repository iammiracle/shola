from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from auth.models import User
from database import get_db
from session import schemas
from session.checkout import calculate_truce, get_checkout_provider
from session.service import session_service
from store import access_right
from store.service import store_service

# session router
session_router = APIRouter(
    prefix="/api/v1/bargain/{store_slug}/session", tags=["Sessions"]
)


@session_router.post(
    "/create/",
    status_code=status.HTTP_201_CREATED,
    response_model=schemas.MessageSessionResp,
)
def create_session(
    store_slug: str,
    create_session: schemas.SessionCreate,
    db: Session = Depends(get_db),
):
    session_dict = create_session.model_dump()
    return session_service(db).create_session(
        store_slug,
        session_dict["rule_slug"],
        session_dict["product_id"],
        session_dict["variant_id"],
    )


@session_router.get(
    "s/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageListSessionResp,
)
def get_sessions(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
    db: Session = Depends(get_db),
):
    """Get the store's bargain sessions (merchant-authenticated)."""
    return session_service(db).get_sessions(store_slug)


@session_router.get(
    "/{session_slug}/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageSessionResp,
)
def get_session(
    store_slug: str,
    session_slug: str,
    db: Session = Depends(get_db),
):
    """Get one shopper-facing session (no floor price)."""
    return session_service(db).get_session(store_slug, session_slug)


@session_router.patch(
    "/{session_slug}/update/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageSessionResp,
)
def update_session(
    store_slug: str,
    session_slug: str,
    update_session: schemas.SessionUpdate,
    db: Session = Depends(get_db),
):
    return session_service(db).update_chat_session(
        store_slug, session_slug, update_session
    )


@session_router.post(
    "/{session_slug}/checkout/",
    status_code=status.HTTP_200_OK,
)
async def checkout_session(
    store_slug: str,
    session_slug: str,
    checkout_session: schemas.SessionCheckout,
    db: Session = Depends(get_db),
):
    """Create (or return) the checkout for an agreed deal using the configured checkout provider.

    Only for a session with an agreed deal (409 otherwise). Calling it again returns the same checkout
    (the widget asks again after a reload) instead of creating another discount.
    """
    try:
        session = session_service(db).get_checkout_session(store_slug, session_slug)
        if session.discount_code and session.checkout_url:
            return {
                "message": "Checkout Returned Successfully",
                "data": {
                    "web_url": session.checkout_url,
                    "token": session.checkout_token,
                    "discount_code": session.discount_code,
                },
                "status": status.HTTP_201_CREATED,
            }
        variant_id = checkout_session.variant_id or session.variant_id
        discount_percent = calculate_truce(session, variant_id)
        store = store_service(db).get_store(store_slug)
        checkout_data = await get_checkout_provider().create_checkout(
            session=session,
            store=store["data"],
            variant_id=variant_id,
            discount_percent=discount_percent,
        )
        if not checkout_data or not checkout_data.get("web_url"):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Checkout Failed"
            )
        session_service(db).update_session_discount_code(
            store_slug,
            session_slug,
            schemas.SessionUpdateDiscountCode(
                discount_code=checkout_data.get("discount_code"),
                active=False,
                checkout_token=checkout_data.get("token"),
                checkout_url=checkout_data.get("web_url"),
            ),
        )
        return {
            "message": "Checkout Returned Successfully",
            "data": checkout_data,
            "status": status.HTTP_201_CREATED,
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e)
        )
