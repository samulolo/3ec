"use client";

import CrudPage from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { clientFields } from "@/components/admin/schemas";
import { CLIENT_TYPE, labelOf, opts } from "@/lib/admin/constants";

export default function ClientesPage() {
  return (
    <CrudPage
      resource="clients"
      title="Clientes"
      description="Ficha de clientes com histórico de orçamentos, obras e faturação."
      singular="cliente"
      fields={clientFields}
      defaults={{ type: "particular" }}
      rowHref={(r) => `/dashboard/clientes/${r.id}`}
      canDelete={false}
      searchPlaceholder="Pesquisar nome, email, telefone, NIF..."
      filters={[{ name: "type", label: "Todos os tipos", options: opts.clientType }]}
      columns={[
        {
          key: "name",
          label: "Cliente",
          render: (r) => (
            <div>
              <p className="font-medium text-slate-900">{r.name}</p>
              {r.email && <p className="text-xs text-slate-400">{r.email}</p>}
            </div>
          ),
        },
        { key: "phone", label: "Telefone", render: (r) => (r.phone ? <a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a> : "—") },
        { key: "city", label: "Localidade", hideBelow: "md" },
        { key: "nif", label: "NIF", hideBelow: "lg" },
        { key: "type", label: "Tipo", hideBelow: "md", render: (r) => <Badge>{labelOf(CLIENT_TYPE, r.type)}</Badge> },
      ]}
    />
  );
}
