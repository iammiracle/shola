# framework imports
from fastapi import HTTPException, status

# application imports
from store.schemas import RoleOptions
from store.actions import Store, store_action, store_member_action
from auth.models import User


class StorePerms:
    def __init__(self, db) -> None:
        # intializing organization repos
        self.db =db
        self.repo = store_action(self.db)
        self.member_repo = store_member_action(self.db)

    # check if an Store Exists
    def store_check(self, store_slug: str):
        store_ = self.repo.get_store(store_slug)
        if not store_:
            raise HTTPException(
                detail="No Store with this slug",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        return store_
    
    # check if an Store Exists and skip active for billing
    def store_check_for_billing(self, store_slug: str):
        store_ = self.repo.get_inactive_store(store_slug)
        if not store_:
            raise HTTPException(
                detail="No Store with this slug",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        return store_

    # checks if a user is a Memeber of an Store
    def store_member_check(self, current_user: User, store_slug: str):
        store = self.store_check(store_slug)
        store_member = self.member_repo.get_store_member_by_user_id(store.id, current_user.id)
        if not store_member:
            raise HTTPException(
                detail="Logged in User is not a member of this Store",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        return store_member
    
    # checks if a user is a Memeber of an Store and ignore if it is in active
    def store_member_check_for_billing(self, current_user: User, store_slug: str):
        store = self.store_check_for_billing(store_slug)
        store_member = self.member_repo.get_store_member_by_user_id(store.id, current_user.id)
        if not store_member:
            raise HTTPException(
                detail="Logged in User is not a member of this Store",
                status_code=status.HTTP_404_NOT_FOUND,
            )
        return store_member

    # Checks if a user is an Admin
    def admin_right(self, current_user: User, store_slug: str):
        store_member = self.store_member_check(current_user, store_slug)
        if store_member.role != RoleOptions.admin.value:
            raise HTTPException(
                detail="Store Member is not Admin", status_code=status.HTTP_409_CONFLICT
            )


# instantiaion OrgPerms
store_perms = StorePerms