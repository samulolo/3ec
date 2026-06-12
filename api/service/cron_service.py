from database import engine
from sqlmodel import select, Session
from model import Client
from service.email_service import send_mail


def _ensure_quote_not_sent(client : Client):

    if client.quote_sent and client.status != "novo":
        return False
    
    return True

def _update_contact(client : Client) -> Client:

    if not client:
        return False
    
    client.status = 'old'
    client.quote_sent = True
    return client


def verify_and_send():
    html_example = "<p>Holá isso é um teste de envio de orçamento</p>"
    with Session(engine) as session:
        data = session.exec(select(Client)).all()
        
        for client in data:
            if _ensure_quote_not_sent(client):
                send_mail("eliseufranco26@gmail.com", subject="Orçamento", html=html_example)
                contact_updated = _update_contact(client)
                session.add(contact_updated)
        
        session.commit()

