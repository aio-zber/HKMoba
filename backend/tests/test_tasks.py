import uuid
import pytest
from fastapi.testclient import TestClient

from tests.conftest import get_token
from app.models.task import Task, TaskStatus
from app.models.room import RoomStatus


def _make_task(db, ra_user, room, branch, priority=0) -> Task:
    task = Task(
        id=uuid.uuid4(),
        room_id=room.id,
        assigned_to=ra_user.id,
        status=TaskStatus.assigned,
        priority=priority,
        branch_id=branch.id,
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return task


def test_get_my_queue(client: TestClient, db, ra_user, test_room, branch):
    task = _make_task(db, ra_user, test_room, branch)
    token = get_token(client, "ra@test.com")
    resp = client.get("/v1/tasks/my-queue", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert any(str(t["id"]) == str(task.id) for t in data["data"])


def test_queue_requires_ra_role(client: TestClient, supervisor_user):
    token = get_token(client, "supervisor@test.com")
    resp = client.get("/v1/tasks/my-queue", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 403


def test_start_task(client: TestClient, db, ra_user, test_room, branch):
    task = _make_task(db, ra_user, test_room, branch)
    token = get_token(client, "ra@test.com")
    resp = client.post(f"/v1/tasks/{task.id}/start", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    result = resp.json()["data"]
    assert result["status"] == "in_progress"
    assert result["room"]["status"] == "cleaning"


def test_start_task_wrong_owner(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    # Create task assigned to ra_user, attempt to start as another user
    task = _make_task(db, ra_user, test_room, branch)
    from app.models.user import User, UserRole
    from app.core.security import hash_password
    other_ra = User(
        id=uuid.uuid4(), name="Other RA", email="other_ra@test.com",
        hashed_password=hash_password("password123"),
        role=UserRole.room_attendant, branch_id=ra_user.branch_id,
    )
    db.add(other_ra)
    db.commit()
    token = get_token(client, "other_ra@test.com")
    resp = client.post(f"/v1/tasks/{task.id}/start", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 403


def test_finish_task_creates_inspection(client: TestClient, db, ra_user, test_room, branch):
    from app.models.inspection import Inspection
    task = _make_task(db, ra_user, test_room, branch)
    token = get_token(client, "ra@test.com")

    client.post(f"/v1/tasks/{task.id}/start", headers={"Authorization": f"Bearer {token}"})
    resp = client.post(f"/v1/tasks/{task.id}/finish", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200

    result = resp.json()["data"]
    assert result["status"] == "completed"
    assert result["room"]["status"] == "vacant_clean"
    assert result["duration_seconds"] is not None

    inspection = db.query(Inspection).filter(Inspection.task_id == task.id).first()
    assert inspection is not None
    assert inspection.decision is None


def test_abandon_task(client: TestClient, db, ra_user, test_room, branch):
    task = _make_task(db, ra_user, test_room, branch)
    token = get_token(client, "ra@test.com")
    resp = client.post(f"/v1/tasks/{task.id}/abandon", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    result = resp.json()["data"]
    assert result["status"] == "cancelled"
    assert result["room"]["status"] == "out_of_order"


def test_get_completed_tasks(client: TestClient, db, ra_user, test_room, branch):
    task = _make_task(db, ra_user, test_room, branch)
    token = get_token(client, "ra@test.com")
    client.post(f"/v1/tasks/{task.id}/start", headers={"Authorization": f"Bearer {token}"})
    client.post(f"/v1/tasks/{task.id}/finish", headers={"Authorization": f"Bearer {token}"})

    resp = client.get("/v1/tasks/completed", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert any(str(t["id"]) == str(task.id) for t in resp.json()["data"])
