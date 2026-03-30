import uuid
import enum

from sqlalchemy import Text, DateTime, Enum, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base


class InspectionDecision(str, enum.Enum):
    approved = "approved"
    rejected = "rejected"


class Inspection(Base):
    __tablename__ = "inspections"

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    task_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("tasks.id"), nullable=False, unique=True)
    room_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("rooms.id"), nullable=False, index=True)
    supervisor_id: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True, index=True)
    decision: Mapped[InspectionDecision | None] = mapped_column(Enum(InspectionDecision, name="inspectiondecision"), nullable=True)
    rejection_reason: Mapped[str | None] = mapped_column(Text, nullable=True)
    inspected_at: Mapped[str | None] = mapped_column(DateTime(timezone=True), nullable=True)
    branch_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("branches.id"), nullable=False, index=True)
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)

    task = relationship("Task")
    room = relationship("Room")
    supervisor = relationship("User", foreign_keys=[supervisor_id])
