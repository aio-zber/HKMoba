"""Initial schema

Revision ID: 0001
Revises:
Create Date: 2026-03-30
"""
from typing import Sequence, Union

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql
from alembic import op

revision: str = "0001"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # --- ENUMs ---
    userrole = postgresql.ENUM(
        "room_attendant", "supervisor", "maintenance", "manager", "admin",
        name="userrole", create_type=True,
    )
    roomstatus = postgresql.ENUM(
        "vacant_dirty", "cleaning", "vacant_clean", "vacant_ready",
        "occupied_dirty", "occupied_clean", "out_of_order", "dnd",
        name="roomstatus", create_type=True,
    )
    roomtype = postgresql.ENUM("COC", "RC", "GC", name="roomtype", create_type=True)
    taskstatus = postgresql.ENUM(
        "assigned", "acknowledged", "in_progress", "completed", "reassigned", "cancelled",
        name="taskstatus", create_type=True,
    )
    inspectiondecision = postgresql.ENUM("approved", "rejected", name="inspectiondecision", create_type=True)
    maintenancestatus = postgresql.ENUM(
        "received", "in_progress", "resolved", name="maintenancestatus", create_type=True,
    )
    for enum in [userrole, roomstatus, roomtype, taskstatus, inspectiondecision, maintenancestatus]:
        enum.create(op.get_bind(), checkfirst=True)

    # --- branches ---
    op.create_table(
        "branches",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("code", sa.String(20), nullable=False),
        sa.Column("address", sa.Text, nullable=True),
        sa.Column("timezone", sa.String(60), nullable=False, server_default="UTC"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.UniqueConstraint("code", name="uq_branch_code"),
    )

    # --- users ---
    op.create_table(
        "users",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("name", sa.String(120), nullable=False),
        sa.Column("email", sa.String(255), nullable=False),
        sa.Column("hashed_password", sa.String(255), nullable=False),
        sa.Column("role", sa.Enum("room_attendant", "supervisor", "maintenance", "manager", "admin", name="userrole"), nullable=False),
        sa.Column("branch_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("branches.id"), nullable=False),
        sa.Column("is_active", sa.Boolean, nullable=False, server_default="true"),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("email", name="uq_user_email"),
    )
    op.create_index("ix_users_email", "users", ["email"])
    op.create_index("ix_users_branch_id", "users", ["branch_id"])

    # --- refresh_tokens ---
    op.create_table(
        "refresh_tokens",
        sa.Column("jti", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("expires_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_refresh_tokens_user_id", "refresh_tokens", ["user_id"])

    # --- rooms ---
    op.create_table(
        "rooms",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("room_number", sa.String(20), nullable=False),
        sa.Column("floor", sa.Integer, nullable=False),
        sa.Column("type", sa.Enum("COC", "RC", "GC", name="roomtype"), nullable=False),
        sa.Column("status", sa.Enum("vacant_dirty", "cleaning", "vacant_clean", "vacant_ready", "occupied_dirty", "occupied_clean", "out_of_order", "dnd", name="roomstatus"), nullable=False, server_default="vacant_dirty"),
        sa.Column("branch_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("branches.id"), nullable=False),
        sa.Column("notes", sa.Text, nullable=True),
        sa.Column("last_cleaned_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("last_cleaned_by", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("room_number", "branch_id", name="uq_room_branch"),
    )
    op.create_index("ix_rooms_branch_id", "rooms", ["branch_id"])

    # --- tasks ---
    op.create_table(
        "tasks",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("room_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("rooms.id"), nullable=False),
        sa.Column("assigned_to", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("status", sa.Enum("assigned", "acknowledged", "in_progress", "completed", "reassigned", "cancelled", name="taskstatus"), nullable=False, server_default="assigned"),
        sa.Column("priority", sa.Integer, nullable=False, server_default="0"),
        sa.Column("started_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("finished_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("duration_seconds", sa.Integer, nullable=True),
        sa.Column("notes", sa.Text, nullable=True),
        sa.Column("branch_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("branches.id"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_tasks_room_id", "tasks", ["room_id"])
    op.create_index("ix_tasks_assigned_to", "tasks", ["assigned_to"])
    op.create_index("ix_tasks_branch_id", "tasks", ["branch_id"])

    # --- inspections ---
    op.create_table(
        "inspections",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("tasks.id"), nullable=False, unique=True),
        sa.Column("room_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("rooms.id"), nullable=False),
        sa.Column("supervisor_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("decision", sa.Enum("approved", "rejected", name="inspectiondecision"), nullable=True),
        sa.Column("rejection_reason", sa.Text, nullable=True),
        sa.Column("inspected_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("branch_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("branches.id"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
    )
    op.create_index("ix_inspections_room_id", "inspections", ["room_id"])
    op.create_index("ix_inspections_branch_id", "inspections", ["branch_id"])

    # --- maintenance_requests ---
    op.create_table(
        "maintenance_requests",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("room_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("rooms.id"), nullable=False),
        sa.Column("reported_by", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id"), nullable=False),
        sa.Column("assigned_to", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id"), nullable=True),
        sa.Column("category", sa.String(80), nullable=False),
        sa.Column("description", sa.Text, nullable=False),
        sa.Column("photo_urls", postgresql.ARRAY(sa.String), nullable=False, server_default="{}"),
        sa.Column("status", sa.Enum("received", "in_progress", "resolved", name="maintenancestatus"), nullable=False, server_default="received"),
        sa.Column("blocked_cleaning", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("is_escalated", sa.Boolean, nullable=False, server_default="false"),
        sa.Column("escalation_note", sa.Text, nullable=True),
        sa.Column("escalated_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("resolved_at", sa.DateTime(timezone=True), nullable=True),
        sa.Column("task_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("tasks.id"), nullable=True),
        sa.Column("branch_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("branches.id"), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
    )
    op.create_index("ix_maintenance_room_id", "maintenance_requests", ["room_id"])
    op.create_index("ix_maintenance_branch_id", "maintenance_requests", ["branch_id"])

    # --- push_tokens ---
    op.create_table(
        "push_tokens",
        sa.Column("id", postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column("user_id", postgresql.UUID(as_uuid=True), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("token", sa.String(512), nullable=False),
        sa.Column("platform", sa.String(10), nullable=False),
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=sa.func.now(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=True),
        sa.UniqueConstraint("user_id", "token", name="uq_push_token_user"),
    )
    op.create_index("ix_push_tokens_user_id", "push_tokens", ["user_id"])


def downgrade() -> None:
    op.drop_table("push_tokens")
    op.drop_table("maintenance_requests")
    op.drop_table("inspections")
    op.drop_table("tasks")
    op.drop_table("rooms")
    op.drop_table("refresh_tokens")
    op.drop_table("users")
    op.drop_table("branches")

    for name in ["maintenancestatus", "inspectiondecision", "taskstatus", "roomtype", "roomstatus", "userrole"]:
        op.execute(f"DROP TYPE IF EXISTS {name}")
