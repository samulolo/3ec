from typing import Dict
import dotenv
import resend
from fastapi import HTTPException, status
from resend.exceptions import ResendError
import os

dotenv.load_dotenv()




resend.api_key = os.environ.get("RESEND_API_KEY")

_SENDER = "Acme <onboarding@resend.dev>"


def _response_to_dict(response: resend.Emails.SendResponse) -> Dict:
    try:
        return dict(response)
    except (TypeError, ValueError):
        return {"id": getattr(response, "id", None)}


def send_mail(to_email: str, subject: str, html: str,) :
    
    if not resend.api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="Serviço de email não configurado. Defina RESEND_API_KEY.",
        )

    params: resend.Emails.SendParams = {
        "from": _SENDER,
        "to": [to_email],
        "subject": subject,
        "html": html,
    }
    try:
        email: resend.Emails.SendResponse = resend.Emails.send(params)
        print("RESPOSTA DO RESEND: ", email)
    except ResendError as error:
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail=(
                "Não foi possível enviar o email de cobrança. "
                "Em desenvolvimento, configure EMAIL_TEST_TO com o email autorizado no Resend. "
                "Em produção, valide o domínio/remetente no Resend."
            ),
        ) from error
