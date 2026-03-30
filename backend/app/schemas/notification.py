from typing import Literal
from pydantic import BaseModel


class RegisterTokenRequest(BaseModel):
    token: str
    platform: Literal["ios", "android"]
