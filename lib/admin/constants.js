// Constantes partilhadas (cliente + servidor): estados, categorias e rótulos.
// Os valores têm de coincidir com os CHECK da migração 002_gestao.sql.

function options(map) {
  return Object.entries(map).map(([value, cfg]) => ({ value, label: typeof cfg === "string" ? cfg : cfg.label }));
}

// Tons reutilizáveis para badges
export const TONES = {
  blue: "bg-blue-50 text-blue-700 border-blue-200",
  amber: "bg-amber-50 text-amber-700 border-amber-200",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200",
  slate: "bg-slate-100 text-slate-700 border-slate-300",
  red: "bg-red-50 text-red-700 border-red-200",
  violet: "bg-violet-50 text-violet-700 border-violet-200",
  sky: "bg-sky-50 text-sky-700 border-sky-200",
  orange: "bg-orange-50 text-orange-700 border-orange-200",
};

export const QUOTE_STATUS = {
  rascunho: { label: "Rascunho", tone: "slate" },
  enviado: { label: "Enviado", tone: "blue" },
  aceite: { label: "Aceite", tone: "emerald" },
  recusado: { label: "Recusado", tone: "red" },
  expirado: { label: "Expirado", tone: "amber" },
};

export const JOB_STATUS = {
  por_agendar: { label: "Por agendar", tone: "amber" },
  agendada: { label: "Agendada", tone: "blue" },
  em_producao: { label: "Em produção", tone: "violet" },
  em_montagem: { label: "Em montagem", tone: "sky" },
  concluida: { label: "Concluída", tone: "emerald" },
  cancelada: { label: "Cancelada", tone: "red" },
};

export const JOB_PRIORITY = {
  baixa: { label: "Baixa", tone: "slate" },
  normal: { label: "Normal", tone: "blue" },
  alta: { label: "Alta", tone: "orange" },
  urgente: { label: "Urgente", tone: "red" },
};

export const EVENT_TYPE = {
  medicao: { label: "Medição", tone: "violet", color: "#7c3aed" },
  montagem: { label: "Montagem", tone: "sky", color: "#0284c7" },
  visita: { label: "Visita", tone: "amber", color: "#d97706" },
  entrega: { label: "Entrega", tone: "emerald", color: "#059669" },
  reuniao: { label: "Reunião", tone: "blue", color: "#2563eb" },
  outro: { label: "Outro", tone: "slate", color: "#475569" },
};

export const INVOICE_STATUS = {
  pendente: { label: "Pendente", tone: "amber" },
  parcial: { label: "Parcial", tone: "blue" },
  paga: { label: "Paga", tone: "emerald" },
  anulada: { label: "Anulada", tone: "red" },
};

export const INVOICE_KIND = {
  adiantamento: "Adiantamento",
  fatura: "Fatura",
};

export const PAYMENT_METHOD = {
  transferencia: "Transferência",
  mbway: "MB Way",
  multibanco: "Multibanco",
  numerario: "Numerário",
  cheque: "Cheque",
  outro: "Outro",
};

export const EXPENSE_CATEGORY = {
  material: "Material",
  subcontratacao: "Subcontratação",
  combustivel: "Combustível",
  viatura: "Viatura",
  ferramentas: "Ferramentas",
  salarios: "Salários",
  renda: "Renda",
  seguros: "Seguros",
  marketing: "Marketing",
  impostos: "Impostos e taxas",
  outros: "Outros",
};

export const PRODUCT_TYPE = {
  material: "Material",
  servico: "Serviço",
};

export const CLIENT_TYPE = {
  particular: "Particular",
  empresa: "Empresa",
};

export const STOCK_MOVEMENT_TYPE = {
  entrada: { label: "Entrada", tone: "emerald" },
  saida: { label: "Saída", tone: "orange" },
  ajuste: { label: "Ajuste", tone: "slate" },
};

export const VAT_RATES = [23, 13, 6, 0];

export const UNITS = ["un", "m", "m²", "ml", "kg", "h", "vg", "cx"];

export const opts = {
  quoteStatus: options(QUOTE_STATUS),
  jobStatus: options(JOB_STATUS),
  jobPriority: options(JOB_PRIORITY),
  eventType: options(EVENT_TYPE),
  invoiceStatus: options(INVOICE_STATUS),
  invoiceKind: options(INVOICE_KIND),
  paymentMethod: options(PAYMENT_METHOD),
  expenseCategory: options(EXPENSE_CATEGORY),
  productType: options(PRODUCT_TYPE),
  clientType: options(CLIENT_TYPE),
  stockMovementType: options(STOCK_MOVEMENT_TYPE),
  vatRates: VAT_RATES.map((v) => ({ value: v, label: `${v}%` })),
  units: UNITS.map((u) => ({ value: u, label: u })),
};

export function labelOf(map, value) {
  const cfg = map?.[value];
  if (!cfg) return value ?? "—";
  return typeof cfg === "string" ? cfg : cfg.label;
}
