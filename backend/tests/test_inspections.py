import uuid
import pytest
from fastapi.testclient import TestClient

from tests.conftest import get_token
from app.models.task import Task, TaskStatus
from app.models.inspection import Inspection
from app.models.room import RoomStatus


def _setup_inspection(db, ra_user, test_room, branch) -> Inspection:
    task = Task(
        id=uuid.uuid4(), room_id=test_room.id, assigned_to=ra_user.id,
        status=TaskStatus.completed, branch_id=branch.id,
    )
    db.add(task)
    db.flush()
    inspection = Inspection(
        id=uuid.uuid4(), task_id=task.id, room_id=test_room.id,
        branch_id=branch.id,
    )
    db.add(inspection)
    db.commit()
    db.refresh(inspection)
    return inspection


def test_queue_requires_supervisor(client: TestClient, ra_user):
    token = get_token(client, "ra@test.com")
    resp = client.get("/v1/inspections/queue", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 403


def test_get_inspection_queue(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    inspection = _setup_inspection(db, ra_user, test_room, branch)
    token = get_token(client, "supervisor@test.com")
    resp = client.get("/v1/inspections/queue", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()["data"]
    assert any(str(i["id"]) == str(inspection.id) for i in data)


def test_approve_inspection(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    inspection = _setup_inspection(db, ra_user, test_room, branch)
    token = get_token(client, "supervisor@test.com")
    resp = client.post(f"/v1/inspections/{inspection.id}/approve", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    result = resp.json()["data"]
    assert result["decision"] == "approved"
    assert result["room"]["status"] == "vacant_ready"


def test_reject_inspection(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    inspection = _setup_inspection(db, ra_user, test_room, branch)
    token = get_token(client, "supervisor@test.com")
    resp = client.post(
        f"/v1/inspections/{inspection.id}/reject",
        json={"reason": "Missed spots under the bed"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    result = resp.json()["data"]
    assert result["decision"] == "rejected"
    assert result["rejection_reason"] == "Missed spots under the bed"
    assert result["room"]["status"] == "vacant_dirty"


def test_reject_missing_reason(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    inspection = _setup_inspection(db, ra_user, test_room, branch)
    token = get_token(client, "supervisor@test.com")
    resp = client.post(
        f"/v1/inspections/{inspection.id}/reject",
        json={},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 422


def test_approve_already_decided(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    inspection = _setup_inspection(db, ra_user, test_room, branch)
    token = get_token(client, "supervisor@test.com")
    client.post(f"/v1/inspections/{inspection.id}/approve", headers={"Authorization": f"Bearer {token}"})
    # Second approve must conflict
    resp = client.post(f"/v1/inspections/{inspection.id}/approve", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 409
