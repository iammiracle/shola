# framework imports
from fastapi import Depends, HTTPException, status

# application imports
from auth.oauth import get_current_user
from store.actions import store_action
from store.actions import store_action
from store.permissions import store_perms
from utils.db_utils import get_db
from sqlalchemy.orm import Session



# Admin Right check.
def check_admin_right(store_slug: str, current_user: dict = Depends(get_current_user),db:Session = Depends(get_db)):
    store_perms(db).admin_right(current_user, store_slug)
    return current_user


# Check logged in user is a member of a store.
def member_of_store(store_slug: str, current_user: dict = Depends(get_current_user),db:Session = Depends(get_db)):
    store_perms(db).store_member_check(current_user, store_slug)
    return current_user


# Check logged in user is a member of a store.
def member_of_store_for_billing(store_slug: str, current_user: dict = Depends(get_current_user),db:Session = Depends(get_db)):
    store_perms(db).store_member_check_for_billing(current_user, store_slug)
    return current_user