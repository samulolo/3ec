"use client";

import { Plus } from "lucide-react";
import CrudPage from "@/components/admin/CrudPage";
import { Button, Stat } from "@/components/admin/ui";
import { eur } from "@/components/admin/format";
import { quoteColumns } from "@/components/admin/quoteColumns";
import { opts } from "@/lib/admin/constants";

function Summary({ rows }) {
  const sum = (status) => rows.filter((r) => r.status === status).reduce((s, r) => s + Number(r.total), 0);
  const count = (status) => rows.filter((r) => r.status === status).length;
  const decided = count("aceite") + count("recusado") + count("expirado");
  return (
    <div className="mb-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
      <Stat label="Rascunhos" value={count("rascunho")} helper={eur(sum("rascunho"))} />
      <Stat label="Enviados (a aguardar)" value={count("enviado")} helper={eur(sum("enviado"))} tone="blue" />
      <Stat label="Aceites" value={count("aceite")} helper={eur(sum("aceite"))} tone="emerald" />
      <Stat label="Taxa de aceitação" value={decided ? `${Math.round((count("aceite") / decided) * 100)}%` : "—"} helper="Aceites / decididos" />
    </div>
  );
}

export default function OrcamentosPage() {
  return (
    <CrudPage
      resource="quotes"
      title="Orçamentos"
      description="Crie orçamentos com linhas e IVA, gere o PDF e envie ao cliente."
      singular="orçamento"
      columns={quoteColumns}
      fields={[]}
      canCreate={false}
      canEdit={false}
      canDelete={false}
      rowHref={(r) => `/dashboard/orcamentos/${r.id}`}
      headerActions={<Button variant="primary" icon={Plus} href="/dashboard/orcamentos/novo">Novo orçamento</Button>}
      filters={[{ name: "status", label: "Todos os estados", options: opts.quoteStatus }]}
      dateRange
      searchPlaceholder="Pesquisar número ou assunto..."
      summary={(rows) => <Summary rows={rows} />}
    />
  );
}
