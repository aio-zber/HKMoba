import uuid
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, event
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.main import app
from app.database import Base
from app.core.dependencies import get_db
from app.core.security import hash_password
from app.models.branch import Branch
from app.models.user import User, UserRole
from app.models.room import Room, RoomStatus, RoomType

# Use SQLite in-memory for tests (no PostgreSQL required)
TEST_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

# SQLite doesn't support ARRAY or PostgreSQL ENUMs; patch them for testing
from sqlalchemy.dialects import sqlite
from unittest.mock import patch


TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="session", autouse=True)
def create_tables():
    # Create tables using SQLAlchemy metadata (bypasses alembic for tests)
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture()
def db():
    connection = engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)
    yield session
    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture()
def client(db):
    def override_get_db():
        yield db
    app.dependency_overrides[get_db] = override_get_db
    yield TestClient(app)
    app.dependency_overrides.clear()


@pytest.fixture()
def branch(db) -> Branch:
    b = Branch(id=uuid.uuid4(), name="Test Hotel", code="TEST-01", timezone="UTC")
    db.add(b)
    db.commit()
    db.refresh(b)
    return b


@pytest.fixture()
def ra_user(db, branch) -> User:
    user = User(
        id=uuid.uuid4(),
        name="Maria RA",
        email="ra@test.com",
        hashed_password=hash_password("password123"),
        role=UserRole.room_attendant,
        branch_id=branch.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture()
def supervisor_user(db, branch) -> User:
    user = User(
        id=uuid.uuid4(),
        name="Supervisor Sam",
        email="supervisor@test.com",
        hashed_password=hash_password("password123"),
        role=UserRole.supervisor,
        branch_id=branch.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture()
def maintenance_user(db, branch) -> User:
    user = User(
        id=uuid.uuid4(),
        name="Maintenance Max",
        email="maintenance@test.com",
        hashed_password=hash_password("password123"),
        role=UserRole.maintenance,
        branch_id=branch.id,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@pytest.fixture()
def test_room(db, branch) -> Room:
    room = Room(
        id=uuid.uuid4(),
        room_number="101",
        floor=1,
        type=RoomType.COC,
        status=RoomStatus.vacant_dirty,
        branch_id=branch.id,
    )
    db.add(room)
    db.commit()
    db.refresh(room)
    return room


def get_token(client: TestClient, email: str, password: str = "password123") -> str:
    resp = client.post("/v1/auth/login", json={"email": email, "password": password})
    assert resp.status_code == 200
    return resp.json()["token"]
