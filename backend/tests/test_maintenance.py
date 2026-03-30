import uuid
import pytest
from fastapi.testclient import TestClient

from tests.conftest import get_token
from app.models.room import RoomStatus


def test_create_request(client: TestClient, ra_user, test_room):
    token = get_token(client, "ra@test.com")
    resp = client.post(
        "/v1/maintenance",
        json={
            "room_id": str(test_room.id),
            "category": "Plumbing",
            "description": "Sink is leaking",
            "blocked_cleaning": False,
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    result = resp.json()["data"]
    assert result["category"] == "Plumbing"
    assert result["status"] == "received"
    assert result["blocked_cleaning"] is False


def test_create_request_with_blocked_cleaning(client: TestClient, db, ra_user, test_room):
    token = get_token(client, "ra@test.com")
    resp = client.post(
        "/v1/maintenance",
        json={
            "room_id": str(test_room.id),
            "category": "Electrical",
            "description": "Exposed wiring",
            "blocked_cleaning": True,
        },
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    assert resp.json()["data"]["blocked_cleaning"] is True

    db.refresh(test_room)
    assert test_room.status == RoomStatus.out_of_order


def test_get_my_requests_maintenance_role(client: TestClient, db, maintenance_user, ra_user, test_room, branch):
    from app.models.maintenance import MaintenanceRequest, MaintenanceStatus
    req = MaintenanceRequest(
        id=uuid.uuid4(), room_id=test_room.id, reported_by=ra_user.id,
        assigned_to=maintenance_user.id, category="HVAC", description="AC broken",
        status=MaintenanceStatus.received, branch_id=branch.id, photo_urls=[],
    )
    db.add(req)
    db.commit()

    token = get_token(client, "maintenance@test.com")
    resp = client.get("/v1/maintenance/my-requests", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()["data"]
    assert any(str(r["id"]) == str(req.id) for r in data)


def test_get_all_supervisor(client: TestClient, db, supervisor_user, ra_user, test_room, branch):
    from app.models.maintenance import MaintenanceRequest, MaintenanceStatus
    req = MaintenanceRequest(
        id=uuid.uuid4(), room_id=test_room.id, reported_by=ra_user.id,
        category="Furniture", description="Chair broken",
        status=MaintenanceStatus.received, branch_id=branch.id, photo_urls=[],
    )
    db.add(req)
    db.commit()

    token = get_token(client, "supervisor@test.com")
    resp = client.get("/v1/maintenance/all", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert len(resp.json()["data"]) >= 1


def test_update_status_to_resolved_unblocks_room(client: TestClient, db, maintenance_user, ra_user, test_room, branch):
    from app.models.maintenance import MaintenanceRequest, MaintenanceStatus
    from app.models.room import Room, RoomStatus
    test_room.status = RoomStatus.out_of_order
    req = MaintenanceRequest(
        id=uuid.uuid4(), room_id=test_room.id, reported_by=ra_user.id,
        assigned_to=maintenance_user.id, category="Plumbing", description="Fixed",
        status=MaintenanceStatus.in_progress, blocked_cleaning=True,
        branch_id=branch.id, photo_urls=[],
    )
    db.add(req)
    db.commit()

    token = get_token(client, "maintenance@test.com")
    resp = client.patch(
        f"/v1/maintenance/{req.id}/status",
        json={"status": "resolved"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    assert resp.json()["data"]["status"] == "resolved"

    db.refresh(test_room)
    assert test_room.status == RoomStatus.vacant_dirty


def test_escalate(client: TestClient, db, maintenance_user, ra_user, test_room, branch):
    from app.models.maintenance import MaintenanceRequest, MaintenanceStatus
    req = MaintenanceRequest(
        id=uuid.uuid4(), room_id=test_room.id, reported_by=ra_user.id,
        assigned_to=maintenance_user.id, category="Electrical", description="Urgent",
        status=MaintenanceStatus.in_progress, branch_id=branch.id, photo_urls=[],
    )
    db.add(req)
    db.commit()

    token = get_token(client, "maintenance@test.com")
    resp = client.post(
        f"/v1/maintenance/{req.id}/escalate",
        json={"note": "Need manager approval"},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 200
    result = resp.json()["data"]
    assert result["is_escalated"] is True
    assert result["escalation_note"] == "Need manager approval"
