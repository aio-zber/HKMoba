import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.inspection import Inspection, InspectionDecision
from app.models.room import RoomStatus
from app.models.user import User


def _now() -> datetime:
    return datetime.now(timezone.utc)


def get_queue(db: Session, branch_id: uuid.UUID) -> list[Inspection]:
    return (
        db.query(Inspection)
        .options(joinedload(Inspection.room))
        .filter(Inspection.branch_id == branch_id, Inspection.decision.is_(None))
        .order_by(Inspection.created_at.asc())
        .all()
    )


def get_completed(db: Session, branch_id: uuid.UUID) -> list[Inspection]:
    return (
        db.query(Inspection)
        .options(joinedload(Inspection.room))
        .filter(Inspection.branch_id == branch_id, Inspection.decision.isnot(None))
        .order_by(Inspection.inspected_at.desc())
        .all()
    )


def _get_pending_inspection(db: Session, inspection_id: uuid.UUID, branch_id: uuid.UUID) -> Inspection:
    inspection = (
        db.query(Inspection)
        .options(joinedload(Inspection.room))
        .filter(Inspection.id == inspection_id, Inspection.branch_id == branch_id)
        .first()
    )
    if not inspection:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Inspection not found")
    if inspection.decision is not None:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Inspection already decided")
    return inspection


def approve(db: Session, inspection_id: uuid.UUID, supervisor: User) -> Inspection:
    inspection = _get_pending_inspection(db, inspection_id, supervisor.branch_id)

    inspection.decision = InspectionDecision.approved
    inspection.supervisor_id = supervisor.id
    inspection.inspected_at = _now()
    inspection.room.status = RoomStatus.vacant_ready

    db.commit()
    db.refresh(inspection)
    return inspection


def reject(db: Session, inspection_id: uuid.UUID, reason: str, supervisor: User) -> Inspection:
    inspection = _get_pending_inspection(db, inspection_id, supervisor.branch_id)

    inspection.decision = InspectionDecision.rejected
    inspection.rejection_reason = reason
    inspection.supervisor_id = supervisor.id
    inspection.inspected_at = _now()
    inspection.room.status = RoomStatus.vacant_dirty

    db.commit()
    db.refresh(inspection)
    return inspection
