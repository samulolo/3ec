"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Mail, Pencil, Phone, Trash2 } from "lucide-react";
import CrudPage from "@/components/admin/CrudPage";
import RecordModal from "@/components/admin/RecordModal";
import { Button, Card, DefinitionList, ErrorState, PageHeader, Spinner, Stat, Tabs, useFeedback } from "@/components/admin/ui";
import { useList, useRecord } from "@/components/admin/hooks";
import { api } from "@/components/admin/client-api";
import { eur } from "@/components/admin/format";
import { quoteColumns } from "@/components/admin/quoteColumns";
import {
  clientFields,
  eventColumns,
  eventDefaults,
  eventFields,
  invoiceColumns,
  invoiceDefaults,
  invoiceFieldChange,
  invoiceFields,
  jobColumns,
  jobFields,
} from "@/components/admin/schemas";
import { CLIENT_TYPE, labelOf } from "@/lib/admin/constants";

export default function ClientePage({ params }) {
  const { id } = params;
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const client = useRecord(`/api/admin/clients/${id}`);
  const invoices = useList("invoices", { client_id: id, fields: "id,total,amount_paid,status" });
  const quotes = useList("quotes", { client_id: id, fields: "id,total,status" });
  const [tab, setTab] = useState("orcamentos");
  const [editing, setEditing] = useState(false);

  const stats = useMemo(() => {
    const inv = invoices.data.filter((i) => i.status !== "anulada");
    return {
      quoted: quotes.data.reduce((s, q) => s + Number(q.total), 0),
      accepted: quotes.data.filter((q) => q.status === "aceite").reduce((s, q) => s + Number(q.total), 0),
      invoiced: inv.reduce((s, i) => s + Number(i.total), 0),
      balance: inv.reduce((s, i) => s + Number(i.total) - Number(i.amount_paid), 0),
    };
  }, [invoices.data, quotes.data]);

  if (client.loading && !client.data) return <Spinner />;
  if (client.error) return <ErrorState message={client.error} onRetry={client.reload} />;
  const c = client.data;

  const remove = async () => {
    const ok = await confirm({ title: "Apagar cliente", message: `Apagar ${c.name}? Só é possível se não tiver orçamentos, obras ou faturas.`, confirmLabel: "Apagar", danger: true });
    if (!ok) return;
    try {
      await api(`/api/admin/clients/${id}`, { method: "DELETE" });
      toast("Cliente apagado.");
      router.push("/dashboard/clientes");
    } catch (err) {
      toast(err.message, "error");
    }
  };

  return (
    <div>
      <PageHeader
        back={{ href: "/dashboard/clientes", label: "Clientes" }}
        title={c.name}
        description={[labelOf(CLIENT_TYPE, c.type), c.nif && `NIF ${c.nif}`, c.city].filter(Boolean).join(" · ")}
        actions={
          <>
            {c.phone && <Button href={`tel:${c.phone}`} icon={Phone}>Ligar</Button>}
            {c.email && <Button href={`mailto:${c.email}`} icon={Mail}>Email</Button>}
            <Button icon={Pencil} onClick={() => setEditing(true)}>Editar</Button>
            <Button variant="primary" icon={FileText} href={`/dashboard/orcamentos/novo?client=${id}`}>Novo orçamento</Button>
          </>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat label="Orçamentado" value={eur(stats.quoted)} helper={`${quotes.data.length} orçamentos`} />
        <Stat label="Adjudicado" value={eur(stats.accepted)} tone="emerald" />
        <Stat label="Faturado" value={eur(stats.invoiced)} />
        <Stat label="Em dívida" value={eur(stats.balance)} tone={stats.balance > 0 ? "amber" : "slate"} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          <Tabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: "orcamentos", label: "Orçamentos" },
              { value: "obras", label: "Obras" },
              { value: "faturas", label: "Faturação" },
              { value: "agenda", label: "Agenda" },
            ]}
          />
          {tab === "orcamentos" && (
            <CrudPage
              embedded
              resource="quotes"
              params={{ client_id: id }}
              columns={quoteColumns.filter((col) => col.key !== "client")}
              fields={[]}
              canCreate={false}
              canEdit={false}
              canDelete={false}
              singular="orçamento"
              rowHref={(r) => `/dashboard/orcamentos/${r.id}`}
              headerActions={<Button size="sm" icon={FileText} href={`/dashboard/orcamentos/novo?client=${id}`}>Novo orçamento</Button>}
              minWidth={560}
            />
          )}
          {tab === "obras" && (
            <CrudPage
              embedded
              resource="jobs"
              params={{ client_id: id }}
              columns={jobColumns.filter((col) => col.key !== "client")}
              fields={jobFields}
              defaults={{ status: "por_agendar", priority: "normal", address: [c.address, c.postal_code, c.city].filter(Boolean).join(", ") }}
              singular="obra"
              canDelete={false}
              rowHref={(r) => `/dashboard/obras/${r.id}`}
              minWidth={560}
            />
          )}
          {tab === "faturas" && (
            <CrudPage
              embedded
              resource="invoices"
              params={{ client_id: id }}
              columns={invoiceColumns.filter((col) => col.key !== "client")}
              fields={invoiceFields}
              defaults={() => invoiceDefaults()}
              onFieldChange={invoiceFieldChange}
              singular="fatura"
              onChanged={invoices.reload}
              minWidth={560}
            />
          )}
          {tab === "agenda" && (
            <CrudPage embedded resource="events" params={{ client_id: id }} columns={eventColumns} fields={eventFields} defaults={eventDefaults} singular="marcação" minWidth={560} />
          )}
        </div>

        <Card title="Dados do cliente" actions={<Button size="sm" variant="ghost" icon={Trash2} onClick={remove}>Apagar</Button>}>
          <DefinitionList
            items={[
              { label: "Email", value: c.email, wide: true },
              { label: "Telefone", value: c.phone, wide: true },
              { label: "Morada", value: [c.address, [c.postal_code, c.city].filter(Boolean).join(" ")].filter(Boolean).join("\n"), wide: true },
              { label: "NIF", value: c.nif, wide: true },
              { label: "Notas", value: c.notes, wide: true },
            ]}
          />
        </Card>
      </div>

      <RecordModal
        open={editing}
        onClose={() => setEditing(false)}
        resource="clients"
        fields={clientFields}
        record={c}
        title="Editar cliente"
        onSaved={(row) => client.setData(row)}
      />
    </div>
  );
}
