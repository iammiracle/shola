# Fastapi imports
from fastapi import HTTPException, status
from fastapi.encoders import jsonable_encoder

# application imports
from config import auth_settings
from utils.schema import RoleOptions
from fastapi.responses import RedirectResponse
from utils.slugger import slug_gen
from utils.token import gen_token, retrieve_token
from auth.actions import user_action
from store import schemas
from store.models import Store, StoreMember
from store.actions import store_action, store_member_action
import enum
import json
from scripts.redis import RedisClient

class StoreService:
    def __init__(self,db):
        # intializing repository
        self.db = db
        self.store_action = store_action(self.db)
        self.store_member_action = store_member_action(self.db)

    # orm call store
    def orm_call(self, store: Store):
        store_ = store.__dict__
        store_["creator"] = store.creator
        store_["members"] = store.store_member
        return store_

    # orm call store member
    def member_orm_call(self, store_member: StoreMember):
        store_member_ = jsonable_encoder(store_member)
        store_member_["store"] = store_member.store
        store_member_["user"] = store_member.member
        return store_member_

    def create_store(
        self, user_id: int, store_create: schemas.StoreCreate
    ) -> schemas.MessageStoreResp:
        # check store
        if isinstance(store_create, dict):
            store_check = self.store_action.check_store(store_create.get('name'))
        else:
            store_check = self.store_action.check_store(store_create.name)
            
        if store_check:
            raise HTTPException(
                detail="Store exist", status_code=status.HTTP_409_CONFLICT
            )
        # data mapping
        if isinstance(store_create, dict):
            store_dict = store_create
        else:
            store_dict = store_create.model_dump()
            
        store_dict["slug"] = slug_gen()[:14]
        store_dict["created_by"] = user_id
        
        # create store
        store = self.store_action.create_store(store_dict)
        # store member data mapping
        store_member_dict = {
            "store_id": store.id,
            "member_id": user_id,
            "role": RoleOptions.admin.value,
        }        
        # create store member
        self.store_member_action.create_store_member(store_member_dict)
        # store orm member
        store = self.orm_call(store)
        
        resp = {
            "message": "Store Created Successfully",
            "data": store,
            "status": status.HTTP_201_CREATED,
        }

        return resp
    
    def create_shopify_store(
        self, user_id: int, store_create: schemas.StoreCreate
    ) -> schemas.MessageStoreResp:
        # check store
        if isinstance(store_create, dict):
            store_check = self.store_action.check_store(store_create.get('name'))
        else:
            store_check = self.store_action.check_store(store_create.name)
            
        if store_check:
            raise HTTPException(
                detail="Store exist", status_code=status.HTTP_409_CONFLICT
            )

        # data mapping
        if isinstance(store_create, dict):
            store_dict = store_create
        else:
            store_dict = store_create.model_dump()
            
        store_dict["slug"] = slug_gen()[:14]
        store_dict["created_by"] = user_id
        
        # create store
        store = self.store_action.create_store(store_dict)
        # store member data mapping
        store_member_dict = {
            "store_id": store.id,
            "member_id": user_id,
            "role": RoleOptions.admin.value,
        }
        # create store member
        self.store_member_action.create_store_member(store_member_dict)
        # store orm member
        store = self.orm_call(store)
        
        return store

    def get_store(self, slug: str) -> schemas.MessageStoreResp:
        # chek for store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        # orm call
        store_ = self.orm_call(store)
        resp = {
            "message": "Store Returned",
            "data": store_,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_inactive_store(self, slug: str) -> schemas.MessageStoreResp:
        # chek for store
        store = self.store_action.get_inactive_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        # orm call
        store_ = self.orm_call(store)
        resp = {
            "message": "Store Returned",
            "data": store_,
            "status": status.HTTP_200_OK,
        }
        return resp


    def get_shopify_store(self, shopify_store_id: str) -> schemas.MessageStoreResp:
        # chek for store
        store = self.store_action.get_shopify_store(shopify_store_id)
        if store:
            store = self.orm_call(store)
            return store
        else:
            return False
        
    def get_shopify_store_by_url(self, shop_url: str) -> schemas.MessageStoreResp:
        # chek for store
        store = self.store_action.get_shopify_store_by_url(shop_url)
        if store:
            store = self.orm_call(store)
            return store
        else:
            return False


    def get_user_store(self, user_id: int) -> schemas.MessageListStoreResp:
        # all stores a user belongs too
        redis_key = f"user_{user_id}_stores"
        redis = RedisClient()
        cached_data = redis.get_data(redis_key)
        if cached_data:
            stores = cached_data
        else:
            user_stores, _ = self.store_action.user_store_count_data(user_id)
            # if not Org raise HTTPException
            if not user_stores:
                raise HTTPException(
                    detail="User Does not have Stores",
                    status_code=status.HTTP_404_NOT_FOUND,
                )

            # ORM call
            stores = []
            for user_store in user_stores:
                store_data = user_store.__dict__.copy()  # Make a copy of the dictionary
                for key, value in store_data.items():
                    if isinstance(value, enum.Enum):
                        store_data[key] = value.value  # "shopify", not "StoreType.SHOPIFY"
                    elif not isinstance(value, str):
                        store_data[key] = str(value)

                # Remove unnecessary attributes or manipulate them if needed
                store_data.pop('_sa_instance_state', None)  # Remove SQLAlchemy state
                stores.append(store_data)

            stores_json = json.dumps(stores)
            redis.set_data(redis_key, stores_json)
            
        resp = {
            "message": "User Stores retrieved successfully",
            "data": stores,
            "status": status.HTTP_200_OK,
        }
        return resp

     


    def activate_store(self, slug: str, update_store: schemas.ActivateStore) -> schemas.MessageStoreResp:
        # check store
        store = self.store_action.get_inactive_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        # update Store
        store_update_ = update_store.model_dump(exclude_unset=True)
        for key, value in store_update_.items():
            setattr(store, key, value)

        store = self.store_action.update_store(store)
        # orm call
        return self.orm_call(store)
        

    def update_store(
        self, slug: str, update_store: schemas.StoreUpdate
    ) -> schemas.MessageStoreResp:
        # check store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        # update Store
        store_update_ = update_store.model_dump(exclude_unset=True)
        # update store
        for key, value in store_update_.items():
            setattr(store, key, value)

        store = self.store_action.update_store(store)
        # orm call
        store_ = self.orm_call(store)
        resp = {
            "message": "Store Updated Successfully",
            "data": store_,
            "status": status.HTTP_200_OK,
        }
        return resp

    def delete_store(self, slug: str):
        # check store
        store = self.store_action.get_store(slug)

        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        # delete store
        self.store_action.delete_store(store)
    
    def delete_shopify_store_by_id(self, shopify_store_id: str):
        # check store
        store = self.store_action.get_shopify_store(shopify_store_id)

        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        # delete store
        self.store_action.delete_store(store)


    # raise HTTPException if not store
    def store_check(self, workspace, ):
        if not workspace:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_404_NOT_FOUND
            )

    def store_link_invite(self, slug: str, role: RoleOptions, client_host: str):
        #  check store
        store = self.store_action.get_store(slug)
        self.store_check(store)

        # generate tokens
        token = gen_token(store.slug)
        role_tok = gen_token(role)
        if store.revoke_link:
            store.revoke_link = False
            self.store_action.update_store(store)

        name = store.name.split(" ")
        name = "-".join(name)
        # generate link
        # invite_link = f"{auth_settings.frontend_url}{name}/invite/{token}/{role_tok}/mixer=invite/"
        invite_link = f"{client_host}{name}/invite/{token}/{role_tok}/mixer=invite/"
        resp = {
            "message": "Invite Link Created successfully",
            "data": invite_link,
            "status": status.HTTP_200_OK,
        }
        return resp

    def revoke_store_link(self, store_slug: str):
        # check for store
        store = self.store_action.get_store(store_slug)
        self.store_check(store)
        # revoke link
        store.revoke_link = True
        # store update
        self.store_action.update_store(store)
        # orm call
        store_ = self.orm_call(store)

        resp = {
            "message": "Store revoked successfully",
            "data": store_,
            "status": status.HTTP_200_OK,
        }
        return resp

    # member store check
    def get_store_member_check(self, id: int, store_id: int):
        return self.store_member_action.get_store_member(store_id, id)

    # raise Exception if not a member
    def store_member_check(self, store_member):
        if not store_member:
            raise HTTPException(
                detail="User is not a member of the workspace",
                status_code=status.HTTP_404_NOT_FOUND,
            )

    # raise Exception if aleady a member
    def store_member_check_(self, store_member):
        if store_member:
            raise HTTPException(
                detail="User is a member of the workspace",
                status_code=status.HTTP_404_NOT_FOUND,
            )

    def join_store(
        self, token: str, role_token: str, join_workspace: schemas.JoinStore
    ) -> schemas.MessageStoreMembResp:
        token_data = retrieve_token(token)
        role_tok_data = retrieve_token(role_token)
        # if not token_data raise Exception
        if not token_data:
            raise HTTPException(
                detail="Token invalid", status_code=status.HTTP_409_CONFLICT
            )
        # if not role_tok_data specify role to member
        if not role_tok_data:
            role_tok_data = RoleOptions.member

        # check if store exists.
        store_check = self.store_action.get_store(token_data)

        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_404_NOT_FOUND
            )
        # check if store link is revoked
        if store_check.revoke_link is True:
            raise HTTPException(
                detail="Link for Invitation has been revoked",
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        # check if invited email belongs to a user
        user_check = user_action(self.db).get_user(join_workspace.email)
        # raise Exception if no User
        if not user_check:
            raise HTTPException(
                detail="No account for this detail",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        # check if user is a member of the store
        store_mem_check = self.store_member_action.get_store_member_by_user_id(
            store_check.id, user_check.id
        )
        self.store_member_check_(store_mem_check)
        # data mapping
        store_member_data = {
            "member_id": user_check.id,
            "role": role_tok_data,
            "store_id": store_check.id,
        }
        # create store member
        store_member = self.store_member_action.create_store_member(store_member_data)
        # orm call
        store_member_ = self.member_orm_call(store_member)
        resp = {
            "message": "User Joined Store",
            "data": store_member_,
            "status": status.HTTP_201_CREATED,
        }

        return resp

    def get_store_member(self, id: int, store_slug: str) -> schemas.MessageStoreMembResp:
        # get Store
        store = self.store_action.get_store(store_slug)
        self.store_check(store)
        # check Store Member
        store_member_check = self.get_store_member_check(id, store.id)
        self.store_member_check(store_member_check)
        # orm call
        store_member = self.member_orm_call(store_member_check)
        resp = {
            "message": "Store Member Retrieved Successfully",
            "data": store_member,
            "status": status.HTTP_200_OK,
        }

        return resp

    def get_all_store_member(self, store_slug: str) -> schemas.MessageListStoreResp:
        # check store
        store = self.store_action.get_store(store_slug)
        self.store_check(store)

        # check for members
        store_member_check = self.store_member_action.get_store_members(store.id)
        self.store_member_check(store_member_check)

        # orm call
        store_member_ = []
        for store_member in store_member_check:
            store_member_.append(self.member_orm_call(store_member))

        resp = {
            "message": "Store Members retrieved successfully",
            "data": store_member_,
            "status": status.HTTP_200_OK,
        }
        return resp

    def update_store_member(
        self,
        store_slug: str,
        id: int,
        role_update: schemas.UpdateStoreMember,
    ):
        # store check
        store = self.store_action.get_store(store_slug)
        self.store_check(store)
        # member check
        store_member = self.store_member_action.get_store_member(store.id, id)
        self.store_member_check(store_member)
        # Update role
        store_member.role = role_update.role
        # update store member insntance
        store_member = self.store_member_action.update_store_member(store_member)
        store_member_ = self.member_orm_call(store_member)
        resp = {
            "message": "Store Member Updated Successfully",
            "data": store_member_,
            "status": status.HTTP_200_OK,
        }

        return resp

    def delete_store_member(self, store_slug: str, user_id: int):
        # check for Store
        store = self.store_action.get_store(store_slug)
        self.store_check(store)
        # checking for store memeber
        store_member = self.store_member_action.get_store_member(store.id, user_id)
        self.store_member_check(store_member)
        # deleting the store memeber
        self.store_member_action.delete_store_member(store_member)

    def leave_store(self, store_slug: str, user_id: int):
        # check for ORg
        store = self.store_action.get_store(store_slug)
        self.store_check(store)
        # check for store_member innstance
        store_member = self.store_member_action.get_store_member_by_user_id(store.id, user_id)
        self.store_member_check(store_member)
        # deleting the instance
        self.store_member_action.delete_store_member(store_member)


store_service = StoreService