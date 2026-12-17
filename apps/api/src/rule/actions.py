from rule.models import Rule
from sqlalchemy.orm import Session


class RuleAction:
    # store base query

    def __init__(self, db: Session) -> None:
        self.db = db

    def base_query(self):
        return self.db.query(Rule)

    # check if session exists.
    def check_rule(self, rule_slug: str, store_id: int):
        return (
            self.base_query()
            .filter(Rule.store_id == store_id)
            .filter(Rule.slug == rule_slug)
            .first()
        )

    # get store by id
    def get_rule(self, rule_slug: str, store_id: int):
        return (
            self.base_query()
            .filter(Rule.store_id == store_id)
            .filter(Rule.slug == rule_slug)
            .first()
        )

    # get stores  that user is a member of.
    def get_rules(self, store_id: int):
        return self.base_query().filter(Rule.store.has(id=store_id)).all()

    def get_rule_by_product(self, product_id: str, variant_id: str, store_id: int):
        store_rules = self.base_query().filter(Rule.store.has(id=store_id)).all()
        rules_with_product = []
        for rule in store_rules:
            if (
                product_id in [item.get("product_id") for item in rule.items]
                and rule.active
            ):
                rules_with_product.append(rule)
        sorted_rules = sorted(
            rules_with_product, key=lambda rule: rule.date_updated, reverse=True
        )
        return sorted_rules

    def find_rule_item(self, store_id: int, product_id, variant_id=None):
        """(rule, item) for the store's most recently updated active rule covering this product.

        With a variant id the item must match it; without one the first item for the product is used.
        """
        rules = (
            self.base_query()
            .filter(Rule.store_id == store_id, Rule.active.is_(True))
            .order_by(Rule.date_updated.desc(), Rule.id.desc())
            .all()
        )
        for rule in rules:
            for item in rule.items or []:
                if str(item.get("product_id")) != str(product_id):
                    continue
                if variant_id is None or str(item.get("variant_id")) == str(variant_id):
                    return rule, item
        return None

    # return rule data
    def rule_data(self, rule_slug: str):
        rules = self.base_query().filter(Rule.store.any(id=rule_slug)).all()
        return rules

    def create_rule(self, rule_create: dict):
        new_rule = Rule(**rule_create)
        self.db.add(new_rule)
        self.db.commit()
        self.db.refresh(new_rule)
        return new_rule

    def update_rule(self, rule_update: Rule):
        self.db.commit()
        self.db.refresh(rule_update)
        return rule_update

    def store_rule_count_data(self, user_id: int, store_id: int):
        store_rule = self.base_query().filter(Rule.store_id == store_id).all()

        rule_count = self.base_query().filter(Rule.store_id == store_id).count()

        return store_rule, rule_count

    def delete_rule(self, rule: Rule):
        self.db.delete(rule)
        self.db.commit()


rule_action = RuleAction
