from fastapi import FastAPI, Depends
from database import create_table, session_db
from model import ClientCreate, Client
from service.cron_service import verify_and_send

app = FastAPI(title="e2c api", version="1.0")

create_table()



@app.get("/")
def get():
    verify_and_send()
    return {"status": "EVERYTHING okay"}


@app.post("/")
def create(contact_data: ClientCreate, session: session_db):

    new_contact = Client(**contact_data.model_dump())
    session.add(new_contact)
    session.commit()
    session.refresh(new_contact)
    return new_contact

