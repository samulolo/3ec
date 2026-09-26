import { QUOTE_STATUS } from "@/lib/admin/constants";
import { StateBadge } from "./ui";
import { date, eur, todayISO } from "./format";

export const quoteColumns = [
  {
    key: "number",
    label: "Orçamento",
    render: (r) => (
      <div>
        <p className="font-medium text-slate-900">{r.number}</p>
        {r.title && <p className="max-w-xs truncate text-xs text-slate-400">{r.title}</p>}
      </div>
    ),
  },
  { key: "client", label: "Cliente", render: (r) => r.client?.name || "—" },
  { key: "issue_date", label: "Data", hideBelow: "md", render: (r) => date(r.issue_date) },
  {
    key: "valid_until",
    label: "Validade",
    hideBelow: "lg",
    render: (r) => {
      const expired = r.valid_until && r.valid_until < todayISO() && ["rascunho", "enviado"].includes(r.status);
      return <span className={expired ? "font-medium text-amber-600" : ""}>{date(r.valid_until)}</span>;
    },
  },
  { key: "status", label: "Estado", render: (r) => <StateBadge map={QUOTE_STATUS} value={r.status} /> },
  { key: "total", label: "Total c/ IVA", align: "right", render: (r) => <span className="font-medium">{eur(r.total)}</span> },
];
