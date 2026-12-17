from session.models import RuleSession
from sqlalchemy.orm import Session


class SessionAction:
    # store base query

    def __init__(self, db: Session) -> None:
        self.db = db

    def base_query(self):
        return self.db.query(RuleSession)

    # check if session exists.
    def check_session(self, session_slug: str, store_id: int):
        return (
            self.base_query()
            .filter(RuleSession.store_id == store_id)
            .filter(RuleSession.slug == session_slug)
            .first()
        )

    # get store by id
    def get_session(self, session_slug: str, store_id: int):
        return (
            self.base_query()
            .filter(RuleSession.store_id == store_id)
            .filter(RuleSession.slug == session_slug)
            .first()
        )

    # get session by slug only (Socket.IO messages carry just the session slug)
    def get_session_by_slug(self, session_slug: str):
        return self.base_query().filter(RuleSession.slug == session_slug).first()

    # get stores  that user is a member of.
    def get_sessions(self, store_id: int):
        return self.base_query().filter(RuleSession.store.has(id=store_id)).all()

    # return session data
    def session_data(self, session_slug: str):
        sessions = (
            self.base_query().filter(RuleSession.store.any(slug=session_slug)).all()
        )
        return sessions

    def create_session(self, session_create: dict):
        new_session = RuleSession(**session_create)
        self.db.add(new_session)
        self.db.commit()
        self.db.refresh(new_session)
        return new_session

    def create_session_obj(self, new_session: RuleSession):
        self.db.add(new_session)
        self.db.commit()
        self.db.refresh(new_session)
        return new_session

    def update_session(self, session_update: RuleSession):
        self.db.commit()
        self.db.refresh(session_update)
        return session_update

    def store_session_count_data(self, store_id: int):
        store_session = self.base_query().filter(RuleSession.store_id == store_id).all()

        session_count = (
            self.base_query().filter(RuleSession.store_id == store_id).count()
        )

        return store_session, session_count


session_action = SessionAction
