import uuid
from typing import Optional, Literal
from pydantic import BaseModel, ConfigDict


class CreateMaintenanceRequest(BaseModel):
    room_id: uuid.UUID
    category: str
    description: str
    task_id: Optional[uuid.UUID] = None
    blocked_cleaning: bool = False
    photo_urls: list[str] = []


class UpdateStatusRequest(BaseModel):
    status: Literal["received", "in_progress", "resolved"]


class EscalateRequest(BaseModel):
    note: str


class MaintenanceOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    room_id: uuid.UUID
    reported_by: uuid.UUID
    assigned_to: Optional[uuid.UUID] = None
    category: str
    description: str
    photo_urls: list[str]
    status: str
    blocked_cleaning: bool
    is_escalated: bool
    escalation_note: Optional[str] = None
    escalated_at: Optional[str] = None
    resolved_at: Optional[str] = None
    task_id: Optional[uuid.UUID] = None
    branch_id: uuid.UUID
    created_at: str
    updated_at: Optional[str] = None
