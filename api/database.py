import sqlite3
from sqlmodel import create_engine, SQLModel, Session
from fastapi import Depends
from typing import Annotated
from pathlib import Path



BASE_DIR = Path(__file__).parent


database_url = "sqlite:///e2c.db"

engine = create_engine(database_url)


def create_table():
    SQLModel.metadata.create_all(engine)


def get_session():

    with Session(engine) as session:
        yield session


session_db = Annotated[Session, Depends(get_session)]






