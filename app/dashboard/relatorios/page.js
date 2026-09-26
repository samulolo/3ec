"use client";

import { useState } from "react";
import { Card, ErrorState, PageHeader, Select, Spinner, Stat } from "@/components/admin/ui";
import { useRecord } from "@/components/admin/hooks";
import { eur } from "@/components/admin/format";
import { HBars, MONTHS, MonthlyBars } from "@/components/admin/charts";
import { EXPENSE_CATEGORY, JOB_STATUS, PAYMENT_METHOD, QUOTE_STATUS, labelOf } from "@/lib/admin/constants";
import { RelLink } from "@/components/admin/schemas";
import { StateBadge } from "@/components/admin/ui";

export default function RelatoriosPage() {
  const current = new Date().getFullYear();
  const [year, setYear] = useState(current);
  const report = useRecord(`/api/admin/reports?year=${year}`);
  const years = Array.from({ length: 6 }, (_, i) => current + 1 - i).map((y) => ({ value: y, label: String(y) }));

  const header = (
    <PageHeader
      title="Relatórios"
      description="Faturação, recebimentos, despesas, IVA, orçamentos e margem por obra."
      actions={<Select className="w-28" value={year} onChange={(e) => setYear(Number(e.target.value))} options={years} aria-label="Ano" />}
    />
  );

  if (report.loading && !report.data) return <>{header}<Spinner /></>;
  if (report.error) return <>{header}<ErrorState message={report.error} onRetry={report.reload} /></>;
  const r = report.data;
  const t = r.totals;

  return (
    <div>
      {header}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Faturado s/ IVA" value={eur(t.invoicedNet)} helper={`${eur(t.invoiced)} c/ IVA`} />
        <Stat label="Recebido" value={eur(t.received)} tone="emerald" />
        <Stat label="Despesas s/ IVA" value={eur(t.expensesNet)} helper={`${eur(t.expenses)} c/ IVA`} tone="orange" />
        <Stat label="Resultado estimado" value={eur(t.resultNet)} helper="Faturado − despesas (s/ IVA)" tone={t.resultNet < 0 ? "red" : "emerald"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card title={`Faturado vs despesas (s/ IVA) — ${r.year}`} className="xl:col-span-2">
          <MonthlyBars
            months={r.months}
            series={[
              { key: "invoicedNet", label: "Faturado" },
              { key: "expensesNet", label: "Despesas" },
            ]}
          />
        </Card>

        <Card title="Orçamentos">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-400">Emitidos</p>
              <p className="font-heading text-xl font-semibold">{r.quotes.total}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Taxa de aceitação</p>
              <p className="font-heading text-xl font-semibold">{r.quotes.conversion === null ? "—" : `${r.quotes.conversion}%`}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Valor adjudicado (s/ IVA)</p>
              <p className="font-medium">{eur(r.quotes.acceptedValue)}</p>
            </div>
            <div>
              <p className="text-xs text-slate-400">Valor médio (c/ IVA)</p>
              <p className="font-medium">{eur(r.quotes.averageValue)}</p>
            </div>
          </div>
          <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
            {Object.keys(QUOTE_STATUS).map((k) => (
              <span key={k} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
                <StateBadge map={QUOTE_STATUS} value={k} /> {r.quotes.byStatus[k] || 0}
              </span>
            ))}
          </div>
        </Card>

        <Card title="Despesas por categoria (s/ IVA)">
          <HBars
            items={Object.entries(r.expensesByCategory)
              .map(([k, v]) => ({ label: labelOf(EXPENSE_CATEGORY, k), value: v }))
              .sort((a, b) => b.value - a.value)}
          />
        </Card>

        <Card title="IVA por trimestre">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-slate-400">
                <th className="pb-2 font-semibold">Trim.</th>
                <th className="pb-2 text-right font-semibold">Liquidado</th>
                <th className="pb-2 text-right font-semibold">Dedutível</th>
                <th className="pb-2 text-right font-semibold">Saldo</th>
              </tr>
            </thead>
            <tbody>
              {r.vat.map((v) => (
                <tr key={v.quarter} className="border-t border-slate-100">
                  <td className="py-2">{v.quarter}.º</td>
                  <td className="py-2 text-right tabular-nums">{eur(v.collected)}</td>
                  <td className="py-2 text-right tabular-nums">{eur(v.deductible)}</td>
                  <td className="py-2 text-right font-medium tabular-nums">{eur(v.balance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-3 text-xs text-slate-400">Estimativa com base nos registos internos. Confirme sempre com o contabilista.</p>
        </Card>

        <Card title="Pedidos por serviço">
          <HBars
            format={(v) => String(v)}
            items={Object.entries(r.leadsByService)
              .map(([k, v]) => ({ label: k, value: v }))
              .sort((a, b) => b.value - a.value)}
          />
          <p className="mt-3 text-xs text-slate-400">Recebidos: {r.totals.leads}. Recebimentos por método: {Object.entries(r.paymentsByMethod).map(([k, v]) => `${labelOf(PAYMENT_METHOD, k)} ${eur(v)}`).join(" · ") || "—"}</p>
        </Card>

        <Card title="Mês a mês" className="xl:col-span-3" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-2.5 font-semibold">Mês</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Pedidos</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Orçamentos</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Faturado s/ IVA</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Recebido</th>
                  <th className="px-4 py-2.5 text-right font-semibold">Despesas s/ IVA</th>
                  <th className="px-5 py-2.5 text-right font-semibold">Resultado</th>
                </tr>
              </thead>
              <tbody>
                {r.months.map((m) => {
                  const res = m.invoicedNet - m.expensesNet;
                  return (
                    <tr key={m.month} className="border-b border-slate-100 last:border-0">
                      <td className="px-5 py-2">{MONTHS[m.month]}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{m.leads}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{m.quotes}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{eur(m.invoicedNet)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{eur(m.received)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{eur(m.expensesNet)}</td>
                      <td className={`px-5 py-2 text-right font-medium tabular-nums ${res < 0 ? "text-red-600" : ""}`}>{eur(res)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>

        <Card title="Margem por obra" className="xl:col-span-3" bodyClassName="p-0">
          {r.jobs.length === 0 ? (
            <p className="p-5 text-sm text-slate-400">Sem obras registadas.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[720px] text-sm">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-left text-[11px] uppercase tracking-wider text-slate-500">
                    <th className="px-5 py-2.5 font-semibold">Obra</th>
                    <th className="px-4 py-2.5 font-semibold">Estado</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Valor</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Custos</th>
                    <th className="px-4 py-2.5 text-right font-semibold">Margem</th>
                    <th className="px-5 py-2.5 text-right font-semibold">%</th>
                  </tr>
                </thead>
                <tbody>
                  {r.jobs.map((j) => (
                    <tr key={j.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-5 py-2">
                        <RelLink href={`/dashboard/obras/${j.id}`}>{j.title}</RelLink>
                        <span className="ml-2 text-xs text-slate-400">{j.number}</span>
                      </td>
                      <td className="px-4 py-2"><StateBadge map={JOB_STATUS} value={j.status} /></td>
                      <td className="px-4 py-2 text-right tabular-nums">{eur(j.value)}</td>
                      <td className="px-4 py-2 text-right tabular-nums">{eur(j.expenses + j.materials)}</td>
                      <td className={`px-4 py-2 text-right font-medium tabular-nums ${j.margin < 0 ? "text-red-600" : ""}`}>{eur(j.margin)}</td>
                      <td className="px-5 py-2 text-right tabular-nums text-slate-500">{j.value > 0 ? `${Math.round((j.margin / j.value) * 100)}%` : "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
