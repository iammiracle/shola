# Fastapi imports
from datetime import datetime, timezone
import socket
from fastapi import HTTPException, status, WebSocket
from fastapi.encoders import jsonable_encoder
from sqlalchemy.orm.attributes import flag_modified

# application imports
from config import auth_settings
from utils.slugger import slug_gen
from utils.schema import RoleOptions
from utils.token import gen_token, retrieve_token
from auth.actions import user_action
from session import schemas
from store.models import Store, StoreMember
from session.models import RuleSession
from session.actions import session_action
from rule.actions import rule_action
from store.actions import store_action, store_member_action


class SessionService:
    def __init__(self,db):
        # intializing repository
        self.db = db
        self.session_action = session_action(self.db)
        self.store_action = store_action(self.db)
        self.rule_action = rule_action(self.db)
        
    def orm_call(self, session: RuleSession):
        _session = session.__dict__
        # _session["creator"] = session.creator
        _session["store"] = session.store
        return _session

    def create_session(
        self, store_slug: str, rule_slug: str
    ) -> schemas.MessageSessionResp:
        # check store        
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
        # data mapping

        # rule check        
        rule_check = self.rule_action.get_rule(rule_slug, store_check.id)
        if not rule_check:
            raise HTTPException(
                detail="Rule does not exist in this store", status_code=status.HTTP_409_CONFLICT
            )
            
        session_dict = {
            "rule_id": rule_check.id,
            "slug": slug_gen()[:14],
            "truce": 0,
            "store_id": store_check.id   
        }

        # create store
        session = self.session_action.create_session(session_dict)
        
        resp = {
            "message": "Session Created Successfully",
            "data": session,
            "status": status.HTTP_201_CREATED,
        }

        return resp
    
    def update_session(
        self, slug: str, session_slug: str, update_session: schemas.SessionUpdate
    ) -> schemas.MessageSessionResp:
        # check store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        session = self.session_action.get_session(session_slug, store.id)
        if not session:
            raise HTTPException(
                detail="Session does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        # update session
        session_update_ = update_session.dict(exclude={'chats'}, exclude_unset=True)
        
        # update store
        for key, value in session_update_.items():
            setattr(session, key, value)
            
        print(update_session)
        if update_session.chats:            
            chat_serialized = [{ **chat.dict() } for chat in update_session.chats]      
                            
            if session.chats is None:
                session.chats = []
            session.chats.extend(chat_serialized)
            
            flag_modified(session, "chats")
            
        # if update_session.chats:
            # chat_serialized = [
            #     {**chat.dict(), 'timestamp': datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')}
            #     for chat in update_session.chats
            # ]        
            
            # if session.chats is None:
            #     session.chats = []
            # session.chats.extend(chat_serialized)
            
            # flag_modified(session, "chats")
            
        session = self.session_action.update_session(session)
                
        # orm call
        _session = self.orm_call(session)
        resp = {
            "message": "Session Updated Successfully",
            "data": _session,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def update_chat_session(
        self, slug: str, session_slug: str, update_session: schemas.SessionUpdate
    ) -> schemas.MessageSessionResp:
        # check store
        store = self.store_action.get_store(slug)

        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        session = self.session_action.get_session(session_slug, store.id)

        if not session:
            raise HTTPException(
                detail="Session does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        # update session
        session_update_ = update_session.dict(exclude={'chats'}, exclude_unset=True)
        
        # update store
        for key, value in session_update_.items():
            setattr(session, key, value)
            
        if update_session.chats:            
            chat_serialized = [{ **chat.dict() } for chat in update_session.chats]      
                            
            if session.chats is None:
                session.chats = []
            session.chats.extend(chat_serialized)
            
            flag_modified(session, "chats")
            
        session = self.session_action.update_session(session)
                
        # orm call
        _session = self.orm_call(session)
        resp = {
            "message": "Session Updated Successfully",
            "data": _session,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_sessions(self, store_slug: str) -> schemas.MessageListSessionResp:
        
        store_check = self.store_action.get_store(store_slug)
        if not store_check:
            raise HTTPException(
                detail="Store does not exist", status_code=status.HTTP_409_CONFLICT
            )
            
        # all stores a user belongs too
        store_sessions, _ = self.session_action.store_session_count_data(store_check.id)
        
        # ORM call
        sessions = []
        for store_session in store_sessions:
            sessions.append(self.orm_call(store_session))

        resp = {
            "message": "Store Sessions Retrieved Successfully",
            "data": sessions,
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def get_session(self, slug: str, session_slug: str) -> schemas.MessageSessionResp:
        # chek for store
        store = self.store_action.get_store(slug)
        if not store:
            raise HTTPException(
                detail="Store does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )
            
        session = self.session_action.get_session(session_slug, store.id)
        if not session:
            raise HTTPException(
                detail="Session does not exists",
                status_code=status.HTTP_404_NOT_FOUND,
            )

        # orm call
        _session = self.orm_call(session)
        resp = {
            "message": "Session Returned",
            "data": _session,
            "status": status.HTTP_200_OK,
        }
        return resp
    
session_service = SessionService