# Framework Imports
from fastapi import HTTPException, status
from fastapi.encoders import jsonable_encoder
from fastapi.security.oauth2 import OAuth2PasswordRequestForm

from jose import JWTError, jwt

# application imports
from auth.security import hash_password, verify_password
from auth import schemas
from auth.actions import token_action, user_action
from auth.models import RefreshToken, User
from auth.oauth import (
    create_access_token,
    create_refresh_token,
    credential_exception,
    create_magic_link_token,
    get_current_user,
    Algorithm, 
    access_secret_key
)


class UserService:
    def __init__(self, db):
        # Initializing Repositories
        self.db =  db
        self.user_repo = user_action(self.db)
        self.token_repo = token_action(self.db)

    def register(self, user: schemas.UserCreate) -> User:
        # checking if user exists.
        
        user_check = self.user_repo.get_user(user.email)
        
        # raise an Exception if user exists.
        if user_check:
            raise HTTPException(
                detail="This User has an account",
                status_code=status.HTTP_400_BAD_REQUEST,
            )

        user_data = user.model_dump()
        password = user_data.get("password")
        if password:
            user_data["password"] = hash_password(password)
        user_data["is_verified"] = True

        # creating new user (no email verification flow)
        return self.user_repo.create(schemas.UserCreate(**user_data))

    def login(self, user: OAuth2PasswordRequestForm) -> schemas.LoginResponse:
        # check if user exists.
        user_check = self.user_repo.get_user(user.username)
        # raise exception if there is no user
        if not user_check:
            raise HTTPException(
                detail="User does not exist", status_code=status.HTTP_400_BAD_REQUEST
            )
        # verify that the password is correct.
        pass_hash_check = verify_password(user_check.password, user.password)
        # raise credential error
        if not pass_hash_check:
            credential_exception()
        # create Access and Refresh Token
        tokenizer= {"id": user_check.id, "email": user_check.email}
        access_token = create_access_token(tokenizer)
        refresh_token = create_refresh_token(tokenizer)
        # check if there is a previously existing refresh token
        token_check = self.token_repo.get_token(user_check.id)
        # if token update token column
        if token_check:
            token_check.token = refresh_token
            self.token_repo.update_token(token_check)
        else:
            # create new token data
            self.token_repo.create_token(refresh_token, user_check.id)

        # validating data via the DTO
        refresh_token_ = {"token": refresh_token, "header": "Refresh-Tok"}
        login_resp = schemas.LoginResponse(
            data=user_check,
            refresh_token=refresh_token_,
        )
        # DTO response
        resp = {
            "message": "Login Successful",
            "data": login_resp,
            "access_token": access_token,
            "token_type": "bearer",
            "status": status.HTTP_200_OK,
        }
        return resp
    
    def generate_magic_link_token(self, user_email: str) -> str:
        # check if user exists.
        user_check = self.user_repo.get_user(user_email)
        
        # raise exception if there is no user
        if not user_check:
            raise HTTPException(
                detail="User does not exist", status_code=status.HTTP_400_BAD_REQUEST
            )

        # tokenizer= {"id": user_check.id, "email": user_check.email}
        tokenizer= {"email": user_check.email}
        # Create a token (could be a simple JWT or a secure random string)
        token = create_magic_link_token(tokenizer)
        return token
    
    def validate_magic_link_and_login(self, token: str) -> schemas.LoginResponse:
        # Decode the token and get the user's email
        try:
            payload = jwt.decode(token, access_secret_key, algorithms=[Algorithm])
            user_email = payload.get("email")
            if user_email is None:
                raise credential_exception()
        except JWTError:
            raise credential_exception()

        # Retrieve the user from the database
        user_check = self.user_repo.get_user(user_email)
        if not user_check:
            raise credential_exception()

        # Create Access and Refresh Tokens
        tokenizer = {"id": user_check.id, "email": user_check.email}
        access_token = create_access_token(tokenizer)
        refresh_token = create_refresh_token(tokenizer)

        # Update or create the refresh token in the repository
        token_check = self.token_repo.get_token(user_check.id)
        if token_check:
            token_check.token = refresh_token
            self.token_repo.update_token(token_check)
        else:
            self.token_repo.create_token(refresh_token, user_check.id)

        # Prepare the response
        refresh_token_data = {"token": refresh_token, "header": "Refresh-Tok"}
        login_resp = schemas.LoginResponse(
            data=user_check,
            refresh_token=refresh_token_data,
        )
        resp = {
            "message": "Login Successful",
            "data": login_resp,
            "access_token": access_token,
            "token_type": "bearer",
            "status": status.HTTP_200_OK,
        }
        return resp
    

    def update_user(self, update_user: schemas.UserUpdate, user: User) -> User:
        # update user
        update_user_dict = update_user.model_dump(exclude_unset=True)

        for key, value in update_user_dict.items():
            setattr(user, key, value)

        return self.user_repo.update(user)

    def delete(self, user: User) -> bool:
        # delete user
        return self.user_repo.delete(user)

    def change_password(self, user: User, password_data: schemas.ChangePassword):
        # verify oldpassword is saved in the DB
        password_check = verify_password(user.password, password_data.old_password)
        # if not True raise Exception
        if not password_check:
            raise HTTPException(
                detail="Old Password does not corelate.",
                status_code=status.HTTP_400_BAD_REQUEST,
            )
        # hash new password
        user.password = hash_password(password_data.password)
        # update user
        user = self.user_repo.update(user)
        # return user
        return {
            "message": "Password changed successfully",
            "data": user,
            "status": status.HTTP_200_OK,
        }


# Instanting the UserService class
user_service = UserService