from datetime import datetime, timezone
from typing import Optional
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel


class BaseContact(SQLModel):

    name: str = Field(max_length=100, min_length=3, nullable=False)
    email: str = Field(max_length=255, nullable=False, index=True)
    phone: Optional[str] = Field(default=None, max_length=40)
    service: Optional[str] = Field(default=None, max_length=160)
    message: str = Field(nullable=False)
    status: str = Field(default="novo", max_length=40, nullable=False, index=True)
    notes: Optional[str] = Field(default=None)
    quote_sent: bool = Field(default=False, nullable=False)
   


class Client(BaseContact, table=True):
    __tablename__ = "contacts"

    id: UUID = Field(default_factory=uuid4, primary_key=True)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), nullable=False)
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc), nullable=False)
    
class ClientCreate(BaseContact):
    pass