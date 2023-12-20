from session.models import BargainSession
from sqlalchemy.orm import Session

class SessionAction():
    # store base query

    def __init__(self, db:Session ) -> None:
        self.db = db
        
    def base_query(self):
        return self.db.query(BargainSession)

    # check if bargain session exists.
    def check_session(self, session_id: int, store_id: int):
        return self.base_query().filter(BargainSession.store_id == store_id).filter(BargainSession.id == session_id).first()

    # get store by id
    def get_session(self, session_id: int, store_id: int):
        return self.base_query().filter(BargainSession.store_id == store_id).filter(BargainSession.id == session_id).first()

    # get stores  that user is a member of.
    def get_sessions(self, store_id: int):
        return (
            self.base_query()
            .filter(BargainSession.store.has(id=store_id))
            .all()
        )

    # return bargain session data
    def session_data(self, sesssion_id: int):
        sessions = (
            self.base_query()
            .filter(BargainSession.store.any(id=sesssion_id))
            .all()
        )
        return sessions
    
    def create_session(self, session_create: dict):
        new_session = BargainSession(**session_create)
        self.db.add(new_session)
        self.db.commit()
        self.db.refresh(new_session)
        return new_session
    
    def update_session(self, session_update: BargainSession):
        self.db.commit()
        self.db.refresh(session_update)
        return session_update
    
    def store_session_count_data(self, user_id: int, store_id: int):
        store_session = self.base_query().filter(BargainSession.store_id == store_id).all()
        
        session_count = self.base_query().filter(BargainSession.store_id == store_id).count()
        
        return store_session, session_count

session_action = SessionAction