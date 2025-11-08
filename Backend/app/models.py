# Backend/app/models.py
from pydantic import BaseModel, Field
from typing import Optional, List

class ChatMessage(BaseModel):
    role: str
    text: str

class PetContext(BaseModel):
    breed: Optional[str] = ""
    age: Optional[str] = ""
    weight: Optional[str] = ""
    lifestyle: Optional[str] = ""

class PetDetailsRequest(BaseModel):
    breed: str
    age: Optional[str] = None
    weight: Optional[str] = None
    lifestyle: Optional[str] = "indoor"

class ChatRequest(BaseModel):
    text: str
    chat_history: List[ChatMessage] = Field(default_factory=list)
    pet_details: PetContext = Field(default_factory=dict)