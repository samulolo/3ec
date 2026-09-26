import { HttpError, dbError } from "./api";
import { computeQuote, num } from "./quote-math";
import { isUuid } from "./resources";
import { QUOTE_STATUS } from "./constants";

export { computeQuote };

export const QUOTE_SELECT = "*, client:clients(*), items:quote_items(*)";

const HEADER_FIELDS = ["client_id", "contact_id", "title", "status", "issue_date", "valid_until", "discount_pct", "notes", "terms"];

export function sanitizeQuoteHeader(body = {}, { partial = false } = {}) {
  const out = {};
  const errors = {};
  for (const key of HEADER_FIELDS) {
    if (!(key in body)) continue;
    let v = body[key];
    if (v === "") v = null;
    if ((key === "client_id" || key === "contact_id") && v !== null && !isUuid(v)) errors[key] = "Referência inválida.";
    else if (key === "status" && v !== null && !QUOTE_STATUS[v]) errors[key] = "Estado inválido.";
    else if ((key === "issue_date" || key === "valid_until") && v !== null && !/^\d{4}-\d{2}-\d{2}/.test(v)) errors[key] = "Data inválida.";
    else if (key === "discount_pct") out[key] = Math.min(Math.max(num(v), 0), 100);
    else out[key] = typeof v === "string" ? v.trim() || null : v;
    if (key === "status" && out.status === null) delete out.status;
  }
  if (!partial && !out.client_id) errors.client_id = "Selecione um cliente.";
  if (out.issue_date === null) delete out.issue_date;
  return { data: out, errors, valid: Object.keys(errors).length === 0 };
}

export async function getSettings(db) {
  const { data, error } = await db.from("settings").select("*").eq("id", 1).maybeSingle();
  dbError(error, "Erro ao obter definições.");
  return data || { company_name: "Caixilhoaqui", default_vat_rate: 23, quote_validity_days: 30, invoice_due_days: 30 };
}

export async function loadQuote(db, id) {
  if (!isUuid(id)) throw new HttpError("ID inválido.", 400);
  const { data, error } = await db.from("quotes").select(QUOTE_SELECT).eq("id", id).single();
  dbError(error, "Erro ao obter orçamento.");
  data.items = (data.items || []).sort((a, b) => a.position - b.position);
  return data;
}

/** Cria ou atualiza um orçamento; se `body.items` vier definido, substitui as linhas e recalcula totais. */
export async function saveQuote(db, body, id = null) {
  const { data: header, errors, valid } = sanitizeQuoteHeader(body, { partial: Boolean(id) });
  if (!valid) throw new HttpError("Dados inválidos.", 400, { fields: errors });

  let current = null;
  if (id) current = await loadQuote(db, id);

  const hasItems = Array.isArray(body.items);
  const discountPct = header.discount_pct ?? current?.discount_pct ?? 0;
  const itemsSource = hasItems ? body.items : current?.items || [];
  const { lines, totals } = computeQuote(itemsSource, discountPct);

  // Validade por defeito a partir das definições
  if (!id && !header.valid_until) {
    const settings = await getSettings(db);
    const base = header.issue_date ? new Date(header.issue_date) : new Date();
    base.setDate(base.getDate() + (settings.quote_validity_days || 30));
    header.valid_until = base.toISOString().slice(0, 10);
    if (!header.terms) header.terms = [settings.quote_terms, settings.payment_terms].filter(Boolean).join("\n");
  }

  // Datas de decisão
  if (header.status && header.status !== current?.status) {
    if (["aceite", "recusado"].includes(header.status)) header.decided_at = new Date().toISOString();
    if (header.status === "enviado" && !current?.sent_at) header.sent_at = new Date().toISOString();
  }

  const payload = { ...header, ...((hasItems || header.discount_pct !== undefined) ? totals : {}) };

  let quoteId = id;
  if (id) {
    const { error } = await db.from("quotes").update(payload).eq("id", id);
    dbError(error, "Erro ao atualizar orçamento.");
  } else {
    const { data, error } = await db.from("quotes").insert([{ ...payload, ...totals }]).select("id").single();
    dbError(error, "Erro ao criar orçamento.");
    quoteId = data.id;
  }

  if (hasItems || !id) {
    if (id) {
      const { error } = await db.from("quote_items").delete().eq("quote_id", quoteId);
      dbError(error, "Erro ao atualizar linhas.");
    }
    if (lines.length) {
      const { error } = await db.from("quote_items").insert(lines.map((l) => ({ ...l, quote_id: quoteId })));
      dbError(error, "Erro ao guardar linhas.");
    }
  }

  return loadQuote(db, quoteId);
}
