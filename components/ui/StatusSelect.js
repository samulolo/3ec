import { useState } from "react";
import StatusBadge from "./StatusBadge";
import { ChevronDown, Import } from "lucide-react";
import { STATUS_ORDER } from "@/app/dashboard/page";
import { STATUS_CONFIG } from "@/app/dashboard/page";
import clsx from "clsx";


function StatusSelect({ contactId, currentStatus, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSelect = async (status) => {
    setLoading(true);
    setOpen(false);
    await onUpdate(contactId, status);
    setLoading(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:border-slate-400 hover:bg-slate-50 disabled:opacity-60"
      >
        <StatusBadge status={currentStatus} />
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-slate-800" />
        ) : (
          <ChevronDown size={15} className="text-slate-400" />
        )}
      </button>

      {open && (
        <>
          <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 min-w-56 overflow-hidden rounded-md border border-slate-200 bg-white">
            {STATUS_ORDER.map((status) => {
              const cfg = STATUS_CONFIG[status];
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleSelect(status)}
                  className={clsx(
                    "flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-slate-50",
                    status === currentStatus && "bg-slate-50 font-semibold"
                  )}
                >
                  <span className={clsx("h-2.5 w-2.5 rounded-full", cfg.dot)} />
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}


export default StatusSelect