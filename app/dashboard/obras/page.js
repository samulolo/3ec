"use client";

import CrudPage from "@/components/admin/CrudPage";
import { Stat } from "@/components/admin/ui";
import { eur } from "@/components/admin/format";
import { jobColumns, jobFields } from "@/components/admin/schemas";
import { JOB_STATUS, opts } from "@/lib/admin/constants";

function Summary({ rows }) {
  const active = rows.filter((r) => !["concluida", "cancelada"].includes(r.status));
  const by = (s) => rows.filter((r) => r.status === s).length;
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Obras ativas" value={active.length} helper={eur(active.reduce((s, r) => s + Number(r.value), 0))} />
      <Stat label={JOB_STATUS.por_agendar.label} value={by("por_agendar")} tone="amber" />
      <Stat label="Em curso" value={by("agendada") + by("em_producao") + by("em_montagem")} tone="blue" />
      <Stat label="Concluídas" value={by("concluida")} tone="emerald" />
    </div>
  );
}

export default function ObrasPage() {
  return (
    <CrudPage
      resource="jobs"
      title="Obras"
      description="Trabalhos adjudicados: planeamento, produção, montagem e custos."
      singular="obra"
      fields={jobFields}
      defaults={{ status: "por_agendar", priority: "normal", value: 0 }}
      columns={jobColumns}
      canDelete={false}
      rowHref={(r) => `/dashboard/obras/${r.id}`}
      filters={[
        { name: "status", label: "Todos os estados", options: opts.jobStatus },
        { name: "priority", label: "Todas as prioridades", options: opts.jobPriority },
      ]}
      searchPlaceholder="Pesquisar número, título, morada..."
      summary={(rows) => <Summary rows={rows} />}
    />
  );
}
