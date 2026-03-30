from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy.dialects.postgresql import insert as pg_insert

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.models.push_token import PushToken
from app.schemas.notification import RegisterTokenRequest

router = APIRouter()


@router.post("/register-token", status_code=204)
def register_token(
    body: RegisterTokenRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    stmt = (
        pg_insert(PushToken)
        .values(user_id=current_user.id, token=body.token, platform=body.platform)
        .on_conflict_do_nothing(constraint="uq_push_token_user")
    )
    db.execute(stmt)
    db.commit()
