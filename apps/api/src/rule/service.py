# Fastapi imports
from fastapi import HTTPException, status
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm.attributes import flag_modified

# application imports
from config import auth_settings
from utils.schema import RoleOptions
from utils.slugger import slug_gen
from utils.token import gen_token, retrieve_token
from auth.actions import user_action
from rule import schemas
from store.models import Store, StoreMember
from rule.models import Rule
from rule.actions import rule_action
from store.actions import store_action, store_member_action


class RuleService:
    def __init__(self,db):
        # intializing repository
        self.db = db
        self.rule_action = rule_action(self.db)
        self.store_action = store_action(self.db)
        
    def orm_call(self, rule: Rule):
        rule_ = rule.__dict__
        rule_["creator"] = rule.creator
        rule_["store"] = rule.store
        return rule_

    def create_rule(
        self, store_slug: str, user_id: int, rule_create: schemas.RuleCreate
    ) -> schemas.MessageRuleResp:
        # check store
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
        # data mapping
        rule_dict = rule_create.model_dump()
        rule_dict["slug"] = slug_gen()[:14]
        rule_dict["created_by"] = user_id
        rule_dict["store_id"] = store_check.id
        rule_dict["items"] = [rule_item.dict() for rule_item in rule_create.items]

        # create store
        rule = self.rule_action.create_rule(rule_dict)
        
        resp = {
            "message": "Rule Created Successfully",
            "data": rule,
            "status": status.HTTP_201_CREATED,
        }

        return resp
    
    def update_rule(
        self, slug: str, rule_slug: str, update_rule: schemas.RuleUpdate
    ) -> schemas.MessageRuleResp:
        # check store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        rule = self.rule_action.get_rule(rule_slug, store.id)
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
            
        # Replace existing 'items' with new items
        if update_rule.items is not None:  # Check if there are items to update
            rule.items = [item.dict() for item in update_rule.items]
            flag_modified(rule, "items")  # Notify SQLAlchemy that 'items' has been "mutated"
            
        # if update_rule.items:
        #     items_serialized = [item.dict() for item in update_rule.items]        
            
        #     if rule.items is None:
        #         rule.items = []
        #     rule.items.extend(items_serialized)
            
        #     flag_modified(rule, "items")
            
        rule = self.rule_action.update_rule(rule)
        # orm call
        rule_ = self.orm_call(rule)
        resp = {
            "message": "Rule Updated Successfully",
            "data": rule_,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_store_rules(self, user_id: int, store_slug: str) -> schemas.MessageListRuleResp:
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
            
        # all rules that belong to a store
        store_rules, _ = self.rule_action.store_rule_count_data(user_id, store_check.id)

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
    
    def get_store_rules_based_on_shopify_product(self, product_id: str, variant_id: str, shopify_store_id: str) -> schemas.MessageListRuleResp:
        store_check = self.store_action.get_shopify_store(shopify_store_id)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
            
        rule = self.rule_action.get_rule_by_product(product_id, variant_id, store_check.id)
        if not rule:
            raise HTTPException(
                detail="Rule does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        resp = {
            "message": "Store Rules Retrieved Successfully",
            "data": rule[0] if rule else [],
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_rule(self, store_slug: str, rule_slug: int) -> schemas.MessageRuleResp:
        # chek for store
        store = self.store_action.get_store(store_slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        rule = self.rule_action.get_rule(rule_slug, store.id)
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
    
    def delete_rule(self, slug: str, rule_slug: str):
        # check store
        store = self.store_action.get_store(slug)
        
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        rule = self.rule_action.get_rule(rule_slug, store.id)
        if not rule:
            raise HTTPException(
                detail="Rule does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        # delete rule
        self.rule_action.delete_rule(rule)
    
rule_service = RuleService