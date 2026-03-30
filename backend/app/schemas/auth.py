import uuid
from pydantic import BaseModel, EmailStr, ConfigDict


class LoginRequest(BaseModel):
    email: EmailStr
    password: str


class RefreshRequest(BaseModel):
    refresh_token: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    name: str
    email: str
    role: str
    branch_id: uuid.UUID
    is_active: bool


class LoginResponse(BaseModel):
    user: UserOut
    token: str
    refresh_token: str
    expires_at: int  # Unix timestamp


class RefreshResponse(BaseModel):
    token: str
    expires_at: int  # Unix timestamp
