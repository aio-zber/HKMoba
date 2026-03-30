import uuid
import enum

from sqlalchemy import String, Integer, Text, DateTime, Enum, ForeignKey, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func

from app.database import Base


class RoomStatus(str, enum.Enum):
    vacant_dirty = "vacant_dirty"
    cleaning = "cleaning"
    vacant_clean = "vacant_clean"
    vacant_ready = "vacant_ready"
    occupied_dirty = "occupied_dirty"
    occupied_clean = "occupied_clean"
    out_of_order = "out_of_order"
    dnd = "dnd"


class RoomType(str, enum.Enum):
    COC = "COC"
    RC = "RC"
    GC = "GC"


class Room(Base):
    __tablename__ = "rooms"
    __table_args__ = (UniqueConstraint("room_number", "branch_id", name="uq_room_branch"),)

    id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    room_number: Mapped[str] = mapped_column(String(20), nullable=False)
    floor: Mapped[int] = mapped_column(Integer, nullable=False)
    type: Mapped[RoomType] = mapped_column(Enum(RoomType, name="roomtype"), nullable=False)
    status: Mapped[RoomStatus] = mapped_column(Enum(RoomStatus, name="roomstatus"), nullable=False, default=RoomStatus.vacant_dirty)
    branch_id: Mapped[uuid.UUID] = mapped_column(UUID(as_uuid=True), ForeignKey("branches.id"), nullable=False, index=True)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    last_cleaned_at: Mapped[str | None] = mapped_column(DateTime(timezone=True), nullable=True)
    last_cleaned_by: Mapped[uuid.UUID | None] = mapped_column(UUID(as_uuid=True), ForeignKey("users.id"), nullable=True)
    created_at: Mapped[str] = mapped_column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at: Mapped[str | None] = mapped_column(DateTime(timezone=True), onupdate=func.now(), nullable=True)

    cleaner = relationship("User", foreign_keys=[last_cleaned_by])
