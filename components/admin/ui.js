"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import Link from "next/link";
import clsx from "clsx";
import { AlertCircle, CheckCircle2, Loader2, X } from "lucide-react";
import { TONES, labelOf } from "@/lib/admin/constants";

// ── Botões ──────────────────────────────────────────────
const BTN = {
  primary: "bg-slate-900 text-white hover:bg-slate-700 border border-slate-900",
  secondary: "bg-white text-slate-700 border border-slate-300 hover:bg-slate-50 hover:border-slate-400",
  ghost: "bg-transparent text-slate-600 border border-transparent hover:bg-slate-100",
  danger: "bg-white text-red-600 border border-red-200 hover:bg-red-50",
  success: "bg-emerald-600 text-white border border-emerald-600 hover:bg-emerald-700",
};

export function Button({ variant = "secondary", size = "md", icon: Icon, loading, className, children, href, ...props }) {
  const cls = clsx(
    "inline-flex items-center justify-center gap-2 rounded-md font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap",
    size === "sm" ? "px-2.5 py-1.5 text-xs" : "px-3.5 py-2 text-sm",
    BTN[variant],
    className
  );
  const content = (
    <>
      {loading ? <Loader2 size={size === "sm" ? 13 : 15} className="animate-spin" /> : Icon && <Icon size={size === "sm" ? 13 : 15} />}
      {children}
    </>
  );
  if (href) {
    return (
      <Link href={href} className={cls} {...props}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" {...props} className={cls} disabled={loading || props.disabled}>
      {content}
    </button>
  );
}

export function IconButton({ icon: Icon, label, className, tone = "default", ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={clsx(
        "inline-flex h-8 w-8 items-center justify-center rounded-md border transition-colors disabled:opacity-40",
        tone === "danger"
          ? "border-transparent text-slate-400 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
          : "border-transparent text-slate-500 hover:border-slate-200 hover:bg-white hover:text-slate-900",
        className
      )}
      {...props}
    >
      <Icon size={15} />
    </button>
  );
}

// ── Formulário ─────────────────────────────────────────
// Largura por defeito w-full, a menos que a className traga uma largura própria
const withWidth = (className) => (/(^|\s)(w-|min-w-)/.test(className || "") ? "" : "w-full");

const INPUT =
  "rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 placeholder-slate-400 outline-none transition focus:border-slate-700 focus:ring-2 focus:ring-slate-900/5 disabled:bg-slate-50";

export function Field({ label, error, help, required, className, children, htmlFor }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1 block text-xs font-medium text-slate-600">
          {label}
          {required && <span className="text-red-500"> *</span>}
        </label>
      )}
      {children}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : help ? <p className="mt-1 text-xs text-slate-400">{help}</p> : null}
    </div>
  );
}

export function Input({ className, ...props }) {
  return <input className={clsx(INPUT, withWidth(className), className)} {...props} />;
}

export function Textarea({ className, rows = 3, ...props }) {
  return <textarea rows={rows} className={clsx(INPUT, withWidth(className), "resize-y", className)} {...props} />;
}

export function Select({ options = [], placeholder, className, ...props }) {
  return (
    <select className={clsx(INPUT, withWidth(className), "pr-8", className)} {...props}>
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.map((o) => (
        <option key={String(o.value)} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Checkbox({ label, checked, onChange, ...props }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-slate-700">
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-900"
        checked={Boolean(checked)}
        onChange={(e) => onChange?.(e.target.checked)}
        {...props}
      />
      {label}
    </label>
  );
}

// ── Layout ─────────────────────────────────────────────
export function PageHeader({ title, description, actions, back }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back && (
          <Link href={back.href} className="mb-2 inline-block text-xs font-medium text-slate-500 hover:text-slate-900">
            ← {back.label}
          </Link>
        )}
        <h1 className="truncate font-heading text-2xl font-semibold text-slate-900">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-500">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function Card({ title, actions, className, bodyClassName, children }) {
  return (
    <section className={clsx("rounded-lg border border-slate-200 bg-white", className)}>
      {(title || actions) && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
          <h2 className="font-heading text-sm font-semibold text-slate-900">{title}</h2>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </div>
      )}
      <div className={bodyClassName ?? "p-5"}>{children}</div>
    </section>
  );
}

export function Stat({ label, value, helper, icon: Icon, tone = "slate", href }) {
  const body = (
    <div className={clsx("h-full rounded-lg border border-slate-200 bg-white p-4 transition-colors", href && "hover:border-slate-300")}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-medium text-slate-500">{label}</p>
        {Icon && (
          <span className={clsx("flex h-8 w-8 items-center justify-center rounded-md border", TONES[tone])}>
            <Icon size={15} />
          </span>
        )}
      </div>
      <p className="mt-2 font-heading text-2xl font-semibold text-slate-900">{value}</p>
      {helper && <p className="mt-1 text-xs text-slate-400">{helper}</p>}
    </div>
  );
  return href ? <Link href={href}>{body}</Link> : body;
}

export function Badge({ tone = "slate", children, className }) {
  return (
    <span className={clsx("inline-flex items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium", TONES[tone] || TONES.slate, className)}>
      {children}
    </span>
  );
}

/** Badge a partir de um mapa de estados { value: { label, tone } } */
export function StateBadge({ map, value }) {
  const cfg = map?.[value];
  return <Badge tone={cfg?.tone || "slate"}>{labelOf(map, value)}</Badge>;
}

export function Spinner({ label = "A carregar..." }) {
  return (
    <div className="flex min-h-40 items-center justify-center gap-3 text-sm text-slate-400">
      <Loader2 size={18} className="animate-spin" />
      {label}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center px-6 py-10 text-center">
      {Icon && <Icon size={32} className="mb-3 text-slate-300" />}
      <p className="font-heading text-sm font-semibold text-slate-900">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-slate-500">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="flex min-h-40 flex-col items-center justify-center px-6 py-8 text-center">
      <AlertCircle size={28} className="mb-2 text-red-400" />
      <p className="text-sm font-medium text-slate-800">Não foi possível carregar</p>
      <p className="mt-1 max-w-md text-sm text-slate-500">{message}</p>
      {onRetry && (
        <Button className="mt-4" size="sm" onClick={onRetry}>
          Tentar novamente
        </Button>
      )}
    </div>
  );
}

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className="mb-5 flex gap-1 overflow-x-auto border-b border-slate-200">
      {tabs.map((t) => (
        <button
          key={t.value}
          type="button"
          onClick={() => onChange(t.value)}
          className={clsx(
            "-mb-px whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium transition-colors",
            value === t.value ? "border-slate-900 text-slate-900" : "border-transparent text-slate-500 hover:text-slate-800"
          )}
        >
          {t.label}
          {t.count !== undefined && <span className="ml-1.5 text-xs text-slate-400">{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

export function DefinitionList({ items }) {
  return (
    <dl className="grid gap-x-6 gap-y-3 text-sm sm:grid-cols-2">
      {items
        .filter((i) => i && i.value !== undefined)
        .map((i) => (
          <div key={i.label} className={clsx(i.wide && "sm:col-span-2")}>
            <dt className="text-xs font-medium text-slate-400">{i.label}</dt>
            <dd className="mt-0.5 whitespace-pre-line text-slate-800">{i.value || "—"}</dd>
          </div>
        ))}
    </dl>
  );
}

// ── Modal ──────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer, size = "md" }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose?.();
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/40 p-0 sm:items-center sm:p-4" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        onMouseDown={(e) => e.stopPropagation()}
        className={clsx(
          "flex max-h-[92vh] w-full flex-col rounded-t-xl bg-white shadow-xl sm:rounded-xl",
          size === "sm" ? "sm:max-w-md" : size === "lg" ? "sm:max-w-3xl" : "sm:max-w-xl"
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-heading text-base font-semibold text-slate-900">{title}</h2>
          <IconButton icon={X} label="Fechar" onClick={onClose} />
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex justify-end gap-2 border-t border-slate-100 px-5 py-3">{footer}</div>}
      </div>
    </div>
  );
}

// ── Toasts e confirmações ─────────────────────────────
const FeedbackContext = createContext(null);

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [confirmState, setConfirmState] = useState(null);
  const idRef = useRef(0);

  const toast = useCallback((message, type = "success") => {
    const id = ++idRef.current;
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 4000);
  }, []);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setConfirmState({ ...(typeof options === "string" ? { message: options } : options), resolve });
      }),
    []
  );

  const close = (value) => {
    confirmState?.resolve(value);
    setConfirmState(null);
  };

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[60] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className={clsx(
              "pointer-events-auto flex items-start gap-2.5 rounded-lg border bg-white px-4 py-3 text-sm shadow-lg",
              t.type === "error" ? "border-red-200 text-red-800" : "border-emerald-200 text-emerald-800"
            )}
          >
            {t.type === "error" ? <AlertCircle size={16} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={16} className="mt-0.5 shrink-0" />}
            <span className="flex-1">{t.message}</span>
          </div>
        ))}
      </div>
      <Modal
        open={Boolean(confirmState)}
        onClose={() => close(false)}
        title={confirmState?.title || "Confirmar"}
        size="sm"
        footer={
          <>
            <Button onClick={() => close(false)}>Cancelar</Button>
            <Button variant={confirmState?.danger ? "danger" : "primary"} onClick={() => close(true)}>
              {confirmState?.confirmLabel || "Confirmar"}
            </Button>
          </>
        }
      >
        <p className="text-sm text-slate-600">{confirmState?.message}</p>
      </Modal>
    </FeedbackContext.Provider>
  );
}

export function useFeedback() {
  const ctx = useContext(FeedbackContext);
  if (!ctx) return { toast: () => {}, confirm: async (o) => window.confirm(typeof o === "string" ? o : o.message) };
  return ctx;
}
