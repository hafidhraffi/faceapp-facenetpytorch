from pydantic import BaseModel, EmailStr
from typing import List

class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    images: List[str]

class EmailCheckRequest(BaseModel):
    email: EmailStr

class MatchImage(BaseModel):
    image: str

class UserIdRequest(BaseModel):
    userId: int