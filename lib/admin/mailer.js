import { Resend } from "resend";

let client = null;

export function getMailer() {
  if (!process.env.RESEND_API_KEY) {
    const err = new Error("Envio de email não configurado. Defina RESEND_API_KEY.");
    err.status = 500;
    throw err;
  }
  if (!client) client = new Resend(process.env.RESEND_API_KEY);
  return client;
}

export function mailFrom(settings = {}) {
  return process.env.RESEND_FROM || `${settings.company_name || "Caixilhoaqui"} <onboarding@resend.dev>`;
}
