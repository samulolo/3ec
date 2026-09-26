"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleDollarSign, FileText, MapPin, Pencil, Trash2 } from "lucide-react";
import CrudPage from "@/components/admin/CrudPage";
import RecordModal from "@/components/admin/RecordModal";
import { Button, Card, DefinitionList, ErrorState, IconButton, PageHeader, Select, Spinner, StateBadge, Stat, Tabs, useFeedback } from "@/components/admin/ui";
import { useRecord } from "@/components/admin/hooks";
import { api } from "@/components/admin/client-api";
import { date, eur, todayISO } from "@/components/admin/format";
import {
  RelLink,
  eventColumns,
  eventDefaults,
  eventFields,
  expenseColumns,
  expenseDefaults,
  expenseFieldChange,
  expenseFields,
  invoiceColumns,
  invoiceDefaults,
  invoiceFieldChange,
  invoiceFields,
  jobFields,
  movementColumns,
  movementFields,
  paymentFields,
} from "@/components/admin/schemas";
import { JOB_PRIORITY, JOB_STATUS, opts } from "@/lib/admin/constants";

export default function ObraPage({ params }) {
  const { id } = params;
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const job = useRecord(`/api/admin/jobs/${id}`);
  const fin = useRecord(`/api/admin/job_financials/${id}`);
  const [tab, setTab] = useState("agenda");
  const [editing, setEditing] = useState(false);
  const [payment, setPayment] = useState(null);
  const [version, setVersion] = useState(0);

  if (job.loading && !job.data) return <Spinner />;
  if (job.error) return <ErrorState message={job.error} onRetry={job.reload} />;
  const j = job.data;
  const f = fin.data || {};
  const refreshFin = () => fin.reload();

  const setStatus = async (status) => {
    try {
      const body = { status };
      if (status === "concluida" && !j.completed_at) body.completed_at = todayISO();
      const json = await api(`/api/admin/jobs/${id}`, { method: "PATCH", body });
      job.setData(json.data);
      toast(`Estado: ${JOB_STATUS[status].label}.`);
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const remove = async () => {
    const ok = await confirm({ title: "Apagar obra", message: `Apagar a obra ${j.number}? As marcações da agenda são apagadas; despesas e faturas ficam sem obra associada.`, confirmLabel: "Apagar", danger: true });
    if (!ok) return;
    try {
      await api(`/api/admin/jobs/${id}`, { method: "DELETE" });
      toast("Obra apagada.");
      router.push("/dashboard/obras");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const costs = Number(f.expenses || 0) + Number(f.materials || 0);
  const marginPct = Number(j.value) > 0 ? Math.round((Number(f.margin || 0) / Number(j.value)) * 100) : null;

  return (
    <div>
      <PageHeader
        back={{ href: "/dashboard/obras", label: "Obras" }}
        title={j.title}
        description={`${j.number} · ${j.client?.name || ""}`}
        actions={
          <>
            <Select className="w-auto" value={j.status} onChange={(e) => setStatus(e.target.value)} options={opts.jobStatus} aria-label="Estado da obra" />
            <Button icon={Pencil} onClick={() => setEditing(true)}>Editar</Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5">
        <Stat label="Valor s/ IVA" value={eur(j.value)} />
        <Stat label="Custos" value={eur(costs)} helper={`Despesas ${eur(f.expenses)} · Material ${eur(f.materials)}`} tone="orange" />
        <Stat label="Margem" value={eur(f.margin ?? j.value)} helper={marginPct !== null ? `${marginPct}% do valor` : undefined} tone={Number(f.margin) < 0 ? "red" : "emerald"} />
        <Stat label="Faturado c/ IVA" value={eur(f.invoiced)} />
        <Stat label="Recebido" value={eur(f.received)} tone="emerald" helper={`Em dívida ${eur(Number(f.invoiced || 0) - Number(f.received || 0))}`} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "agenda", label: "Agenda" },
              { value: "despesas", label: "Despesas" },
              { value: "material", label: "Material" },
              { value: "faturas", label: "Faturação" },
            ]}
          />
          {tab === "agenda" && (
            <CrudPage
              embedded
              resource="events"
              params={{ job_id: id }}
              columns={eventColumns.filter((c) => c.key !== "job")}
              fields={eventFields}
              defaults={() => ({ ...eventDefaults(), client_id: j.client_id, location: j.address, title: `Medição — ${j.title}` })}
              singular="marcação"
              minWidth={520}
            />
          )}
          {tab === "despesas" && (
            <CrudPage
              embedded
              resource="expenses"
              params={{ job_id: id }}
              columns={expenseColumns.filter((c) => c.key !== "job")}
              fields={expenseFields}
              defaults={() => expenseDefaults()}
              onFieldChange={expenseFieldChange}
              singular="despesa"
              onChanged={refreshFin}
              minWidth={520}
            />
          )}
          {tab === "material" && (
            <CrudPage
              embedded
              resource="stock_movements"
              params={{ job_id: id, type: "saida" }}
              columns={movementColumns.filter((c) => c.key !== "job")}
              fields={movementFields}
              defaults={{ type: "saida", quantity: 1, moved_at: todayISO() }}
              singular="saída de material"
              canEdit={false}
              onChanged={refreshFin}
              minWidth={520}
            />
          )}
          {tab === "faturas" && (
            <CrudPage
              key={`inv${version}`}
              embedded
              resource="invoices"
              params={{ job_id: id }}
              columns={invoiceColumns.filter((c) => c.key !== "client")}
              fields={invoiceFields}
              defaults={() => invoiceDefaults({ client_id: j.client_id, quote_id: j.quote_id, description: j.title })}
              onFieldChange={invoiceFieldChange}
              singular="fatura"
              onChanged={refreshFin}
              minWidth={520}
              rowActions={(r) =>
                ["pendente", "parcial"].includes(r.status) && (
                  <IconButton
                    icon={CircleDollarSign}
                    label="Registar recebimento"
                    onClick={() => setPayment({ invoice_id: r.id, amount: Math.round((Number(r.total) - Number(r.amount_paid)) * 100) / 100, paid_at: todayISO(), method: "transferencia" })}
                  />
                )
              }
            />
          )}
        </div>

        <div className="space-y-6">
          <Card title="Detalhes" actions={<Button size="sm" variant="ghost" icon={Trash2} onClick={remove}>Apagar</Button>}>
            <div className="mb-4 flex flex-wrap gap-2">
              <StateBadge map={JOB_STATUS} value={j.status} />
              <StateBadge map={JOB_PRIORITY} value={j.priority} />
            </div>
            <DefinitionList
              items={[
                { label: "Cliente", value: <RelLink href={`/dashboard/clientes/${j.client_id}`}>{j.client?.name}</RelLink>, wide: true },
                { label: "Contacto", value: [j.client?.phone, j.client?.email].filter(Boolean).join("\n"), wide: true },
                {
                  label: "Morada",
                  wide: true,
                  value: j.address ? (
                    <a className="inline-flex items-start gap-1 hover:underline" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(j.address)}`}>
                      <MapPin size={14} className="mt-0.5 shrink-0" />
                      {j.address}
                    </a>
                  ) : null,
                },
                { label: "Início", value: date(j.start_date) },
                { label: "Prazo", value: date(j.due_date) },
                { label: "Responsável", value: j.lead?.name },
                { label: "Concluída", value: j.completed_at ? date(j.completed_at) : null },
                { label: "Orçamento", value: j.quote ? <RelLink href={`/dashboard/orcamentos/${j.quote.id}`}>{j.quote.number}</RelLink> : null, wide: true },
                { label: "Notas", value: j.notes, wide: true },
              ]}
            />
            {j.quote && (
              <Button className="mt-4 w-full" icon={FileText} href={`/dashboard/orcamentos/${j.quote.id}`}>
                Abrir orçamento
              </Button>
            )}
          </Card>
        </div>
      </div>

      <RecordModal open={editing} onClose={() => setEditing(false)} resource="jobs" fields={jobFields} record={j} title="Editar obra" onSaved={(row) => { job.setData(row); refreshFin(); }} />
      <RecordModal
        open={Boolean(payment)}
        onClose={() => setPayment(null)}
        resource="payments"
        fields={paymentFields}
        record={payment}
        title="Registar recebimento"
        onSaved={() => {
          setVersion((v) => v + 1);
          refreshFin();
        }}
      />
    </div>
  );
}
