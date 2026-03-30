import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, get_current_user
from app.models.user import User
from app.schemas.room import RoomOut
from app.services import room_service

router = APIRouter()


def _wrap(data):
    return {"data": data, "success": True}


@router.get("")
def get_rooms(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    rooms = room_service.get_rooms(db, current_user.branch_id)
    return _wrap([RoomOut.model_validate(r) for r in rooms])


@router.get("/{room_id}")
def get_room(room_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    room = room_service.get_room(db, room_id, current_user.branch_id)
    return _wrap(RoomOut.model_validate(room))
