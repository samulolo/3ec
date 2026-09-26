import { adminRoute, dbError, json, round2 } from "@/lib/admin/api";

export const dynamic = "force-dynamic";

function isoDate(d) {
  return d.toISOString().slice(0, 10);
}

// Indicadores da visão geral da dashboard.
export const GET = adminRoute(async ({ db }) => {
  const now = new Date();
  const today = isoDate(now);
  const monthStart = isoDate(new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)));
  const in7 = new Date(now.getTime() + 7 * 864e5).toISOString();

  const [contacts, quotes, jobs, invoices, payments, expenses, events, products] = await Promise.all([
    db.from("contacts").select("id,name,service,status,created_at").order("created_at", { ascending: false }).limit(200),
    db.from("quotes").select("id,number,status,total,issue_date,valid_until,client:clients(id,name)").in("status", ["rascunho", "enviado", "aceite"]).limit(1000),
    db.from("jobs").select("id,number,title,status,due_date,priority,client:clients(id,name)").not("status", "in", "(concluida,cancelada)").limit(1000),
    db.from("invoices").select("id,number,external_ref,total,amount_paid,status,due_date,client:clients(id,name)").in("status", ["pendente", "parcial"]).limit(1000),
    db.from("payments").select("amount").gte("paid_at", monthStart),
    db.from("expenses").select("amount,vat_amount").gte("spent_at", monthStart),
    db.from("events").select("id,title,type,starts_at,location,done,job:jobs(id,number,title),client:clients(id,name),member:team_members(id,name)").gte("starts_at", new Date(now.getTime() - 12 * 36e5).toISOString()).lte("starts_at", in7).order("starts_at").limit(50),
    db.from("products").select("id,name,unit,stock_qty,min_stock").eq("type", "material").eq("active", true).gt("min_stock", 0).limit(1000),
  ]);
  for (const r of [contacts, quotes, jobs, invoices, payments, expenses, events, products]) dbError(r.error, "Erro ao calcular indicadores.");

  const openQuotes = quotes.data.filter((q) => q.status === "enviado");
  const receivables = invoices.data.map((i) => ({ ...i, balance: round2(Number(i.total) - Number(i.amount_paid)) }));
  const overdue = receivables.filter((i) => i.due_date && i.due_date < today);
  const expiring = openQuotes.filter((q) => q.valid_until && q.valid_until < today);

  return json({
    data: {
      leads: {
        new: contacts.data.filter((c) => c.status === "novo").length,
        recent: contacts.data.slice(0, 5),
      },
      quotes: {
        drafts: quotes.data.filter((q) => q.status === "rascunho").length,
        open: openQuotes.length,
        openValue: round2(openQuotes.reduce((s, q) => s + Number(q.total), 0)),
        expired: expiring,
      },
      jobs: {
        active: jobs.data.length,
        byStatus: jobs.data.reduce((acc, j) => ({ ...acc, [j.status]: (acc[j.status] || 0) + 1 }), {}),
        late: jobs.data.filter((j) => j.due_date && j.due_date < today),
      },
      finance: {
        receivable: round2(receivables.reduce((s, i) => s + i.balance, 0)),
        overdueValue: round2(overdue.reduce((s, i) => s + i.balance, 0)),
        overdue: overdue.slice(0, 10),
        receivedMonth: round2(payments.data.reduce((s, p) => s + Number(p.amount), 0)),
        expensesMonth: round2(expenses.data.reduce((s, e) => s + Number(e.amount) + Number(e.vat_amount), 0)),
      },
      agenda: events.data,
      lowStock: products.data.filter((p) => Number(p.stock_qty) <= Number(p.min_stock)),
    },
  });
});
