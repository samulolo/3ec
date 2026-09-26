"use client";

import { useState } from "react";
import { CircleDollarSign } from "lucide-react";
import CrudPage from "@/components/admin/CrudPage";
import RecordModal from "@/components/admin/RecordModal";
import { IconButton, Stat, Tabs } from "@/components/admin/ui";
import { eur, todayISO } from "@/components/admin/format";
import {
  invoiceColumns,
  invoiceDefaults,
  invoiceFieldChange,
  invoiceFields,
  paymentColumns,
  paymentFields,
} from "@/components/admin/schemas";
import { opts } from "@/lib/admin/constants";

function InvoiceSummary({ rows }) {
  const valid = rows.filter((r) => r.status !== "anulada");
  const total = valid.reduce((s, r) => s + Number(r.total), 0);
  const paid = valid.reduce((s, r) => s + Number(r.amount_paid), 0);
  const today = todayISO();
  const overdue = valid.filter((r) => r.due_date && r.due_date < today && r.status !== "paga").reduce((s, r) => s + Number(r.total) - Number(r.amount_paid), 0);
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Faturado (c/ IVA)" value={eur(total)} helper={`${valid.length} registos`} />
      <Stat label="Recebido" value={eur(paid)} tone="emerald" />
      <Stat label="Em dívida" value={eur(total - paid)} tone="amber" />
      <Stat label="Vencido" value={eur(overdue)} tone="red" />
    </div>
  );
}

export default function FaturacaoPage() {
  const [tab, setTab] = useState("faturas");
  const [payment, setPayment] = useState(null);
  const [version, setVersion] = useState(0);

  return (
    <div>
      <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
        Registo interno de faturação e recebimentos. A fatura legal deve ser emitida em software certificado pela AT — guarde aqui o respetivo número.
      </div>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "faturas", label: "Faturas" },
          { value: "pagamentos", label: "Recebimentos" },
        ]}
      />
      {tab === "faturas" ? (
        <CrudPage
          key={`i${version}`}
          resource="invoices"
          title="Faturação"
          description="Faturas e adiantamentos emitidos, com controlo de valores em dívida."
          singular="fatura"
          fields={invoiceFields}
          defaults={() => invoiceDefaults()}
          onFieldChange={invoiceFieldChange}
          columns={invoiceColumns}
          dateRange
          filters={[
            { name: "status", label: "Todos os estados", options: opts.invoiceStatus },
            { name: "kind", label: "Todos os tipos", options: opts.invoiceKind },
          ]}
          searchPlaceholder="Pesquisar nº, referência, descrição..."
          summary={(rows) => <InvoiceSummary rows={rows} />}
          rowActions={(r) =>
            ["pendente", "parcial"].includes(r.status) && (
              <IconButton
                icon={CircleDollarSign}
                label="Registar recebimento"
                onClick={() =>
                  setPayment({ invoice_id: r.id, amount: Math.round((Number(r.total) - Number(r.amount_paid)) * 100) / 100, paid_at: todayISO(), method: "transferencia" })
                }
              />
            )
          }
        />
      ) : (
        <CrudPage
          key={`p${version}`}
          resource="payments"
          title="Recebimentos"
          description="Pagamentos recebidos dos clientes. O estado da fatura é atualizado automaticamente."
          singular="recebimento"
          fields={paymentFields}
          defaults={{ paid_at: todayISO(), method: "transferencia" }}
          columns={paymentColumns}
          dateRange
          filters={[{ name: "method", label: "Todos os métodos", options: opts.paymentMethod }]}
          summary={(rows) => (
            <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Stat label="Total recebido" value={eur(rows.reduce((s, r) => s + Number(r.amount), 0))} tone="emerald" helper={`${rows.length} recebimentos`} />
            </div>
          )}
        />
      )}
      <RecordModal
        open={Boolean(payment)}
        onClose={() => setPayment(null)}
        resource="payments"
        fields={paymentFields}
        record={payment}
        title="Registar recebimento"
        onSaved={() => setVersion((v) => v + 1)}
      />
    </div>
  );
}
