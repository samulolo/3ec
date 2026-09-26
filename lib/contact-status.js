import { CUSTOMER_STATUS, CUSTOMER_STATUS_VALUES } from "@/lib/customer-model";

export const STATUS_CONFIG = {
  [CUSTOMER_STATUS.NEW]: { label: "Novo", shortLabel: "Novos", tone: "bg-blue-50 text-blue-700 border-blue-200", dot: "bg-blue-500" },
  [CUSTOMER_STATUS.CONTACTING]: { label: "Em contacto", shortLabel: "Em contacto", tone: "bg-amber-50 text-amber-700 border-amber-200", dot: "bg-amber-500" },
  [CUSTOMER_STATUS.QUOTE_SENT]: { label: "Orçamento enviado", shortLabel: "Orçamentos", tone: "bg-emerald-50 text-emerald-700 border-emerald-200", dot: "bg-emerald-500" },
  [CUSTOMER_STATUS.CLOSED]: { label: "Fechado", shortLabel: "Fechados", tone: "bg-slate-100 text-slate-800 border-slate-300", dot: "bg-slate-700" },
  [CUSTOMER_STATUS.CANCELED]: { label: "Cancelado", shortLabel: "Cancelados", tone: "bg-red-50 text-red-700 border-red-200", dot: "bg-red-500" },
};

export const STATUS_ORDER = CUSTOMER_STATUS_VALUES;
