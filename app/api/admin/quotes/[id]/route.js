import { adminRoute, dbError, json, readJson } from "@/lib/admin/api";
import { loadQuote, saveQuote } from "@/lib/admin/quotes";

export const dynamic = "force-dynamic";

export const GET = adminRoute(async ({ params, db }) => {
  const quote = await loadQuote(db, params.id);
  const [{ data: jobs }, { data: invoices }] = await Promise.all([
    db.from("jobs").select("id,number,title,status").eq("quote_id", quote.id),
    db.from("invoices").select("id,number,external_ref,total,status").eq("quote_id", quote.id),
  ]);
  return json({ data: { ...quote, jobs: jobs || [], invoices: invoices || [] } });
});

async function update({ request, params, db }) {
  const body = await readJson(request);
  const quote = await saveQuote(db, body, params.id);
  return json({ data: quote });
}

export const PUT = adminRoute(update);
export const PATCH = adminRoute(update);

export const DELETE = adminRoute(async ({ params, db }) => {
  await loadQuote(db, params.id);
  const { error } = await db.from("quotes").delete().eq("id", params.id);
  dbError(error, "Erro ao apagar orçamento.");
  return json({ success: true });
});
