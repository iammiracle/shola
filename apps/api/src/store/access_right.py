# framework imports
from fastapi import Depends, HTTPException, status

# application imports
from auth.oauth import get_current_user
from store.actions import store_action
from store.actions import store_action
from store.permissions import store_perms
from utils.db_utils import get_db
from sqlalchemy.orm import Session


# Allows a User to create more than 1 stores if Premium user
def premium_ulimited_stores(current_user: dict = Depends(get_current_user),db:Session = Depends(get_db)):
    user_store = store_action(db).get_orgs_created_by_user(user_id=current_user.id)
    if user_store:
        if current_user.is_premium is False:
            if len(user_store) >= 1:
                raise HTTPException(
                    detail="Freemium Users can only create a Maximum of two Orgs",
                    status_code=status.HTTP_400_BAD_REQUEST,
                )
    return current_user


# Admin Right check.
def check_admin_right(store_slug: str, current_user: dict = Depends(get_current_user),db:Session = Depends(get_db)):
    store_perms(db).admin_right(current_user, store_slug)
    return current_user


# Check logged in user is a member of a store.
def member_of_store(store_slug: str, current_user: dict = Depends(get_current_user),db:Session = Depends(get_db)):
    store_perms(db).store_member_check(current_user, store_slug)
    return current_user