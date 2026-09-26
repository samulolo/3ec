// Registo dos recursos expostos pela API genérica /api/admin/[resource].
// Só os campos listados em `fields` podem ser escritos (whitelist).
// Tipos: text | number | bool | date | datetime | uuid | enum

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
} from "./constants";

const e = (map) => ({ type: "enum", values: Object.keys(map) });

export const RESOURCES = {
  clients: {
    table: "clients",
    order: ["name", true],
    search: ["name", "email", "phone", "nif", "city"],
    filters: ["type"],
    required: ["name"],
    fields: {
      type: e(CLIENT_TYPE),
      name: { type: "text" },
      nif: { type: "text" },
      email: { type: "text" },
      phone: { type: "text" },
      address: { type: "text" },
      postal_code: { type: "text" },
      city: { type: "text" },
      notes: { type: "text" },
    },
  },

  suppliers: {
    table: "suppliers",
    order: ["name", true],
    search: ["name", "email", "phone", "nif", "category", "contact_person"],
    required: ["name"],
    fields: {
      name: { type: "text" },
      nif: { type: "text" },
      email: { type: "text" },
      phone: { type: "text" },
      contact_person: { type: "text" },
      category: { type: "text" },
      notes: { type: "text" },
    },
  },

  team: {
    table: "team_members",
    order: ["name", true],
    search: ["name", "role", "phone", "email"],
    filters: ["active"],
    required: ["name"],
    fields: {
      name: { type: "text" },
      role: { type: "text" },
      phone: { type: "text" },
      email: { type: "text" },
      hourly_cost: { type: "number" },
      active: { type: "bool" },
      notes: { type: "text" },
    },
  },

  products: {
    table: "products",
    select: "*, supplier:suppliers(id,name)",
    order: ["name", true],
    search: ["name", "sku", "category"],
    filters: ["type", "active", "supplier_id"],
    required: ["name"],
    fields: {
      sku: { type: "text" },
      name: { type: "text" },
      type: e(PRODUCT_TYPE),
      category: { type: "text" },
      unit: { type: "text" },
      unit_price: { type: "number" },
      cost_price: { type: "number" },
      vat_rate: { type: "number" },
      min_stock: { type: "number" },
      supplier_id: { type: "uuid" },
      active: { type: "bool" },
      notes: { type: "text" },
    },
  },

  stock_movements: {
    table: "stock_movements",
    select: "*, product:products(id,name,unit), job:jobs(id,number,title), supplier:suppliers(id,name)",
    order: ["moved_at", false],
    search: ["notes"],
    filters: ["product_id", "job_id", "type", "supplier_id"],
    dateField: "moved_at",
    required: ["product_id", "type", "quantity"],
    immutable: true, // só criar/apagar — o stock é recalculado por trigger
    fields: {
      product_id: { type: "uuid" },
      type: e(STOCK_MOVEMENT_TYPE),
      quantity: { type: "number" },
      unit_cost: { type: "number" },
      job_id: { type: "uuid" },
      supplier_id: { type: "uuid" },
      moved_at: { type: "date" },
      notes: { type: "text" },
    },
  },

  jobs: {
    table: "jobs",
    select: "*, client:clients(id,name,phone,email), lead:team_members(id,name), quote:quotes(id,number)",
    order: ["created_at", false],
    search: ["number", "title", "address", "notes"],
    filters: ["status", "client_id", "priority", "lead_id", "quote_id"],
    dateField: "start_date",
    required: ["title", "client_id"],
    fields: {
      client_id: { type: "uuid" },
      quote_id: { type: "uuid" },
      title: { type: "text" },
      address: { type: "text" },
      status: e(JOB_STATUS),
      priority: e(JOB_PRIORITY),
      start_date: { type: "date" },
      due_date: { type: "date" },
      completed_at: { type: "date" },
      value: { type: "number" },
      lead_id: { type: "uuid" },
      notes: { type: "text" },
    },
  },

  events: {
    table: "events",
    select: "*, job:jobs(id,number,title), client:clients(id,name), member:team_members(id,name)",
    order: ["starts_at", true],
    search: ["title", "location", "notes"],
    filters: ["type", "job_id", "client_id", "member_id", "done"],
    dateField: "starts_at",
    required: ["title", "starts_at"],
    fields: {
      title: { type: "text" },
      type: e(EVENT_TYPE),
      starts_at: { type: "datetime" },
      ends_at: { type: "datetime" },
      job_id: { type: "uuid" },
      client_id: { type: "uuid" },
      member_id: { type: "uuid" },
      location: { type: "text" },
      done: { type: "bool" },
      notes: { type: "text" },
    },
  },

  invoices: {
    table: "invoices",
    select: "*, client:clients(id,name), job:jobs(id,number,title), quote:quotes(id,number)",
    order: ["issue_date", false],
    search: ["number", "external_ref", "description"],
    filters: ["status", "client_id", "job_id", "kind", "quote_id"],
    dateField: "issue_date",
    required: ["client_id"],
    fields: {
      external_ref: { type: "text" },
      client_id: { type: "uuid" },
      job_id: { type: "uuid" },
      quote_id: { type: "uuid" },
      kind: e(INVOICE_KIND),
      description: { type: "text" },
      issue_date: { type: "date" },
      due_date: { type: "date" },
      subtotal: { type: "number" },
      vat_total: { type: "number" },
      total: { type: "number" },
      status: e(INVOICE_STATUS),
      notes: { type: "text" },
    },
  },

  payments: {
    table: "payments",
    select: "*, invoice:invoices(id,number,external_ref,client:clients(id,name))",
    order: ["paid_at", false],
    search: ["reference", "notes"],
    filters: ["invoice_id", "method"],
    dateField: "paid_at",
    required: ["invoice_id", "amount"],
    fields: {
      invoice_id: { type: "uuid" },
      paid_at: { type: "date" },
      amount: { type: "number" },
      method: e(PAYMENT_METHOD),
      reference: { type: "text" },
      notes: { type: "text" },
    },
  },

  expenses: {
    table: "expenses",
    select: "*, supplier:suppliers(id,name), job:jobs(id,number,title)",
    order: ["spent_at", false],
    search: ["description", "document_ref", "notes"],
    filters: ["category", "supplier_id", "job_id", "paid"],
    dateField: "spent_at",
    required: ["description", "amount"],
    fields: {
      spent_at: { type: "date" },
      category: e(EXPENSE_CATEGORY),
      description: { type: "text" },
      supplier_id: { type: "uuid" },
      job_id: { type: "uuid" },
      amount: { type: "number" },
      vat_amount: { type: "number" },
      document_ref: { type: "text" },
      paid: { type: "bool" },
      notes: { type: "text" },
    },
  },

  // Os orçamentos têm rotas próprias (linhas + totais), mas a listagem
  // e a eliminação podem usar a API genérica.
  quotes: {
    table: "quotes",
    select: "*, client:clients(id,name,email)",
    order: ["created_at", false],
    search: ["number", "title", "notes"],
    filters: ["status", "client_id", "contact_id"],
    dateField: "issue_date",
    readOnly: true,
    fields: {},
  },

  job_financials: {
    table: "job_financials",
    order: ["number", false],
    search: ["number", "title"],
    filters: ["status", "client_id"],
    readOnly: true,
    fields: {},
  },
};

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value) {
  return typeof value === "string" && UUID_RE.test(value);
}

function coerce(def, raw, key) {
  if (raw === undefined) return undefined;
  if (raw === null || raw === "") {
    if (def.type === "bool") return false;
    return null;
  }
  switch (def.type) {
    case "text":
      return String(raw).trim() || null;
    case "number": {
      const n = typeof raw === "number" ? raw : Number(String(raw).replace(",", "."));
      if (!Number.isFinite(n)) throw new Error(`Número inválido em "${key}".`);
      return n;
    }
    case "bool":
      return raw === true || raw === "true" || raw === 1 || raw === "1" || raw === "on";
    case "date":
      if (!/^\d{4}-\d{2}-\d{2}/.test(String(raw))) throw new Error(`Data inválida em "${key}".`);
      return String(raw).slice(0, 10);
    case "datetime": {
      const d = new Date(raw);
      if (Number.isNaN(d.getTime())) throw new Error(`Data/hora inválida em "${key}".`);
      return d.toISOString();
    }
    case "uuid":
      if (!isUuid(String(raw))) throw new Error(`Referência inválida em "${key}".`);
      return String(raw);
    case "enum":
      if (!def.values.includes(String(raw))) throw new Error(`Valor inválido em "${key}".`);
      return String(raw);
    default:
      return raw;
  }
}

/** Filtra e converte o corpo de um pedido para os campos permitidos. */
export function sanitize(resource, body = {}, { partial = false } = {}) {
  const out = {};
  const errors = {};
  for (const [key, def] of Object.entries(resource.fields)) {
    if (!(key in body)) continue;
    try {
      const value = coerce(def, body[key], key);
      if (value !== undefined) out[key] = value;
    } catch (err) {
      errors[key] = err.message;
    }
  }
  for (const key of resource.required || []) {
    if (partial && !(key in body)) continue;
    if (out[key] === null || out[key] === undefined || out[key] === "") errors[key] = "Campo obrigatório.";
  }
  return { data: out, errors, valid: Object.keys(errors).length === 0 };
}
