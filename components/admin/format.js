const eurFmt = new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR" });
const numFmt = new Intl.NumberFormat("pt-PT", { maximumFractionDigits: 2 });

export const eur = (v) => eurFmt.format(Number(v) || 0);
export const num = (v) => numFmt.format(Number(v) || 0);

export function date(value) {
  if (!value) return "—";
  const s = String(value);
  const d = s.length === 10 ? new Date(`${s}T12:00:00`) : new Date(s);
  return d.toLocaleDateString("pt-PT", { day: "2-digit", month: "short", year: "numeric" });
}

export function datetime(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("pt-PT", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });
}

export function time(value) {
  if (!value) return "";
  return new Date(value).toLocaleTimeString("pt-PT", { hour: "2-digit", minute: "2-digit" });
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function addDaysISO(iso, days) {
  const d = new Date(`${iso}T12:00:00`);
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/** ISO → valor para <input type="datetime-local"> na hora local */
export function toLocalInput(value) {
  if (!value) return "";
  const d = new Date(value);
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
