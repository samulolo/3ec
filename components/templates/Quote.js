function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const eur = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });

function fmtDate(value) {
  if (!value) return "";
  const [y, m, d] = String(value).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/**
 * Template HTML do email de orçamento.
 * Aceita dados opcionais do orçamento (número, total, validade) e da empresa (settings).
 */
export default function QuoteTemplate({ client_name, quote = null, settings = {}, message = "" }) {
  const nome = escapeHtml(client_name);
  const company = escapeHtml(settings.company_name || "Caixilhoaqui");
  const tagline = escapeHtml(settings.tagline || "Alumínio, Vidro e Estores");
  const phone = escapeHtml(settings.phone || "+351 922 245 834");
  const email = escapeHtml(settings.email || "geral@caixilhoaqui.pt");
  const nif = settings.nif ? ` &middot; NIF: ${escapeHtml(settings.nif)}` : "";
  const custom = message
    ? `<p style="margin: 0 0 16px; white-space: pre-line;">${escapeHtml(message)}</p>`
    : "";
  const summary = quote
    ? `<table style="width:100%; border-collapse:collapse; margin: 0 0 24px; font-size: 14px;">
         <tr><td style="padding:8px 0; color:#64748b;">Orçamento</td><td style="padding:8px 0; text-align:right; font-weight:bold;">${escapeHtml(quote.number)}</td></tr>
         ${quote.title ? `<tr><td style="padding:8px 0; color:#64748b;">Assunto</td><td style="padding:8px 0; text-align:right;">${escapeHtml(quote.title)}</td></tr>` : ""}
         <tr><td style="padding:8px 0; color:#64748b;">Total (IVA incluído)</td><td style="padding:8px 0; text-align:right; font-weight:bold;">${eur.format(Number(quote.total) || 0)}</td></tr>
         ${quote.valid_until ? `<tr><td style="padding:8px 0; color:#64748b;">Válido até</td><td style="padding:8px 0; text-align:right;">${fmtDate(quote.valid_until)}</td></tr>` : ""}
       </table>`
    : "";

  return `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; color: #1e293b;">
      <div style="background: #0f172a; padding: 24px 32px; border-radius: 8px 8px 0 0;">
        <span style="font-size: 20px; font-weight: bold; color: #ffffff;">${company}</span>
        <span style="font-size: 13px; color: #94a3b8; margin-left: 10px;">${tagline}</span>
      </div>
      <div style="padding: 32px; border: 1px solid #e2e8f0; border-top: none; border-radius: 0 0 8px 8px;">
        <p style="margin: 0 0 16px;">Caro/a <strong>${nome}</strong>,</p>
        <p style="margin: 0 0 16px;">
          Obrigado pelo seu contacto. Conforme solicitado, enviamos em anexo a nossa proposta de orçamento
          com a descrição dos trabalhos e respetivos valores.
        </p>
        ${custom}
        ${summary}
        <p style="margin: 0 0 16px;">
          Para aceitar a proposta basta responder a este email. Caso tenha alguma dúvida ou pretenda ajustar algum detalhe, contacte-nos:
        </p>
        <ul style="margin: 0 0 24px; padding-left: 20px; line-height: 1.8;">
          <li><strong>Telefone:</strong> ${phone}</li>
          <li><strong>Email:</strong> ${email}</li>
        </ul>
        <p style="margin: 0 0 8px;">Com os melhores cumprimentos,</p>
        <p style="margin: 0; font-weight: bold;">Equipa ${company}</p>
      </div>
      <p style="text-align: center; font-size: 11px; color: #94a3b8; margin-top: 16px;">
        ${company}${nif}
      </p>
    </div>
  `;
}
