# application imports
import requests
from store.models import Store, StoreMember
from sqlalchemy.orm import Session

class StoreAction():
    # store base query

    def __init__(self, db:Session ) -> None:
        self.db = db
        
    def base_query(self):
        return self.db.query(Store)

    # check if Store exists.
    def check_store(self, name: str):
        return self.base_query().filter(Store.name.ilike(name)).first()

    # get store by slug
    def get_store(self, slug: str):
        return self.base_query().filter(Store.slug == slug).first()
    
    def get_shopify_store(self, shopify_store_id: str):
        return self.base_query().filter(Store.store_id == shopify_store_id).first()
    
    def get_shopify_store_by_url(self, shop_url: str):
        return self.base_query().filter(Store.url == shop_url).first()

    # get stores  that user is a member of.
    def get_user_stores(self, user_id: int):
        return (
            self.base_query()
            .filter(Store.store_member.member_id.has(id=user_id))
            .all()
        )

    # all stores created by a user
    def get_stores_created_by_user(self, user_id: int):
        return self.base_query().filter(Store.created_by == user_id).all()

    # return store_count and data
    def user_store_count_data(self, user_id: int):
        user_store = (
            self.base_query()
            .filter(Store.store_member.any(member_id=user_id))
            .all()
        )
        store_count = (
            self.base_query()
            .filter(Store.store_member.any(member_id=user_id))
            .count()
        )
        return user_store, store_count

    # create store
    def create_store(self, store_create: dict):
        new_store = Store(**store_create)
        self.db.add(new_store)
        self.db.commit()
        self.db.refresh(new_store)
        return new_store

    # update Store
    def update_store(self, store_update: Store):
        self.db.commit()
        self.db.refresh(store_update)
        return store_update

    # delete Store
    def delete_store(self, store: Store):
        self.db.delete(store)
        self.db.commit()
        
    def register_webhook(self, store_slug: str, topic, address):
        store = self.get_store(store_slug)
        headers = {
            "Content-Type": "application/json",
            "X-Shopify-Access-Token": store.access_token,
        }
        data = {
            "webhook": {
                "topic": topic,
                "address": address,
                "format": "json"
            }
        }
        response = requests.post(
            f"https://{store.url}/admin/api/{os.getenv('SHOPIFY_API_VERSION')}/webhooks.json",
            data=data,
            headers=headers
        )
        return response


class StoreMemberAction():

    def __init__(self, db:Session) -> None:
        self.db = db
    # base query
    def base_query(self):
        return self.db.query(StoreMember)

    # get store members based on store_id and member id
    def get_store_member(self, store_id: int, id: int):
        return (
            self.base_query()
            .filter(
                StoreMember.store_id == store_id,
                StoreMember.id == id,
            )
            .first()
        )

    # get membership data based on store_id and user_id
    def get_store_member_by_user_id(self, store_id: int, user_id: int):
        return (
            self.base_query()
            .filter(
                StoreMember.store_id == store_id,
                StoreMember.member_id == user_id,
            )
            .first()
        )

    # get all store members by store_id
    def get_store_members(self, store_id: int):
        return (
            self.base_query()
            .filter(
                StoreMember.store_id == store_id,
            )
            .all()
        )

    # create store member
    def create_store_member(self, store_member: dict):
        new_store_member = StoreMember(**store_member)
        self.db.add(new_store_member)
        self.db.commit()
        self.db.refresh(new_store_member)
        return new_store_member

    # update store memeber
    def update_store_member(self, store_update):
        self.db.commit()
        self.db.refresh(store_update)
        return store_update

    # delete member
    def delete_store_member(self, store):
        self.db.delete(store)
        self.db.commit()


store_action = StoreAction
store_member_action = StoreMemberAction