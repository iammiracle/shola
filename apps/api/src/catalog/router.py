"""Store catalog endpoints used by the merchant app to build pricing rules."""
from fastapi import APIRouter, Depends, status

from auth.models import User
from catalog.demo import get_catalog_provider
from store import access_right

catalog_router = APIRouter(prefix="/api/v1/store/{store_slug}", tags=["Catalog"])


@catalog_router.get("/products/", status_code=status.HTTP_200_OK)
def get_products(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
):
    """Products available to add to a rule (demo catalog for now)."""
    return {
        "message": "Products Returned",
        "data": get_catalog_provider().products(store_slug),
        "status": status.HTTP_200_OK,
    }


@catalog_router.get("/collections/", status_code=status.HTTP_200_OK)
def get_collections(
    store_slug: str,
    current_user: User = Depends(access_right.member_of_store),
):
    """Collections available to add to a rule."""
    return {
        "message": "Collections Returned",
        "data": get_catalog_provider().collections(store_slug),
        "status": status.HTTP_200_OK,
    }
