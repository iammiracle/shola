# Fastapi imports
from fastapi import HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm.attributes import flag_modified

# application imports
from config import auth_settings
from utils.schema import RoleOptions
from utils.token import gen_token, retrieve_token
from auth.actions import user_action
from rule import schemas
from store.models import Store, StoreMember
from rule.models import BargainRule
from rule.actions import bargain_rule_action
from store.actions import store_action, store_member_action


class BargainRuleService:
    def __init__(self,db):
        # intializing repository
        self.db = db
        self.bargain_rule_action = bargain_rule_action(self.db)
        self.store_action = store_action(self.db)
        
    def orm_call(self, rule: BargainRule):
        rule_ = rule.__dict__
        rule_["creator"] = rule.creator
        rule_["store"] = rule.store
        return rule_

    def create_rule(
        self, store_slug: str, user_id: int, rule_create: schemas.BargainRuleCreate
    ) -> schemas.MessageBargainRuleResp:
        # check store
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
        # data mapping
        rule_dict = rule_create.model_dump()
        rule_dict["created_by"] = user_id
        rule_dict["store_id"] = store_check.id
        rule_dict["items"] = [rule_item.dict() for rule_item in rule_create.items]

        # create store
        rule = self.bargain_rule_action.create_bargain_rule(rule_dict)
        
        resp = {
            "message": "Rule Created Successfully",
            "data": rule,
            "status": status.HTTP_201_CREATED,
        }

        return resp
    
    def update_rule(
        self, slug: str, rule_id: int, update_rule: schemas.BargainRuleUpdate
    ) -> schemas.MessageBargainRuleResp:
        # check store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        rule = self.bargain_rule_action.get_bargain_rule(rule_id, store.id)
        if not rule:
            raise HTTPException(
                detail="Rule does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        # update rule
        rule_update_ = update_rule.dict(exclude={'items'}, exclude_unset=True)
        # update store
        for key, value in rule_update_.items():
            setattr(rule, key, value)
            
        if update_rule.items:
            items_serialized = [item.dict() for item in update_rule.items]        
            
            if rule.items is None:
                rule.items = []
            rule.items.extend(items_serialized)
            
            flag_modified(rule, "items")
            
        rule = self.bargain_rule_action.update_bargain_rule(rule)
        # orm call
        rule_ = self.orm_call(rule)
        resp = {
            "message": "Rule Updated Successfully",
            "data": rule_,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_store_rules(self, user_id: int, store_slug: str) -> schemas.MessageListBargainRuleResp:
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
            
        # all rules that belong to a store
        store_rules, _ = self.bargain_rule_action.store_rule_count_data(user_id, store_check.id)

        # ORM call
        rules = []
        for store_rule in store_rules:
            rules.append(self.orm_call(store_rule))

        resp = {
            "message": "Store Rules Retrieved Successfully",
            "data": rules,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_rule(self, slug: str, rule_id: int) -> schemas.MessageBargainRuleResp:
        # chek for store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        rule = self.bargain_rule_action.get_bargain_rule(rule_id, store.id)
        if not rule:
            raise HTTPException(
                detail="Rule does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        # orm call
        rule_ = self.orm_call(rule)
        resp = {
            "message": "Rule Returned",
            "data": rule_,
            "status": status.HTTP_200_OK,
        }
        return resp
    
bargain_rule_service = BargainRuleService