"use client";

import CrudPage from "@/components/admin/CrudPage";
import { Stat } from "@/components/admin/ui";
import { eur } from "@/components/admin/format";
import { expenseColumns, expenseDefaults, expenseFieldChange, expenseFields } from "@/components/admin/schemas";
import { opts } from "@/lib/admin/constants";

function Summary({ rows }) {
  const net = rows.reduce((s, r) => s + Number(r.amount), 0);
  const vat = rows.reduce((s, r) => s + Number(r.vat_amount), 0);
  const unpaid = rows.filter((r) => !r.paid).reduce((s, r) => s + Number(r.amount) + Number(r.vat_amount), 0);
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Despesas s/ IVA" value={eur(net)} helper="Registos filtrados" />
      <Stat label="IVA dedutível" value={eur(vat)} />
      <Stat label="Total c/ IVA" value={eur(net + vat)} />
      <Stat label="Por pagar" value={eur(unpaid)} tone="amber" />
    </div>
  );
}

export default function DespesasPage() {
  return (
    <CrudPage
      resource="expenses"
      title="Despesas"
      description="Compras, combustível, subcontratações e custos fixos. Associe à obra para calcular margens."
      singular="despesa"
      fields={expenseFields}
      defaults={() => expenseDefaults()}
      onFieldChange={expenseFieldChange}
      columns={expenseColumns}
      dateRange
      filters={[
        { name: "category", label: "Todas as categorias", options: opts.expenseCategory },
        { name: "paid", label: "Pagas e por pagar", options: [{ value: "true", label: "Pagas" }, { value: "false", label: "Por pagar" }] },
      ]}
      summary={(rows) => <Summary rows={rows} />}
    />
  );
}
