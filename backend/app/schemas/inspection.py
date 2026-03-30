import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict

from app.schemas.task import RoomEmbed


class InspectionOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    task_id: uuid.UUID
    room_id: uuid.UUID
    room: Optional[RoomEmbed] = None
    supervisor_id: Optional[uuid.UUID] = None
    decision: Optional[str] = None
    rejection_reason: Optional[str] = None
    inspected_at: Optional[str] = None
    branch_id: uuid.UUID
    created_at: str


class RejectRequest(BaseModel):
    reason: str
