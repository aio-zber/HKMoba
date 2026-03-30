import uuid

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.room import Room


def get_rooms(db: Session, branch_id: uuid.UUID) -> list[Room]:
    return db.query(Room).filter(Room.branch_id == branch_id).order_by(Room.floor, Room.room_number).all()


def get_room(db: Session, room_id: uuid.UUID, branch_id: uuid.UUID) -> Room:
    room = db.query(Room).filter(Room.id == room_id, Room.branch_id == branch_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")
    return room
