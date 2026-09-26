import { adminRoute, json } from "@/lib/admin/api";
import { loadQuote, saveQuote } from "@/lib/admin/quotes";

export const dynamic = "force-dynamic";

export const POST = adminRoute(async ({ params, db }) => {
  const q = await loadQuote(db, params.id);
  const copy = await saveQuote(db, {
    client_id: q.client_id,
    title: q.title ? `${q.title} (cópia)` : null,
    discount_pct: q.discount_pct,
    notes: q.notes,
    terms: q.terms,
    items: q.items.map(({ product_id, description, quantity, unit, unit_price, vat_rate }) => ({
      product_id, description, quantity, unit, unit_price, vat_rate,
    })),
  });
  return json({ data: copy }, 201);
});
