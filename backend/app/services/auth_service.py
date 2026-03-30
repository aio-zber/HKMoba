import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.user import User, RefreshToken
from app.core.security import (
    verify_password,
    create_access_token,
    create_refresh_token,
    decode_token,
)


def authenticate_user(db: Session, email: str, password: str) -> User:
    user = db.query(User).filter(User.email == email.lower()).first()
    if not user or not verify_password(password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )
    if not user.is_active:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Account is inactive")
    return user


def issue_tokens(db: Session, user: User) -> dict:
    """Create and persist a refresh token; return token dict for response."""
    access_token, expires_at = create_access_token(user.id, user.role, user.branch_id)
    refresh_token_str, jti, expires_dt = create_refresh_token(user.id)

    record = RefreshToken(jti=jti, user_id=user.id, expires_at=expires_dt)
    db.add(record)
    db.commit()

    return {
        "token": access_token,
        "refresh_token": refresh_token_str,
        "expires_at": expires_at,
    }


def refresh_access_token(db: Session, refresh_token_str: str) -> dict:
    payload = decode_token(refresh_token_str)
    if payload is None or payload.get("type") != "refresh":
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    try:
        jti = uuid.UUID(payload["jti"])
        user_id = uuid.UUID(payload["sub"])
    except (KeyError, ValueError):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid refresh token")

    record = db.get(RefreshToken, jti)
    if record is None:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token revoked or expired")

    now = datetime.now(timezone.utc)
    token_exp = record.expires_at
    if hasattr(token_exp, "tzinfo") and token_exp.tzinfo is None:
        token_exp = token_exp.replace(tzinfo=timezone.utc)
    if now > token_exp:
        db.delete(record)
        db.commit()
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Refresh token expired")

    user = db.get(User, user_id)
    if user is None or not user.is_active:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found or inactive")

    access_token, expires_at = create_access_token(user.id, user.role, user.branch_id)
    return {"token": access_token, "expires_at": expires_at}


def revoke_refresh_token(db: Session, refresh_token_str: str) -> None:
    payload = decode_token(refresh_token_str)
    if payload is None or payload.get("type") != "refresh":
        return  # silently ignore bad tokens on logout
    try:
        jti = uuid.UUID(payload["jti"])
    except (KeyError, ValueError):
        return
    record = db.get(RefreshToken, jti)
    if record:
        db.delete(record)
        db.commit()
