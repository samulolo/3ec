import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { computeQuote } from "./quote-math";

const A4 = [595.28, 841.89];
const M = 48; // margem
const INK = rgb(0.06, 0.09, 0.16);
const MUTED = rgb(0.39, 0.45, 0.55);
const LINE = rgb(0.89, 0.91, 0.94);
const BAND = rgb(0.06, 0.09, 0.16);
const SOFT = rgb(0.97, 0.98, 0.99);

const eur = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });
const qtyFmt = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 });

function fmtDate(value) {
  if (!value) return "—";
  const [y, m, d] = String(value).slice(0, 10).split("-");
  return `${d}/${m}/${y}`;
}

/** Gera o PDF de um orçamento (objeto devolvido por loadQuote) e devolve Uint8Array. */
export async function renderQuotePdf(quote, settings = {}) {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`Orçamento ${quote.number || ""}`.trim());
  pdf.setAuthor(settings.company_name || "Caixilhoaqui");

  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const charset = new Set(regular.getCharacterSet());
  const safe = (text) =>
    Array.from(String(text ?? ""))
      .map((ch) => (charset.has(ch.codePointAt(0)) || ch === "\n" ? ch : ch === "\t" ? " " : "?"))
      .join("");

  let page;
  let y;
  const width = A4[0] - M * 2;

  const text = (str, x, yy, { size = 9.5, font = regular, color = INK, align = "left", maxWidth } = {}) => {
    let s = safe(str);
    if (maxWidth) {
      while (s.length > 1 && font.widthOfTextAtSize(s, size) > maxWidth) s = s.slice(0, -2) + "…";
    }
    const w = font.widthOfTextAtSize(s, size);
    const dx = align === "right" ? x - w : align === "center" ? x - w / 2 : x;
    page.drawText(s, { x: dx, y: yy, size, font, color });
    return w;
  };

  const wrap = (str, maxWidth, size = 9.5, font = regular) => {
    const out = [];
    for (const paragraph of safe(str).split("\n")) {
      let line = "";
      for (const word of paragraph.split(/\s+/)) {
        const candidate = line ? `${line} ${word}` : word;
        if (font.widthOfTextAtSize(candidate, size) > maxWidth && line) {
          out.push(line);
          line = word;
        } else line = candidate;
      }
      out.push(line);
    }
    return out;
  };

  const footer = () => {
    const parts = [settings.company_name, settings.nif && `NIF ${settings.nif}`, settings.phone, settings.email, settings.website].filter(Boolean);
    page.drawLine({ start: { x: M, y: 40 }, end: { x: A4[0] - M, y: 40 }, thickness: 0.5, color: LINE });
    text(parts.join("  ·  "), M, 28, { size: 7.5, color: MUTED, maxWidth: width - 40 });
  };

  const newPage = () => {
    page = pdf.addPage(A4);
    footer();
    y = A4[1] - M;
  };

  const ensure = (needed) => {
    if (y - needed < 60) {
      newPage();
      tableHeader();
    }
  };

  // ── Cabeçalho ────────────────────────────────────────
  newPage();
  page.drawRectangle({ x: 0, y: A4[1] - 96, width: A4[0], height: 96, color: BAND });
  text(settings.company_name || "Caixilhoaqui", M, A4[1] - 50, { size: 20, font: bold, color: rgb(1, 1, 1) });
  if (settings.tagline) text(settings.tagline, M, A4[1] - 68, { size: 9.5, color: rgb(0.8, 0.84, 0.9) });
  text("ORÇAMENTO", A4[0] - M, A4[1] - 48, { size: 16, font: bold, color: rgb(1, 1, 1), align: "right" });
  text(quote.number || "", A4[0] - M, A4[1] - 66, { size: 10, color: rgb(0.8, 0.84, 0.9), align: "right" });
  y = A4[1] - 130;

  // ── Blocos empresa / cliente ────────────────────────
  const colW = (width - 24) / 2;
  const company = [
    settings.address,
    [settings.postal_code, settings.city].filter(Boolean).join(" "),
    settings.nif && `NIF: ${settings.nif}`,
    settings.phone && `Tel.: ${settings.phone}`,
    settings.email,
  ].filter(Boolean);
  const client = quote.client || {};
  const clientLines = [
    client.address,
    [client.postal_code, client.city].filter(Boolean).join(" "),
    client.nif && `NIF: ${client.nif}`,
    client.phone && `Tel.: ${client.phone}`,
    client.email,
  ].filter(Boolean);

  text("DE", M, y, { size: 7.5, font: bold, color: MUTED });
  text("PARA", M + colW + 24, y, { size: 7.5, font: bold, color: MUTED });
  y -= 15;
  text(settings.company_name || "Caixilhoaqui", M, y, { size: 11, font: bold });
  text(client.name || "—", M + colW + 24, y, { size: 11, font: bold, maxWidth: colW });
  let yl = y - 14;
  for (const l of company) { text(l, M, yl, { size: 9, color: MUTED, maxWidth: colW }); yl -= 12; }
  let yr = y - 14;
  for (const l of clientLines) { text(l, M + colW + 24, yr, { size: 9, color: MUTED, maxWidth: colW }); yr -= 12; }
  y = Math.min(yl, yr) - 14;

  // ── Metadados ───────────────────────────────────────
  page.drawRectangle({ x: M, y: y - 34, width, height: 40, color: SOFT, borderColor: LINE, borderWidth: 0.5 });
  const meta = [
    ["Data de emissão", fmtDate(quote.issue_date)],
    ["Válido até", fmtDate(quote.valid_until)],
    ["Referência", quote.number || "—"],
  ];
  meta.forEach(([label, value], i) => {
    const x = M + 12 + (width / 3) * i;
    text(label, x, y - 10, { size: 7.5, font: bold, color: MUTED });
    text(value, x, y - 25, { size: 10, font: bold });
  });
  y -= 56;

  if (quote.title) {
    text(quote.title, M, y, { size: 12, font: bold, maxWidth: width });
    y -= 20;
  }

  // ── Tabela de linhas ───────────────────────────────
  const cols = [
    { key: "description", label: "Descrição", x: M + 8, w: 236 },
    { key: "quantity", label: "Qtd.", x: M + 300, align: "right" },
    { key: "unit", label: "Un.", x: M + 308 },
    { key: "unit_price", label: "Preço un.", x: M + 400, align: "right" },
    { key: "vat_rate", label: "IVA", x: M + 440, align: "right" },
    { key: "line_total", label: "Total", x: M + width - 8, align: "right" },
  ];

  function tableHeader() {
    page.drawRectangle({ x: M, y: y - 8, width, height: 22, color: BAND });
    for (const c of cols) text(c.label, c.x, y, { size: 8, font: bold, color: rgb(1, 1, 1), align: c.align || "left" });
    y -= 26;
  }
  tableHeader();

  const { lines, totals, vatBreakdown } = computeQuote(quote.items || [], quote.discount_pct);
  lines.forEach((l, i) => {
    const descLines = wrap(l.description, cols[0].w, 9);
    const h = Math.max(descLines.length * 11.5, 11.5) + 8;
    ensure(h);
    if (i % 2 === 1) page.drawRectangle({ x: M, y: y - h + 12, width, height: h, color: SOFT });
    descLines.forEach((dl, j) => text(dl, cols[0].x, y - j * 11.5, { size: 9 }));
    text(qtyFmt.format(l.quantity), cols[1].x, y, { size: 9, align: "right" });
    text(l.unit, cols[2].x, y, { size: 9, color: MUTED });
    text(eur.format(l.unit_price), cols[3].x, y, { size: 9, align: "right" });
    text(`${qtyFmt.format(l.vat_rate)}%`, cols[4].x, y, { size: 9, color: MUTED, align: "right" });
    text(eur.format(l.line_total), cols[5].x, y, { size: 9, font: bold, align: "right" });
    y -= h;
  });
  if (!lines.length) {
    text("Sem linhas.", cols[0].x, y, { size: 9, color: MUTED });
    y -= 20;
  }
  page.drawLine({ start: { x: M, y: y + 6 }, end: { x: A4[0] - M, y: y + 6 }, thickness: 0.5, color: LINE });

  // ── Totais ──────────────────────────────────────────
  const totalRows = [["Subtotal", eur.format(totals.subtotal)]];
  if (totals.discount_total > 0) totalRows.push([`Desconto (${qtyFmt.format(quote.discount_pct)}%)`, `- ${eur.format(totals.discount_total)}`]);
  for (const v of vatBreakdown) totalRows.push([`IVA ${qtyFmt.format(v.rate)}% s/ ${eur.format(v.base)}`, eur.format(v.vat)]);
  const blockH = totalRows.length * 15 + 36;
  if (y - blockH < 60) newPage();
  y -= 10;
  const tx = A4[0] - M - 220;
  for (const [label, value] of totalRows) {
    text(label, tx, y, { size: 9, color: MUTED });
    text(value, A4[0] - M - 8, y, { size: 9, align: "right" });
    y -= 15;
  }
  page.drawRectangle({ x: tx - 8, y: y - 12, width: 228, height: 26, color: BAND });
  text("TOTAL", tx, y - 3, { size: 10, font: bold, color: rgb(1, 1, 1) });
  text(eur.format(totals.total), A4[0] - M - 8, y - 3, { size: 12, font: bold, color: rgb(1, 1, 1), align: "right" });
  y -= 40;

  // ── Notas e condições ──────────────────────────────
  const section = (title, body) => {
    if (!body) return;
    const ls = wrap(body, width, 9);
    if (y - (ls.length * 12 + 24) < 60) newPage();
    text(title, M, y, { size: 8, font: bold, color: MUTED });
    y -= 14;
    for (const l of ls) {
      if (y < 70) newPage();
      text(l, M, y, { size: 9 });
      y -= 12;
    }
    y -= 10;
  };
  section("OBSERVAÇÕES", quote.notes);
  section("CONDIÇÕES", quote.terms);
  if (settings.iban) section("DADOS PARA PAGAMENTO", `IBAN: ${settings.iban}`);

  // ── Aceitação ──────────────────────────────────────
  if (y < 140) newPage();
  y -= 20;
  const sigW = (width - 40) / 2;
  page.drawLine({ start: { x: M, y }, end: { x: M + sigW, y }, thickness: 0.5, color: MUTED });
  page.drawLine({ start: { x: M + sigW + 40, y }, end: { x: A4[0] - M, y }, thickness: 0.5, color: MUTED });
  text("Pela empresa", M, y - 12, { size: 8, color: MUTED });
  text("Aceito o orçamento (data e assinatura do cliente)", M + sigW + 40, y - 12, { size: 8, color: MUTED });

  // Numeração de páginas
  const pages = pdf.getPages();
  pages.forEach((p, i) => {
    page = p;
    text(`${i + 1}/${pages.length}`, A4[0] - M, 28, { size: 7.5, color: MUTED, align: "right" });
  });

  return pdf.save();
}
