from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.auth import LoginRequest, LoginResponse, RefreshRequest, RefreshResponse, UserOut
from app.services import auth_service

router = APIRouter()


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db: Session = Depends(get_db)):
    user = auth_service.authenticate_user(db, body.email, body.password)
    tokens = auth_service.issue_tokens(db, user)
    return LoginResponse(
        user=UserOut.model_validate(user),
        token=tokens["token"],
        refresh_token=tokens["refresh_token"],
        expires_at=tokens["expires_at"],
    )


@router.post("/refresh", response_model=RefreshResponse)
def refresh(body: RefreshRequest, db: Session = Depends(get_db)):
    return auth_service.refresh_access_token(db, body.refresh_token)


@router.post("/logout", status_code=204)
def logout(body: RefreshRequest, db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    auth_service.revoke_refresh_token(db, body.refresh_token)
