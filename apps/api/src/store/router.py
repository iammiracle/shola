# framework import
from fastapi import APIRouter, Depends, status, Request

# application imports
from auth.models import User
from auth.oauth import get_current_user
from store import schemas
from store.service import store_service
from store import access_right
from utils.db_utils import get_db
from sqlalchemy.orm import Session


# Store router
store_router = APIRouter(prefix="/api/v1/store", tags=["Store and Store Users"])


# @store_router.post(
#     "/create/",
#     status_code=status.HTTP_201_CREATED,
#     response_model=schemas.MessageStoreResp,
# )
# def create_store(
#     create_workspace: schemas.StoreCreate,
#     current_user: User = Depends(get_current_user),db:Session = Depends(get_db)
# ):
#     """Create Store

#     Args:
#         create_workspace (schemas.StoreCreate): data
#         current_user (User, optional): _description_. Defaults to Depends(access_right.premium_ulimited_Stores): Premium check.

#     Returns:
#         _type_: Resp
#     """
#     resp = store_service(db).create_store(current_user.id, create_workspace)

#     return resp


@store_router.get(
    "s/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageListStoreResp,
)
def get_store(current_user: User = Depends(get_current_user),db:Session = Depends(get_db)):
    """Get Stores

    Args:
        current_user (User, optional): _description_. Defaults to Depends(get_current_user): Logged in User.

    Returns:
        _type_: resp
    """
    resp = store_service(db).get_user_store(current_user.id)

    return resp


@store_router.get(
    "/{store_slug}/",
    status_code=status.HTTP_200_OK,
    response_model=schemas.MessageStoreResp,
)
def get_store(store_slug: str, current_user: User = Depends(access_right.member_of_store), db:Session = Depends(get_db)):
    """Get Store

    Args:
        store_slug (str): slug
        current_user (User, optional): _description_. Defaults to Depends(access_right.member_of_store): Logged in Store Member

    Returns:
        _type_: resp
    """
    resp = store_service(db).get_store(store_slug)

    return resp


@store_router.patch(
    "/{store_slug}/update/",
    response_model=schemas.MessageStoreResp,
    status_code=status.HTTP_200_OK,
)
def store_update(
    store_slug: str,
    update_Store: schemas.StoreUpdate,
    current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)
):
    """Store Update

    Args:
        store_slug (str): Slug
        update_Store (schemas.StoreUpdate): Data
        current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right): Loggeed in user with write access.

    Returns:
        _type_: resp
    """
    resp = store_service(db).update_store(store_slug, update_Store)

    return resp


@store_router.delete(
    "/{store_slug}/delete/",
    status_code=status.HTTP_204_NO_CONTENT,
)
def store_delete(store_slug: str, current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)):
    """Delete Storeanization

    Args:
        store_slug (str): Slug
        current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right)= Write access.

    Returns:
        _type_: 204
    """
    store_service(db).delete_store(store_slug)

    return {"status": status.HTTP_204_NO_CONTENT}


# @store_router.post(
#     "/{store_slug}/invite-link/gen/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.InviteStoreResponse,
# )
# def generate_Store_invite_link(
#     store_slug: str,
#     role_data: schemas.UpdateStoreMember,
#     request: Request,
#     current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)
# ):
    
#     """GENERATE Store LINK

#     Args:
#         store_slug (str): str
#         role_data (schemas.UpdateStoreMember): role information
#         current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right).

#     Returns:
#         _type_: resp
#     """
#     resp = store_service(db).store_link_invite(store_slug, role_data.role, request.headers.get("origin"))

#     return resp


# @store_router.post(
#     "/{store_slug}/revoke-link/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.MessageStoreResp,
# )
# def revoke_Store(store_slug: str, current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)):
#     """Revoke Store Access

#     Args:
#         store_slug (str): slug
#         current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right): Logged in user with right access.

#     Returns:
#         _type_: resp
#     """
#     resp = store_service(db).revoke_store_link(store_slug)
#     return resp


# @store_router.post(
#     "/join/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.MessageStoreMembResp,
# )
# def store_member_join(token: str, role_token: str, new_store_member: schemas.JoinStore,db:Session = Depends(get_db)):
#     """Join Store

#     Args:
#         token (str): str
#         role_token (str): role token
#         new_Store_member (schemas.JoinStore): data

#     Returns:
#         _type_: resp
#     """
#     resp = store_service(db).join_store(token, role_token, new_store_member)

#     return resp


# @store_router.get(
#     "/{store_slug}/member/{member_id}/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.MessageStoreMembResp,
# )
# def get_store_member(
#     store_slug: str, member_id: int, current_user: User = Depends(access_right.member_of_store),db:Session = Depends(get_db)
# ):
#     """Get Store  Member

#     Args:
#         store_slug (str): Slug
#         member_id (int): Member id
#         current_user (User, optional): _description_. Defaults to Depends(get_current_user): Logged in User a member of Store.

#     Returns:
#         _type_: resp
#     """
#     resp = store_service(db).get_store_member(member_id, store_slug)

#     return resp


# @store_router.get(
#     "/{store_slug}/members/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.MessageListStoreMemResp,
# )
# def get_store_members(store_slug: str, current_user: User = Depends(access_right.member_of_store),db:Session = Depends(get_db)):
#     """Get All Store Members

#     Args:
#         store_slug (str): slug
#         current_user (User, optional): _description_. Defaults to Depends(access_right.member_of_store): Logged in Member of Store.

#     Returns:
#         _type_: Resp
#     """
#     resp = store_service(db).get_all_store_member(store_slug)

#     return resp


# @store_router.patch(
#     "/{store_slug}/member/{member_id}/update/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.MessageStoreMembResp,
# )
# def update_Store_member(
#     store_slug: str,
#     member_id: int,
#     update_store_member: schemas.UpdateStoreMember,
#     current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)
# ):
#     """_summary_

#     Args:
#         store_slug (str): slug
#         member_id (int): member id
#         update_Store_member (schemas.UpdateStoreMember): role data
#         current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right).

#     Returns:
#         _type_: resp
#     """
#     resp = store_service(db).update_store_member(store_slug, member_id, update_Store_member)

#     return resp


# @store_router.delete(
#     "/{store_slug}/member/{member_id}/delete/",
#     status_code=status.HTTP_204_NO_CONTENT
# )
# def delete_workspace_member(
#     store_slug: str,
#     member_id: int,
#     current_user: User = Depends(access_right.check_admin_right),db:Session = Depends(get_db)
# ):
#     """Remove from Storeanization

#     Args:
#         store_slug (str): Slug
#         member_id (int): Member id
#         current_user (User, optional): _description_. Defaults to Depends(access_right.check_admin_right): Logged in User with right permissions.

#     Returns:
#         _type_: 204
#     """
#     store_service(db).delete_store_member(store_slug, member_id)

#     return {"status": status.HTTP_204_NO_CONTENT}


# @store_router.delete(
#     "/{store_slug}/member/leave/",
#     status_code=status.HTTP_200_OK,
#     response_model=schemas.ResponseModel,
# )
# def leave_workspace(store_slug: str, current_user: User = Depends(access_right.member_of_store),db:Session = Depends(get_db)):
#     """Leave a Workspace

#     Args:
#         store_slug (str): Store slug
#         current_user (User, optional): _description_. Defaults to Depends(access_right.member_of_store)= Logged in User with the right permission.

#     Returns:
#         _type_: _description_
#     """
#     store_service(db).leave_store(store_slug, current_user)

#     return {"status": status.HTTP_200_OK, "message": "Logged In User left Store."}

