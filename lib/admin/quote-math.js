// Cálculo de totais de orçamentos — puro, usado no servidor e no browser.
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;

export function num(value, fallback = 0) {
  const n = typeof value === "number" ? value : Number(String(value ?? "").replace(",", "."));
  return Number.isFinite(n) ? n : fallback;
}


/** Normaliza as linhas e calcula os totais do orçamento (valores sem IVA + IVA por linha). */
export function computeQuote(items = [], discountPct = 0) {
  const discount = Math.min(Math.max(num(discountPct), 0), 100) / 100;
  const lines = items
    .filter((item) => String(item?.description ?? "").trim())
    .map((item, index) => {
      const quantity = num(item.quantity, 1);
      const unitPrice = num(item.unit_price);
      const vatRate = num(item.vat_rate, 23);
      return {
        product_id: UUID_RE.test(String(item.product_id || "")) ? item.product_id : null,
        position: index,
        description: String(item.description).trim(),
        quantity,
        unit: String(item.unit || "un").slice(0, 10),
        unit_price: round2(unitPrice),
        vat_rate: vatRate,
        line_total: round2(quantity * unitPrice),
      };
    });

  const subtotal = round2(lines.reduce((sum, l) => sum + l.line_total, 0));
  const discountTotal = round2(subtotal * discount);
  const vatTotal = round2(lines.reduce((sum, l) => sum + l.line_total * (1 - discount) * (l.vat_rate / 100), 0));
  const total = round2(subtotal - discountTotal + vatTotal);

  // Resumo de IVA por taxa (para o PDF)
  const vatBreakdown = {};
  for (const l of lines) {
    const base = l.line_total * (1 - discount);
    const entry = (vatBreakdown[l.vat_rate] ||= { rate: l.vat_rate, base: 0, vat: 0 });
    entry.base += base;
    entry.vat += base * (l.vat_rate / 100);
  }

  return {
    lines,
    totals: { subtotal, discount_total: discountTotal, vat_total: vatTotal, total },
    vatBreakdown: Object.values(vatBreakdown).map((v) => ({ ...v, base: round2(v.base), vat: round2(v.vat) })),
  };
}

