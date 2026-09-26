// Definições de campos e colunas partilhadas entre páginas.
import Link from "next/link";
import {
  CLIENT_TYPE,
  EVENT_TYPE,
  EXPENSE_CATEGORY,
  INVOICE_KIND,
  INVOICE_STATUS,
  JOB_PRIORITY,
  JOB_STATUS,
  PAYMENT_METHOD,
  PRODUCT_TYPE,
  STOCK_MOVEMENT_TYPE,
  labelOf,
  opts,
} from "@/lib/admin/constants";
import { Badge, StateBadge } from "./ui";
import { addDaysISO, date, datetime, eur, num, todayISO } from "./format";

const jobLabel = (r) => `${r.number} · ${r.title}`;
const invoiceLabel = (r) => `${r.number}${r.external_ref ? ` (${r.external_ref})` : ""} · ${Number(r.total).toFixed(2)} €`;

export const rel = {
  client: { name: "client_id", label: "Cliente", type: "relation", resource: "clients" },
  supplier: { name: "supplier_id", label: "Fornecedor", type: "relation", resource: "suppliers" },
  job: { name: "job_id", label: "Obra", type: "relation", resource: "jobs", optionFields: "id,number,title", optionLabel: jobLabel },
  member: { name: "member_id", label: "Responsável", type: "relation", resource: "team", optionParams: { active: "true" } },
  product: {
    name: "product_id",
    label: "Artigo",
    type: "relation",
    resource: "products",
    optionFields: "id,name,unit,cost_price,stock_qty",
    optionLabel: (r) => `${r.name} (${num(r.stock_qty)} ${r.unit})`,
    optionParams: { type: "material" },
  },
  invoice: {
    name: "invoice_id",
    label: "Fatura",
    type: "relation",
    resource: "invoices",
    optionFields: "id,number,external_ref,total",
    optionLabel: invoiceLabel,
  },
};

export const RelLink = ({ href, children }) =>
  children ? (
    <Link href={href} className="font-medium text-slate-800 hover:underline">
      {children}
    </Link>
  ) : (
    <span className="text-slate-400">—</span>
  );

// ── Clientes ───────────────────────────────────────────
export const clientFields = [
  { name: "name", label: "Nome", required: true, span: 2 },
  { name: "type", label: "Tipo", type: "select", options: opts.clientType, required: true },
  { name: "nif", label: "NIF" },
  { name: "email", label: "Email", type: "email" },
  { name: "phone", label: "Telefone", type: "tel" },
  { name: "address", label: "Morada", span: 2 },
  { name: "postal_code", label: "Código postal", placeholder: "0000-000" },
  { name: "city", label: "Localidade" },
  { name: "notes", label: "Notas", type: "textarea" },
];

// ── Fornecedores ───────────────────────────────────────
export const supplierFields = [
  { name: "name", label: "Nome", required: true, span: 2 },
  { name: "category", label: "Categoria", placeholder: "Ex.: perfis, vidro, ferragens" },
  { name: "nif", label: "NIF" },
  { name: "contact_person", label: "Pessoa de contacto" },
  { name: "phone", label: "Telefone", type: "tel" },
  { name: "email", label: "Email", type: "email", span: 2 },
  { name: "notes", label: "Notas", type: "textarea" },
];

// ── Equipa ─────────────────────────────────────────────
export const teamFields = [
  { name: "name", label: "Nome", required: true },
  { name: "role", label: "Função", placeholder: "Ex.: serralheiro, montador" },
  { name: "phone", label: "Telefone", type: "tel" },
  { name: "email", label: "Email", type: "email" },
  { name: "hourly_cost", label: "Custo/hora (€)", type: "money" },
  { name: "active", label: "Ativo", type: "checkbox", checkboxLabel: "Membro ativo" },
  { name: "notes", label: "Notas", type: "textarea" },
];

// ── Artigos ────────────────────────────────────────────
export const productFields = [
  { name: "name", label: "Nome", required: true, span: 2 },
  { name: "type", label: "Tipo", type: "select", options: opts.productType, required: true },
  { name: "sku", label: "Referência" },
  { name: "category", label: "Categoria" },
  { name: "unit", label: "Unidade", type: "select", options: opts.units, required: true },
  { name: "unit_price", label: "Preço de venda s/ IVA (€)", type: "money" },
  { name: "cost_price", label: "Custo (€)", type: "money" },
  { name: "vat_rate", label: "IVA", type: "select", options: opts.vatRates, required: true },
  { name: "min_stock", label: "Stock mínimo", type: "number", show: (v) => v.type !== "servico", help: "Alerta quando o stock baixar deste valor" },
  { ...rel.supplier, show: (v) => v.type !== "servico" },
  { name: "active", label: "Ativo", type: "checkbox", checkboxLabel: "Artigo ativo" },
  { name: "notes", label: "Notas", type: "textarea" },
];

// ── Movimentos de stock ────────────────────────────────
export const movementFields = [
  { ...rel.product, required: true, span: 2 },
  { name: "type", label: "Tipo", type: "select", options: opts.stockMovementType, required: true },
  { name: "quantity", label: "Quantidade", type: "number", required: true, help: "Em ajustes, use negativo para retirar" },
  { name: "unit_cost", label: "Custo unitário (€)", type: "money" },
  { name: "moved_at", label: "Data", type: "date" },
  { ...rel.job, show: (v) => v.type === "saida", help: "Material aplicado nesta obra (conta como custo)" },
  { ...rel.supplier, show: (v) => v.type === "entrada" },
  { name: "notes", label: "Notas", type: "textarea" },
];

export const movementColumns = [
  { key: "moved_at", label: "Data", render: (r) => date(r.moved_at) },
  { key: "product", label: "Artigo", render: (r) => r.product?.name || "—" },
  { key: "type", label: "Tipo", render: (r) => <StateBadge map={STOCK_MOVEMENT_TYPE} value={r.type} /> },
  {
    key: "quantity",
    label: "Qtd.",
    align: "right",
    render: (r) => `${r.type === "saida" ? "−" : ""}${num(Math.abs(r.quantity))} ${r.product?.unit || ""}`,
  },
  { key: "unit_cost", label: "Custo", align: "right", render: (r) => eur(Math.abs(r.quantity) * r.unit_cost) },
  { key: "job", label: "Obra / fornecedor", hideBelow: "md", render: (r) => (r.job ? <RelLink href={`/dashboard/obras/${r.job.id}`}>{r.job.number}</RelLink> : r.supplier?.name || "—") },
];

// ── Obras ──────────────────────────────────────────────
export const jobFields = [
  { name: "title", label: "Título", required: true, span: 2, placeholder: "Ex.: Substituição de 4 janelas — sala e quartos" },
  { ...rel.client, required: true },
  { name: "value", label: "Valor s/ IVA (€)", type: "money" },
  { name: "address", label: "Morada da obra", span: 2 },
  { name: "status", label: "Estado", type: "select", options: opts.jobStatus, required: true },
  { name: "priority", label: "Prioridade", type: "select", options: opts.jobPriority, required: true },
  { name: "start_date", label: "Início", type: "date" },
  { name: "due_date", label: "Prazo", type: "date" },
  { name: "lead_id", label: "Responsável", type: "relation", resource: "team", optionParams: { active: "true" } },
  { name: "completed_at", label: "Concluída em", type: "date", show: (v) => v.status === "concluida" },
  { name: "notes", label: "Notas", type: "textarea" },
];

export const jobColumns = [
  {
    key: "number",
    label: "Obra",
    render: (r) => (
      <div>
        <p className="font-medium text-slate-900">{r.title}</p>
        <p className="text-xs text-slate-400">{r.number}</p>
      </div>
    ),
  },
  { key: "client", label: "Cliente", render: (r) => r.client?.name || "—" },
  { key: "status", label: "Estado", render: (r) => <StateBadge map={JOB_STATUS} value={r.status} /> },
  { key: "priority", label: "Prioridade", hideBelow: "lg", render: (r) => <StateBadge map={JOB_PRIORITY} value={r.priority} /> },
  {
    key: "due_date",
    label: "Prazo",
    hideBelow: "md",
    render: (r) => {
      const late = r.due_date && r.due_date < todayISO() && !["concluida", "cancelada"].includes(r.status);
      return <span className={late ? "font-medium text-red-600" : ""}>{date(r.due_date)}</span>;
    },
  },
  { key: "value", label: "Valor", align: "right", render: (r) => eur(r.value) },
];

// ── Agenda ─────────────────────────────────────────────
export const eventFields = [
  { name: "title", label: "Título", required: true, span: 2 },
  { name: "type", label: "Tipo", type: "select", options: opts.eventType, required: true },
  rel.member,
  { name: "starts_at", label: "Início", type: "datetime", required: true },
  { name: "ends_at", label: "Fim", type: "datetime" },
  rel.job,
  rel.client,
  { name: "location", label: "Local", span: 2 },
  { name: "done", label: "Concluído", type: "checkbox", checkboxLabel: "Marcar como concluído" },
  { name: "notes", label: "Notas", type: "textarea" },
];

export const eventColumns = [
  { key: "starts_at", label: "Quando", render: (r) => datetime(r.starts_at) },
  {
    key: "title",
    label: "Evento",
    render: (r) => (
      <div className={r.done ? "text-slate-400 line-through" : ""}>
        <p className="font-medium">{r.title}</p>
        {r.location && <p className="text-xs text-slate-400">{r.location}</p>}
      </div>
    ),
  },
  { key: "type", label: "Tipo", render: (r) => <StateBadge map={EVENT_TYPE} value={r.type} /> },
  { key: "member", label: "Responsável", hideBelow: "md", render: (r) => r.member?.name || "—" },
  { key: "job", label: "Obra", hideBelow: "lg", render: (r) => (r.job ? <RelLink href={`/dashboard/obras/${r.job.id}`}>{r.job.number}</RelLink> : "—") },
];

export const eventDefaults = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  d.setHours(9, 0, 0, 0);
  return { type: "medicao", starts_at: d.toISOString(), done: false };
};

// ── Faturação ──────────────────────────────────────────
export const invoiceFields = [
  { ...rel.client, required: true, span: 2 },
  { name: "kind", label: "Tipo", type: "select", options: opts.invoiceKind, required: true },
  { name: "external_ref", label: "Nº fatura (software certificado)", placeholder: "Ex.: FT 2027/15" },
  rel.job,
  { name: "description", label: "Descrição" },
  { name: "issue_date", label: "Data de emissão", type: "date", required: true },
  { name: "due_date", label: "Vencimento", type: "date" },
  { name: "subtotal", label: "Base s/ IVA (€)", type: "money" },
  { name: "vat_total", label: "IVA (€)", type: "money" },
  { name: "total", label: "Total c/ IVA (€)", type: "money", help: "Calculado automaticamente a partir da base e do IVA" },
  { name: "status", label: "Estado", type: "select", options: opts.invoiceStatus, help: "Atualizado pelos pagamentos; use \"Anulada\" para anular" },
  { name: "notes", label: "Notas", type: "textarea" },
];

export const invoiceDefaults = (extra = {}) => ({
  kind: "fatura",
  issue_date: todayISO(),
  due_date: addDaysISO(todayISO(), 30),
  status: "pendente",
  ...extra,
});

/** Recalcula IVA e total quando a base muda (23% por defeito). */
export function invoiceFieldChange(values, name) {
  const next = { ...values };
  if (name === "subtotal") {
    const base = Number(next.subtotal) || 0;
    next.vat_total = Math.round(base * 23) / 100;
  }
  if (name === "subtotal" || name === "vat_total") {
    next.total = Math.round(((Number(next.subtotal) || 0) + (Number(next.vat_total) || 0)) * 100) / 100;
  }
  return next;
}

export const invoiceColumns = [
  {
    key: "number",
    label: "Registo",
    render: (r) => (
      <div>
        <p className="font-medium text-slate-900">{r.external_ref || r.number}</p>
        <p className="text-xs text-slate-400">
          {r.number} · {labelOf(INVOICE_KIND, r.kind)}
        </p>
      </div>
    ),
  },
  { key: "client", label: "Cliente", render: (r) => (r.client ? <RelLink href={`/dashboard/clientes/${r.client.id}`}>{r.client.name}</RelLink> : "—") },
  { key: "issue_date", label: "Emissão", hideBelow: "md", render: (r) => date(r.issue_date) },
  {
    key: "due_date",
    label: "Vencimento",
    hideBelow: "lg",
    render: (r) => {
      const late = r.due_date && r.due_date < todayISO() && ["pendente", "parcial"].includes(r.status);
      return <span className={late ? "font-medium text-red-600" : ""}>{date(r.due_date)}</span>;
    },
  },
  { key: "status", label: "Estado", render: (r) => <StateBadge map={INVOICE_STATUS} value={r.status} /> },
  { key: "total", label: "Total", align: "right", render: (r) => eur(r.total) },
  {
    key: "balance",
    label: "Em dívida",
    align: "right",
    render: (r) => {
      const bal = r.status === "anulada" ? 0 : Number(r.total) - Number(r.amount_paid);
      return <span className={bal > 0 ? "font-medium text-amber-700" : "text-slate-400"}>{eur(bal)}</span>;
    },
  },
];

export const paymentFields = [
  { ...rel.invoice, required: true, span: 2 },
  { name: "amount", label: "Valor (€)", type: "money", required: true },
  { name: "paid_at", label: "Data", type: "date", required: true },
  { name: "method", label: "Método", type: "select", options: opts.paymentMethod, required: true },
  { name: "reference", label: "Referência" },
  { name: "notes", label: "Notas", type: "textarea" },
];

export const paymentColumns = [
  { key: "paid_at", label: "Data", render: (r) => date(r.paid_at) },
  { key: "invoice", label: "Fatura", render: (r) => r.invoice?.external_ref || r.invoice?.number || "—" },
  { key: "client", label: "Cliente", hideBelow: "md", render: (r) => r.invoice?.client?.name || "—" },
  { key: "method", label: "Método", render: (r) => <Badge>{labelOf(PAYMENT_METHOD, r.method)}</Badge> },
  { key: "reference", label: "Referência", hideBelow: "lg" },
  { key: "amount", label: "Valor", align: "right", render: (r) => <span className="font-medium text-emerald-700">{eur(r.amount)}</span> },
];

// ── Despesas ───────────────────────────────────────────
export const expenseFields = [
  { name: "description", label: "Descrição", required: true, span: 2 },
  { name: "category", label: "Categoria", type: "select", options: opts.expenseCategory, required: true },
  { name: "spent_at", label: "Data", type: "date", required: true },
  { name: "amount", label: "Valor s/ IVA (€)", type: "money", required: true },
  { name: "vat_amount", label: "IVA (€)", type: "money", help: "IVA dedutível" },
  rel.supplier,
  { ...rel.job, help: "Associe à obra para calcular a margem" },
  { name: "document_ref", label: "Nº documento" },
  { name: "paid", label: "Pago", type: "checkbox", checkboxLabel: "Despesa paga" },
  { name: "notes", label: "Notas", type: "textarea" },
];

export const expenseDefaults = (extra = {}) => ({ category: "material", spent_at: todayISO(), paid: true, vat_amount: 0, ...extra });

export function expenseFieldChange(values, name) {
  if (name === "amount") return { ...values, vat_amount: Math.round((Number(values.amount) || 0) * 23) / 100 };
  return values;
}

export const expenseColumns = [
  { key: "spent_at", label: "Data", render: (r) => date(r.spent_at) },
  {
    key: "description",
    label: "Descrição",
    render: (r) => (
      <div>
        <p className="font-medium text-slate-900">{r.description}</p>
        {r.supplier && <p className="text-xs text-slate-400">{r.supplier.name}</p>}
      </div>
    ),
  },
  { key: "category", label: "Categoria", render: (r) => <Badge>{labelOf(EXPENSE_CATEGORY, r.category)}</Badge> },
  { key: "job", label: "Obra", hideBelow: "lg", render: (r) => (r.job ? <RelLink href={`/dashboard/obras/${r.job.id}`}>{r.job.number}</RelLink> : "—") },
  { key: "paid", label: "Pago", hideBelow: "md", render: (r) => (r.paid ? <Badge tone="emerald">Pago</Badge> : <Badge tone="amber">Por pagar</Badge>) },
  { key: "amount", label: "Valor", align: "right", render: (r) => eur(r.amount) },
  { key: "total", label: "c/ IVA", align: "right", hideBelow: "md", render: (r) => eur(Number(r.amount) + Number(r.vat_amount)) },
];

export { CLIENT_TYPE, PRODUCT_TYPE };
