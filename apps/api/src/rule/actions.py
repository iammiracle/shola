from rule.models import BargainRule
from sqlalchemy.orm import Session

class BargainRuleAction():
    # store base query

    def __init__(self, db:Session ) -> None:
        self.db = db
        
    def base_query(self):
        return self.db.query(BargainRule)

    # check if bargain session exists.
    def check_bargain_rule(self, bargin_rule_id: int, store_id: int):
        return self.base_query().filter(BargainRule.store_id == store_id).filter(BargainRule.id == bargin_rule_id).first()

    # get store by id
    def get_bargain_rule(self, bargin_rule_id: int, store_id: int):
        return self.base_query().filter(BargainRule.store_id == store_id).filter(BargainRule.id == bargin_rule_id).first()

    # get stores  that user is a member of.
    def get_bargain_rules(self, store_id: int):
        return (
            self.base_query()
            .filter(BargainRule.store.has(id=store_id))
            .all()
        )

    # return bargain rule data
    def bargain_rule_data(self, bargain_rule_id: int):
        bargain_rules = (
            self.base_query()
            .filter(BargainRule.store.any(id=bargain_rule_id))
            .all()
        )
        return bargain_rules
    
    def create_bargain_rule(self, bargain_rule_create: dict):
        new_rule = BargainRule(**bargain_rule_create)
        self.db.add(new_rule)
        self.db.commit()
        self.db.refresh(new_rule)
        return new_rule
    
    def update_bargain_rule(self, rule_update: BargainRule):
        self.db.commit()
        self.db.refresh(rule_update)
        return rule_update
    
    def store_rule_count_data(self, user_id: int, store_id: int):
        store_rule = self.base_query().filter(BargainRule.store_id == store_id).all()
        
        rule_count = self.base_query().filter(BargainRule.store_id == store_id).count()
        
        return store_rule, rule_count

bargain_rule_action = BargainRuleAction