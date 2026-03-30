import uuid
from datetime import datetime, timezone

from fastapi import HTTPException, status
from sqlalchemy.orm import Session, joinedload

from app.models.task import Task, TaskStatus
from app.models.room import Room, RoomStatus
from app.models.inspection import Inspection
from app.models.user import User


def _now() -> datetime:
    return datetime.now(timezone.utc)


def get_my_queue(db: Session, user_id: uuid.UUID, branch_id: uuid.UUID) -> list[Task]:
    return (
        db.query(Task)
        .options(joinedload(Task.room))
        .filter(
            Task.assigned_to == user_id,
            Task.branch_id == branch_id,
            Task.status.in_([TaskStatus.assigned, TaskStatus.acknowledged]),
        )
        .order_by(Task.priority.asc(), Task.created_at.asc())
        .all()
    )


def get_completed_tasks(db: Session, user_id: uuid.UUID, branch_id: uuid.UUID) -> list[Task]:
    return (
        db.query(Task)
        .options(joinedload(Task.room))
        .filter(
            Task.assigned_to == user_id,
            Task.branch_id == branch_id,
            Task.status == TaskStatus.completed,
        )
        .order_by(Task.finished_at.desc())
        .all()
    )


def _get_owned_task(db: Session, task_id: uuid.UUID, user: User) -> Task:
    task = (
        db.query(Task)
        .options(joinedload(Task.room))
        .filter(Task.id == task_id, Task.branch_id == user.branch_id)
        .first()
    )
    if not task:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Task not found")
    if task.assigned_to != user.id:
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="Task not assigned to you")
    return task


def start_task(db: Session, task_id: uuid.UUID, current_user: User) -> Task:
    task = _get_owned_task(db, task_id, current_user)
    if task.status not in (TaskStatus.assigned, TaskStatus.acknowledged):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Task cannot be started in its current state")

    room: Room = task.room
    task.status = TaskStatus.in_progress
    task.started_at = _now()
    room.status = RoomStatus.cleaning
    db.commit()
    db.refresh(task)
    return task


def finish_task(db: Session, task_id: uuid.UUID, current_user: User) -> Task:
    task = _get_owned_task(db, task_id, current_user)
    if task.status != TaskStatus.in_progress:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Task is not in progress")

    now = _now()
    started = task.started_at
    if started and hasattr(started, "tzinfo") and started.tzinfo is None:
        started = started.replace(tzinfo=timezone.utc)

    task.status = TaskStatus.completed
    task.finished_at = now
    task.duration_seconds = int((now - started).total_seconds()) if started else None

    room: Room = task.room
    room.status = RoomStatus.vacant_clean
    room.last_cleaned_at = now
    room.last_cleaned_by = current_user.id

    inspection = Inspection(
        room_id=room.id,
        task_id=task.id,
        branch_id=task.branch_id,
    )
    db.add(inspection)
    db.commit()
    db.refresh(task)
    return task


def abandon_task(db: Session, task_id: uuid.UUID, current_user: User) -> Task:
    task = _get_owned_task(db, task_id, current_user)
    if task.status not in (TaskStatus.assigned, TaskStatus.acknowledged, TaskStatus.in_progress):
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Task cannot be abandoned in its current state")

    now = _now()
    task.status = TaskStatus.cancelled
    task.finished_at = now
    if task.started_at:
        started = task.started_at
        if hasattr(started, "tzinfo") and started.tzinfo is None:
            started = started.replace(tzinfo=timezone.utc)
        task.duration_seconds = int((now - started).total_seconds())

    task.room.status = RoomStatus.out_of_order
    db.commit()
    db.refresh(task)
    return task
