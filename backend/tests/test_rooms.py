import uuid
import pytest
from fastapi.testclient import TestClient

from tests.conftest import get_token
from app.models.room import Room, RoomStatus, RoomType


def test_get_rooms(client: TestClient, ra_user, test_room):
    token = get_token(client, "ra@test.com")
    resp = client.get("/v1/rooms", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    data = resp.json()
    assert data["success"] is True
    assert isinstance(data["data"], list)
    assert any(r["room_number"] == "101" for r in data["data"])


def test_get_room_detail(client: TestClient, ra_user, test_room):
    token = get_token(client, "ra@test.com")
    resp = client.get(f"/v1/rooms/{test_room.id}", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 200
    assert resp.json()["data"]["room_number"] == "101"


def test_get_room_not_found(client: TestClient, ra_user):
    token = get_token(client, "ra@test.com")
    resp = client.get(f"/v1/rooms/{uuid.uuid4()}", headers={"Authorization": f"Bearer {token}"})
    assert resp.status_code == 404


def test_get_rooms_filters_by_branch(client: TestClient, db, ra_user, branch, test_room):
    from app.models.branch import Branch
    other_branch = Branch(id=uuid.uuid4(), name="Other Hotel", code="OTHER-01", timezone="UTC")
    db.add(other_branch)
    other_room = Room(
        id=uuid.uuid4(), room_number="999", floor=9,
        type=RoomType.GC, status=RoomStatus.vacant_dirty, branch_id=other_branch.id,
    )
    db.add(other_room)
    db.commit()

    token = get_token(client, "ra@test.com")
    resp = client.get("/v1/rooms", headers={"Authorization": f"Bearer {token}"})
    rooms = resp.json()["data"]
    assert all(r["branch_id"] == str(ra_user.branch_id) for r in rooms)
    assert not any(r["room_number"] == "999" for r in rooms)
