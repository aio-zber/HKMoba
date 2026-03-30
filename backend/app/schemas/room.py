import uuid
from typing import Optional
from pydantic import BaseModel, ConfigDict


class RoomOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    room_number: str
    floor: int
    type: str
    status: str
    branch_id: uuid.UUID
    notes: Optional[str] = None
    last_cleaned_at: Optional[str] = None
    last_cleaned_by: Optional[uuid.UUID] = None
