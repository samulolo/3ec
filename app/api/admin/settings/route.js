import { adminRoute, dbError, json, readJson } from "@/lib/admin/api";
import { getSettings } from "@/lib/admin/quotes";

export const dynamic = "force-dynamic";

const TEXT = ["company_name", "tagline", "nif", "address", "postal_code", "city", "phone", "email", "website", "iban", "quote_terms", "payment_terms"];
const NUM = ["default_vat_rate", "quote_validity_days", "invoice_due_days"];

export const GET = adminRoute(async ({ db }) => json({ data: await getSettings(db) }));

export const PUT = adminRoute(async ({ request, db }) => {
  const body = await readJson(request);
  const patch = { id: 1 };
  for (const k of TEXT) if (k in body) patch[k] = String(body[k] ?? "").trim() || null;
  for (const k of NUM) if (k in body && Number.isFinite(Number(body[k]))) patch[k] = Number(body[k]);
  if (!patch.company_name && "company_name" in body) patch.company_name = "Caixilhoaqui";
  const { data, error } = await db.from("settings").upsert(patch).select("*").single();
  dbError(error, "Erro ao guardar definições.");
  return json({ data });
});
