import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_role
from app.models.user import User, UserRole
from app.schemas.inspection import InspectionOut, RejectRequest
from app.services import inspection_service

router = APIRouter()

_supervisor_only = require_role(UserRole.supervisor)


def _wrap(data):
    return {"data": data, "success": True}


@router.get("/queue")
def get_queue(db: Session = Depends(get_db), current_user: User = Depends(_supervisor_only)):
    inspections = inspection_service.get_queue(db, current_user.branch_id)
    return _wrap([InspectionOut.model_validate(i) for i in inspections])


@router.get("/completed")
def get_completed(db: Session = Depends(get_db), current_user: User = Depends(_supervisor_only)):
    inspections = inspection_service.get_completed(db, current_user.branch_id)
    return _wrap([InspectionOut.model_validate(i) for i in inspections])


@router.post("/{inspection_id}/approve")
def approve(inspection_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(_supervisor_only)):
    inspection = inspection_service.approve(db, inspection_id, current_user)
    return _wrap(InspectionOut.model_validate(inspection))


@router.post("/{inspection_id}/reject")
def reject(inspection_id: uuid.UUID, body: RejectRequest, db: Session = Depends(get_db), current_user: User = Depends(_supervisor_only)):
    inspection = inspection_service.reject(db, inspection_id, body.reason, current_user)
    return _wrap(InspectionOut.model_validate(inspection))
