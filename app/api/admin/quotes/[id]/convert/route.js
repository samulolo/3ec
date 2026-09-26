import { adminRoute, dbError, fail, json } from "@/lib/admin/api";
import { loadQuote } from "@/lib/admin/quotes";
import { CUSTOMER_STATUS } from "@/lib/customer-model";

export const dynamic = "force-dynamic";

// Converte um orçamento em obra: marca-o como aceite e cria a obra com o valor (sem IVA).
export const POST = adminRoute(async ({ params, db }) => {
  const quote = await loadQuote(db, params.id);
  if (!quote.client_id) return fail("O orçamento não tem cliente.", 400);

  const { data: existing } = await db.from("jobs").select("id,number").eq("quote_id", quote.id).maybeSingle();
  if (existing) return json({ data: existing, existing: true });

  if (quote.status !== "aceite") {
    const { error } = await db.from("quotes").update({ status: "aceite", decided_at: new Date().toISOString() }).eq("id", quote.id);
    dbError(error, "Erro ao atualizar orçamento.");
  }

  const client = quote.client || {};
  const address = [client.address, [client.postal_code, client.city].filter(Boolean).join(" ")].filter(Boolean).join(", ");
  const { data: job, error } = await db
    .from("jobs")
    .insert([{
      client_id: quote.client_id,
      quote_id: quote.id,
      title: quote.title || `Obra ${client.name || ""}`.trim(),
      address: address || null,
      value: Number(quote.subtotal) - Number(quote.discount_total || 0),
      notes: quote.notes,
      status: "por_agendar",
    }])
    .select("id,number")
    .single();
  dbError(error, "Erro ao criar obra.");

  if (quote.contact_id) {
    await db.from("contacts").update({ status: CUSTOMER_STATUS.CLOSED, quote_sent: true }).eq("id", quote.contact_id);
  }

  return json({ data: job }, 201);
});
