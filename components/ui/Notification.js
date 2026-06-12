"use client";

import { useEffect, useState } from "react";
import { CheckCircle, XCircle, X } from "lucide-react";
import clsx from "clsx";

const VARIANTS = {
  success: {
    icon: CheckCircle,
    container: "bg-white border border-emerald-200 shadow-md",
    icon:  "text-emerald-500",
    title: "text-emerald-800",
    body:  "text-emerald-700",
    bar:   "bg-emerald-500",
  },
  error: {
    icon: XCircle,
    container: "bg-white border border-red-200 shadow-md",
    icon:  "text-red-500",
    title: "text-red-800",
    body:  "text-red-700",
    bar:   "bg-red-500",
  },
};

/**
 * Notification — toast de feedback inline ou flutuante.
 *
 * Props:
 *  - type:     "success" | "error"
 *  - title:    texto principal (obrigatório)
 *  - message:  texto secundário (opcional)
 *  - duration: ms até desaparecer (default 4000; 0 = manual)
 *  - onClose:  callback ao fechar
 *  - floating: boolean — se true posiciona-se fixed no canto superior direito
 */
export default function Notification({
  type = "success",
  title,
  message,
  duration = 4000,
  onClose,
  floating = false,
}) {
  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(100);

  const v = VARIANTS[type] ?? VARIANTS.success;
  const Icon = type === "success" ? CheckCircle : XCircle;

  useEffect(() => {
    if (!duration) return;

    const step = 50;
    const decrement = (step / duration) * 100;
    const interval = setInterval(() => {
      setProgress((p) => {
        if (p - decrement <= 0) {
          clearInterval(interval);
          handleClose();
          return 0;
        }
        return p - decrement;
      });
    }, step);

    return () => clearInterval(interval);
  }, [duration]);

  function handleClose() {
    setVisible(false);
    onClose?.();
  }

  if (!visible) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      className={clsx(
        "w-full max-w-sm overflow-hidden rounded-lg",
        v.container,
        floating && "fixed right-4 top-4 z-50"
      )}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <Icon size={18} className={clsx("mt-0.5 shrink-0", v.icon)} />
        <div className="flex-1 min-w-0">
          <p className={clsx("text-sm font-medium leading-snug", v.title)}>{title}</p>
          {message && (
            <p className={clsx("mt-0.5 text-xs leading-relaxed", v.body)}>{message}</p>
          )}
        </div>
        <button
          type="button"
          onClick={handleClose}
          className="shrink-0 text-slate-400 hover:text-slate-600 transition-colors"
          aria-label="Fechar notificação"
        >
          <X size={14} />
        </button>
      </div>

      {duration > 0 && (
        <div className="h-0.5 w-full bg-slate-100">
          <div
            className={clsx("h-full transition-all ease-linear", v.bar)}
            style={{ width: `${progress}%` }}
          />
        </div>
      )}
    </div>
  );
}
