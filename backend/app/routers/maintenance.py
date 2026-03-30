import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_role, get_current_user
from app.models.user import User, UserRole
from app.schemas.maintenance import (
    CreateMaintenanceRequest,
    UpdateStatusRequest,
    EscalateRequest,
    MaintenanceOut,
)
from app.services import maintenance_service

router = APIRouter()


def _wrap(data):
    return {"data": data, "success": True}


@router.get("/my-requests")
def get_my_requests(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.maintenance)),
):
    reqs = maintenance_service.get_my_requests(db, current_user.id, current_user.branch_id)
    return _wrap([MaintenanceOut.model_validate(r) for r in reqs])


@router.get("/all")
def get_all(
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.supervisor, UserRole.manager, UserRole.admin)),
):
    reqs = maintenance_service.get_all(db, current_user.branch_id)
    return _wrap([MaintenanceOut.model_validate(r) for r in reqs])


@router.post("")
def create_request(
    body: CreateMaintenanceRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.room_attendant, UserRole.supervisor)),
):
    req = maintenance_service.create_request(db, body, current_user)
    return _wrap(MaintenanceOut.model_validate(req))


@router.patch("/{req_id}/status")
def update_status(
    req_id: uuid.UUID,
    body: UpdateStatusRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.maintenance, UserRole.supervisor)),
):
    req = maintenance_service.update_status(db, req_id, body, current_user)
    return _wrap(MaintenanceOut.model_validate(req))


@router.post("/{req_id}/escalate")
def escalate(
    req_id: uuid.UUID,
    body: EscalateRequest,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_role(UserRole.maintenance)),
):
    req = maintenance_service.escalate(db, req_id, body.note, current_user)
    return _wrap(MaintenanceOut.model_validate(req))
