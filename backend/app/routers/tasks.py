import uuid

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.core.dependencies import get_db, require_role
from app.models.user import User, UserRole
from app.schemas.task import TaskOut
from app.services import task_service

router = APIRouter()

_ra_only = require_role(UserRole.room_attendant)


def _wrap(data):
    return {"data": data, "success": True}


@router.get("/my-queue")
def get_my_queue(db: Session = Depends(get_db), current_user: User = Depends(_ra_only)):
    tasks = task_service.get_my_queue(db, current_user.id, current_user.branch_id)
    return _wrap([TaskOut.model_validate(t) for t in tasks])


@router.get("/completed")
def get_completed(db: Session = Depends(get_db), current_user: User = Depends(_ra_only)):
    tasks = task_service.get_completed_tasks(db, current_user.id, current_user.branch_id)
    return _wrap([TaskOut.model_validate(t) for t in tasks])


@router.post("/{task_id}/start")
def start_task(task_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(_ra_only)):
    task = task_service.start_task(db, task_id, current_user)
    return _wrap(TaskOut.model_validate(task))


@router.post("/{task_id}/finish")
def finish_task(task_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(_ra_only)):
    task = task_service.finish_task(db, task_id, current_user)
    return _wrap(TaskOut.model_validate(task))


@router.post("/{task_id}/abandon")
def abandon_task(task_id: uuid.UUID, db: Session = Depends(get_db), current_user: User = Depends(_ra_only)):
    task = task_service.abandon_task(db, task_id, current_user)
    return _wrap(TaskOut.model_validate(task))
