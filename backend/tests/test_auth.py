import pytest
from fastapi.testclient import TestClient

from tests.conftest import get_token


def test_login_success(client: TestClient, ra_user):
    resp = client.post("/v1/auth/login", json={"email": "ra@test.com", "password": "password123"})
    assert resp.status_code == 200
    data = resp.json()
    assert "token" in data
    assert "refresh_token" in data
    assert "expires_at" in data
    assert data["user"]["email"] == "ra@test.com"
    assert data["user"]["role"] == "room_attendant"


def test_login_wrong_password(client: TestClient, ra_user):
    resp = client.post("/v1/auth/login", json={"email": "ra@test.com", "password": "wrong"})
    assert resp.status_code == 401


def test_login_unknown_email(client: TestClient):
    resp = client.post("/v1/auth/login", json={"email": "nobody@test.com", "password": "password123"})
    assert resp.status_code == 401


def test_login_invalid_email_format(client: TestClient):
    resp = client.post("/v1/auth/login", json={"email": "not-an-email", "password": "password123"})
    assert resp.status_code == 422


def test_refresh_token(client: TestClient, ra_user):
    login_resp = client.post("/v1/auth/login", json={"email": "ra@test.com", "password": "password123"})
    refresh_token = login_resp.json()["refresh_token"]

    resp = client.post("/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert resp.status_code == 200
    data = resp.json()
    assert "token" in data
    assert "expires_at" in data


def test_refresh_invalid_token(client: TestClient):
    resp = client.post("/v1/auth/refresh", json={"refresh_token": "invalid.token.here"})
    assert resp.status_code == 401


def test_logout_revokes_refresh_token(client: TestClient, ra_user):
    login_resp = client.post("/v1/auth/login", json={"email": "ra@test.com", "password": "password123"})
    token = login_resp.json()["token"]
    refresh_token = login_resp.json()["refresh_token"]

    # Logout
    resp = client.post(
        "/v1/auth/logout",
        json={"refresh_token": refresh_token},
        headers={"Authorization": f"Bearer {token}"},
    )
    assert resp.status_code == 204

    # Subsequent refresh must fail
    resp2 = client.post("/v1/auth/refresh", json={"refresh_token": refresh_token})
    assert resp2.status_code == 401


def test_protected_route_without_token(client: TestClient):
    resp = client.get("/v1/rooms")
    assert resp.status_code == 403  # HTTPBearer returns 403 when no credentials


def test_protected_route_with_invalid_token(client: TestClient):
    resp = client.get("/v1/rooms", headers={"Authorization": "Bearer invalid.token"})
    assert resp.status_code == 401
