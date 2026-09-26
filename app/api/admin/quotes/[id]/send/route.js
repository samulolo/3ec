import { adminRoute, dbError, fail, json, readJson } from "@/lib/admin/api";
import { getSettings, loadQuote } from "@/lib/admin/quotes";
import { renderQuotePdf } from "@/lib/admin/quote-pdf";
import { getMailer, mailFrom } from "@/lib/admin/mailer";
import { CUSTOMER_STATUS } from "@/lib/customer-model";
import QuoteTemplate from "@/components/templates/Quote";

export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Envia o orçamento em PDF por email, marca-o como "enviado" e atualiza o pedido de contacto ligado.
export const POST = adminRoute(async ({ request, params, db }) => {
  let body = {};
  try { body = await readJson(request); } catch { body = {}; }

  const [quote, settings] = await Promise.all([loadQuote(db, params.id), getSettings(db)]);
  const to = String(body.to || quote.client?.email || "").trim().toLowerCase();
  if (!EMAIL_RE.test(to)) return fail("O cliente não tem um email válido.", 400);
  if (!quote.items?.length) return fail("O orçamento não tem linhas.", 400);

  const pdf = await renderQuotePdf(quote, settings);
  const { error: mailError } = await getMailer().emails.send({
    from: mailFrom(settings),
    to: [to],
    replyTo: settings.email || undefined,
    subject: body.subject || `Orçamento ${quote.number} — ${settings.company_name || "Caixilhoaqui"}`,
    html: QuoteTemplate({ client_name: quote.client?.name, quote, settings, message: body.message }),
    attachments: [{ filename: `orcamento_${quote.number}.pdf`, content: Buffer.from(pdf) }],
  });
  if (mailError) {
    console.error("Resend error:", mailError);
    return fail("Erro ao enviar email.", 502);
  }

  const now = new Date().toISOString();
  const { error } = await db
    .from("quotes")
    .update({ sent_at: now, ...(quote.status === "rascunho" ? { status: "enviado" } : {}) })
    .eq("id", quote.id);
  dbError(error, "Email enviado, mas falhou a atualização do orçamento.");

  if (quote.contact_id) {
    await db.from("contacts").update({ status: CUSTOMER_STATUS.QUOTE_SENT, quote_sent: true }).eq("id", quote.contact_id);
  }

  return json({ success: true, data: await loadQuote(db, quote.id) });
});
