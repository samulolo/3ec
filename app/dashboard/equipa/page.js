"use client";

import CrudPage from "@/components/admin/CrudPage";
import { Badge } from "@/components/admin/ui";
import { eur } from "@/components/admin/format";
import { teamFields } from "@/components/admin/schemas";

export default function EquipaPage() {
  return (
    <CrudPage
      resource="team"
      title="Equipa"
      description="Membros da equipa para atribuir obras e marcações na agenda."
      singular="membro"
      fields={teamFields}
      defaults={{ active: true }}
      filters={[{ name: "active", label: "Todos", options: [{ value: "true", label: "Ativos" }, { value: "false", label: "Inativos" }] }]}
      columns={[
        { key: "name", label: "Nome", render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
        { key: "role", label: "Função" },
        { key: "phone", label: "Telefone", render: (r) => (r.phone ? <a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a> : "—") },
        { key: "hourly_cost", label: "Custo/hora", align: "right", hideBelow: "md", render: (r) => (r.hourly_cost ? eur(r.hourly_cost) : "—") },
        { key: "active", label: "Estado", render: (r) => (r.active ? <Badge tone="emerald">Ativo</Badge> : <Badge>Inativo</Badge>) },
      ]}
    />
  );
}
