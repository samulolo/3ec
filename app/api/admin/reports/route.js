import { adminRoute, dbError, json, round2 } from "@/lib/admin/api";

export const dynamic = "force-dynamic";

const monthOf = (date) => Number(String(date).slice(5, 7)) - 1;

// Relatórios anuais: faturação, recebimentos, despesas, IVA, orçamentos, obras e clientes.
export const GET = adminRoute(async ({ request, db }) => {
  const sp = new URL(request.url).searchParams;
  const year = Number(sp.get("year")) || new Date().getFullYear();
  const from = `${year}-01-01`;
  const to = `${year}-12-31`;

  const [invoices, payments, expenses, quotes, contacts, jobsFin] = await Promise.all([
    db.from("invoices").select("issue_date,subtotal,vat_total,total,status,client:clients(id,name)").gte("issue_date", from).lte("issue_date", to).neq("status", "anulada"),
    db.from("payments").select("paid_at,amount,method").gte("paid_at", from).lte("paid_at", to),
    db.from("expenses").select("spent_at,amount,vat_amount,category").gte("spent_at", from).lte("spent_at", to),
    db.from("quotes").select("issue_date,status,total,subtotal,discount_total").gte("issue_date", from).lte("issue_date", to),
    db.from("contacts").select("created_at,service,status").gte("created_at", `${from}T00:00:00Z`).lte("created_at", `${to}T23:59:59Z`),
    db.from("job_financials").select("*").order("margin", { ascending: false }).limit(500),
  ]);
  for (const r of [invoices, payments, expenses, quotes, contacts, jobsFin]) dbError(r.error, "Erro ao gerar relatório.");

  const months = Array.from({ length: 12 }, (_, m) => ({
    month: m, invoicedNet: 0, invoiced: 0, received: 0, expensesNet: 0, expenses: 0, leads: 0, quotes: 0,
  }));
  const vat = [1, 2, 3, 4].map((q) => ({ quarter: q, collected: 0, deductible: 0 }));

  for (const i of invoices.data) {
    const m = months[monthOf(i.issue_date)];
    m.invoicedNet += Number(i.subtotal);
    m.invoiced += Number(i.total);
    vat[Math.floor(monthOf(i.issue_date) / 3)].collected += Number(i.vat_total);
  }
  const byMethod = {};
  for (const p of payments.data) {
    months[monthOf(p.paid_at)].received += Number(p.amount);
    byMethod[p.method] = (byMethod[p.method] || 0) + Number(p.amount);
  }
  const byCategory = {};
  for (const e of expenses.data) {
    const m = months[monthOf(e.spent_at)];
    m.expensesNet += Number(e.amount);
    m.expenses += Number(e.amount) + Number(e.vat_amount);
    byCategory[e.category] = (byCategory[e.category] || 0) + Number(e.amount);
    vat[Math.floor(monthOf(e.spent_at) / 3)].deductible += Number(e.vat_amount);
  }
  const byService = {};
  for (const c of contacts.data) {
    months[monthOf(c.created_at)].leads += 1;
    const k = c.service || "Não indicado";
    byService[k] = (byService[k] || 0) + 1;
  }
  const quoteStatus = {};
  for (const q of quotes.data) {
    months[monthOf(q.issue_date)].quotes += 1;
    quoteStatus[q.status] = (quoteStatus[q.status] || 0) + 1;
  }
  const decided = (quoteStatus.aceite || 0) + (quoteStatus.recusado || 0) + (quoteStatus.expirado || 0);
  const acceptedValue = quotes.data.filter((q) => q.status === "aceite").reduce((s, q) => s + Number(q.subtotal) - Number(q.discount_total), 0);

  const clients = {};
  for (const i of invoices.data) {
    if (!i.client) continue;
    const c = (clients[i.client.id] ||= { id: i.client.id, name: i.client.name, total: 0, count: 0 });
    c.total += Number(i.total);
    c.count += 1;
  }

  const r2 = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, typeof v === "number" ? round2(v) : v]));
  const totals = months.reduce(
    (acc, m) => ({
      invoicedNet: acc.invoicedNet + m.invoicedNet,
      invoiced: acc.invoiced + m.invoiced,
      received: acc.received + m.received,
      expensesNet: acc.expensesNet + m.expensesNet,
      expenses: acc.expenses + m.expenses,
      leads: acc.leads + m.leads,
    }),
    { invoicedNet: 0, invoiced: 0, received: 0, expensesNet: 0, expenses: 0, leads: 0 }
  );
  totals.resultNet = totals.invoicedNet - totals.expensesNet;

  return json({
    data: {
      year,
      months: months.map(r2),
      totals: r2(totals),
      vat: vat.map((v) => r2({ ...v, balance: v.collected - v.deductible })),
      expensesByCategory: r2(byCategory),
      paymentsByMethod: r2(byMethod),
      leadsByService: byService,
      quotes: {
        byStatus: quoteStatus,
        total: quotes.data.length,
        conversion: decided ? Math.round(((quoteStatus.aceite || 0) / decided) * 100) : null,
        acceptedValue: round2(acceptedValue),
        averageValue: quotes.data.length ? round2(quotes.data.reduce((s, q) => s + Number(q.total), 0) / quotes.data.length) : 0,
      },
      topClients: Object.values(clients).map(r2).sort((a, b) => b.total - a.total).slice(0, 10),
      jobs: jobsFin.data.map(r2),
    },
  });
});
