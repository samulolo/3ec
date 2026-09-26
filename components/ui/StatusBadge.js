
import { STATUS_CONFIG } from "@/lib/contact-status";
import clsx from "clsx";

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status || "Sem estado",
    tone: "bg-slate-50 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
  };

  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium", cfg.tone)}>
      <span className={clsx("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}


export default StatusBadge