import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict


class RoomEmbed(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    room_number: str
    floor: int
    type: str
    status: str
    branch_id: uuid.UUID
    notes: Optional[str] = None


class TaskOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    room_id: uuid.UUID
    room: RoomEmbed
    assigned_to: uuid.UUID
    status: str
    priority: int
    started_at: Optional[str] = None
    finished_at: Optional[str] = None
    duration_seconds: Optional[int] = None
    notes: Optional[str] = None
    branch_id: uuid.UUID
    created_at: str
    updated_at: Optional[str] = None
