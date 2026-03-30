import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.models.maintenance import MaintenanceRequest, MaintenanceStatus
from app.models.room import Room, RoomStatus
from app.models.user import User
from app.schemas.maintenance import CreateMaintenanceRequest, UpdateStatusRequest


def _now() -> datetime:
    return datetime.now(timezone.utc)


def get_my_requests(db: Session, user_id: uuid.UUID, branch_id: uuid.UUID) -> list[MaintenanceRequest]:
    return (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.assigned_to == user_id, MaintenanceRequest.branch_id == branch_id)
        .order_by(MaintenanceRequest.created_at.desc())
        .all()
    )


def get_all(db: Session, branch_id: uuid.UUID) -> list[MaintenanceRequest]:
    return (
        db.query(MaintenanceRequest)
        .filter(MaintenanceRequest.branch_id == branch_id)
        .order_by(MaintenanceRequest.created_at.desc())
        .all()
    )


def create_request(db: Session, payload: CreateMaintenanceRequest, current_user: User) -> MaintenanceRequest:
    room = db.query(Room).filter(Room.id == payload.room_id, Room.branch_id == current_user.branch_id).first()
    if not room:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Room not found")

    req = MaintenanceRequest(
        room_id=payload.room_id,
        reported_by=current_user.id,
        category=payload.category,
        description=payload.description,
        photo_urls=payload.photo_urls,
        blocked_cleaning=payload.blocked_cleaning,
        task_id=payload.task_id,
        branch_id=current_user.branch_id,
    )
    db.add(req)

    if payload.blocked_cleaning:
        room.status = RoomStatus.out_of_order

    db.commit()
    db.refresh(req)
    return req


def update_status(db: Session, req_id: uuid.UUID, payload: UpdateStatusRequest, current_user: User) -> MaintenanceRequest:
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == req_id,
        MaintenanceRequest.branch_id == current_user.branch_id,
    ).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")

    new_status = MaintenanceStatus(payload.status)
    req.status = new_status

    if new_status == MaintenanceStatus.resolved:
        req.resolved_at = _now()
        if req.blocked_cleaning:
            room = db.get(Room, req.room_id)
            if room:
                room.status = RoomStatus.vacant_dirty

    db.commit()
    db.refresh(req)
    return req


def escalate(db: Session, req_id: uuid.UUID, note: str, current_user: User) -> MaintenanceRequest:
    req = db.query(MaintenanceRequest).filter(
        MaintenanceRequest.id == req_id,
        MaintenanceRequest.branch_id == current_user.branch_id,
    ).first()
    if not req:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Request not found")
    if req.assigned_to != current_user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Not assigned to you")

    req.is_escalated = True
    req.escalation_note = note
    req.escalated_at = _now()

    db.commit()
    db.refresh(req)
    return req
