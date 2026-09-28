export const CUSTOMER_STATUS = {
  NEW: "novo",
  CONTACTING: "em_contacto",
  QUOTE_SENT: "orcamento_enviado",
  CLOSED: "fechado",
  CANCELED: "cancelado",
};

export const CUSTOMER_STATUS_VALUES = Object.values(CUSTOMER_STATUS);

export const SERVICE_OPTIONS = [
  "Montagem e manutenção de estruturas em alumínio e PVC",
  "Substituição de vidro",
  "Montagem de estores",
  "Reparação de estores",
  "Montagem de toldos",
  "Outro",
];

export const CUSTOMER_FORM_FIELDS = [
  { name: "name", label: "Nome", required: true },
  { name: "phone", label: "Telefone", required: false },
  { name: "email", label: "Email", required: true },
  { name: "service", label: "Serviço pretendido", required: false },
  { name: "message", label: "Mensagem", required: true },
];

export const EMPTY_CUSTOMER_FORM = {
  name: "",
  email: "",
  phone: "",
  service: "",
  message: "",
};

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

export function normalizeCustomerForm(input = {}) {
  return {
    name: cleanText(input.name),
    email: cleanText(input.email).toLowerCase(),
    phone: cleanText(input.phone),
    service: cleanText(input.service),
    message: cleanText(input.message),
  };
}

export function validateCustomerForm(input = {}) {
  const customer = normalizeCustomerForm(input);
  const errors = {};

  if (!customer.name) errors.name = "O nome é obrigatório.";
  if (!customer.email) errors.email = "O email é obrigatório.";
  if (!customer.message) errors.message = "A mensagem é obrigatória.";

  if (customer.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email)) {
    errors.email = "Email inválido.";
  }

  if (customer.service && !SERVICE_OPTIONS.includes(customer.service)) {
    errors.service = "Serviço inválido.";
  }

  return {
    customer,
    errors,
    valid: Object.keys(errors).length === 0,
  };
}

export function toContactInsert(input = {}) {
  const customer = normalizeCustomerForm(input);

  return {
    name: customer.name,
    email: customer.email,
    phone: customer.phone || null,
    service: customer.service || null,
    message: customer.message,
    status: CUSTOMER_STATUS.NEW,
    quote_sent: false,
  };
}
