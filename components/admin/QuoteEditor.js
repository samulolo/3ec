"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Copy,
  Eye,
  HardHat,
  Plus,
  Receipt,
  Save,
  Send,
  Trash2,
  UserPlus,
  XCircle,
} from "lucide-react";
import { computeQuote } from "@/lib/admin/quote-math";
import { QUOTE_STATUS, opts } from "@/lib/admin/constants";
import { Button, Card, Field, IconButton, Input, PageHeader, Select, StateBadge, Textarea, useFeedback } from "./ui";
import RecordModal from "./RecordModal";
import { Modal } from "./ui";
import { api } from "./client-api";
import { useOptions } from "./hooks";
import { clientFields, invoiceDefaults, invoiceFieldChange, invoiceFields } from "./schemas";
import { addDaysISO, date, eur, todayISO } from "./format";

const emptyLine = () => ({ key: Math.random().toString(36).slice(2), description: "", quantity: 1, unit: "un", unit_price: 0, vat_rate: 23, product_id: null });

function LineRow({ line, products, onChange, onRemove }) {
  const pickProduct = (productId) => {
    const p = products.find((x) => x.id === productId);
    if (!p) return onChange({ ...line, product_id: null });
    onChange({
      ...line,
      product_id: p.id,
      description: line.description && line.product_id ? p.name : line.description || p.name,
      unit: p.unit,
      unit_price: p.unit_price,
      vat_rate: Number(p.vat_rate),
    });
  };
  const total = (Number(line.quantity) || 0) * (Number(line.unit_price) || 0);

  return (
    <div className="space-y-2 border-b border-slate-100 py-4 last:border-0">
      <div className="grid gap-2 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <Select
          value={line.product_id || ""}
          onChange={(e) => pickProduct(e.target.value)}
          options={products.map((p) => ({ value: p.id, label: `${p.name} — ${eur(p.unit_price)}/${p.unit}` }))}
          placeholder="Artigo do catálogo (opcional)"
        />
        <Textarea rows={1} placeholder="Descrição do trabalho / material" value={line.description} onChange={(e) => onChange({ ...line, description: e.target.value })} />
      </div>
      <div className="grid grid-cols-2 items-start gap-2 sm:grid-cols-[96px_104px_130px_104px_1fr_auto]">
        <Field label="Qtd.">
          <Input type="number" step="any" value={line.quantity} onChange={(e) => onChange({ ...line, quantity: e.target.value })} />
        </Field>
        <Field label="Unidade">
          <Select value={line.unit} onChange={(e) => onChange({ ...line, unit: e.target.value })} options={opts.units} />
        </Field>
        <Field label="Preço s/ IVA">
          <Input type="number" step="0.01" value={line.unit_price} onChange={(e) => onChange({ ...line, unit_price: e.target.value })} />
        </Field>
        <Field label="IVA">
          <Select value={Number(line.vat_rate)} onChange={(e) => onChange({ ...line, vat_rate: Number(e.target.value) })} options={opts.vatRates} />
        </Field>
        <div className="flex h-[38px] items-center justify-end text-sm font-semibold sm:mt-5 tabular-nums text-slate-900">{eur(total)}</div>
        <div className="flex h-[38px] items-center justify-end sm:mt-5">
          <IconButton icon={Trash2} label="Remover linha" tone="danger" onClick={onRemove} />
        </div>
      </div>
    </div>
  );
}

export default function QuoteEditor({ quote: initial, initialClientId, contactId }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const isNew = !initial?.id;
  const clients = useOptions("clients", { fields: "id,name,email" });
  const products = useOptions("products", { fields: "id,name,unit,unit_price,vat_rate", params: { active: "true" } });

  const [form, setForm] = useState(() => ({
    client_id: initial?.client_id || initialClientId || "",
    contact_id: initial?.contact_id || contactId || null,
    title: initial?.title || "",
    issue_date: initial?.issue_date || todayISO(),
    valid_until: initial?.valid_until || "",
    discount_pct: initial?.discount_pct ?? 0,
    notes: initial?.notes || "",
    terms: initial?.terms ?? "",
  }));
  const [lines, setLines] = useState(() =>
    initial?.items?.length ? initial.items.map((i) => ({ ...i, key: i.id })) : [emptyLine()]
  );
  const [status, setStatus] = useState(initial?.status || "rascunho");
  const [dirty, setDirty] = useState(isNew);
  const [busy, setBusy] = useState(null);
  const [newClient, setNewClient] = useState(false);
  const [sendOpen, setSendOpen] = useState(false);
  const [sendForm, setSendForm] = useState({ to: "", message: "" });
  const [invoice, setInvoice] = useState(null);

  // Termos por defeito para novos orçamentos
  useEffect(() => {
    if (!isNew) return;
    api("/api/admin/settings")
      .then((json) => {
        const s = json.data || {};
        setForm((f) => ({
          ...f,
          terms: f.terms || [s.quote_terms, s.payment_terms].filter(Boolean).join("\n"),
          valid_until: f.valid_until || addDaysISO(f.issue_date, s.quote_validity_days || 30),
        }));
      })
      .catch(() => {});
  }, [isNew]);

  const { totals, vatBreakdown } = useMemo(() => computeQuote(lines, form.discount_pct), [lines, form.discount_pct]);
  const client = clients.rows.find((c) => c.id === form.client_id);

  const set = (patch) => {
    setForm((f) => ({ ...f, ...patch }));
    setDirty(true);
  };
  const setLine = (key, next) => {
    setLines((ls) => ls.map((l) => (l.key === key ? next : l)));
    setDirty(true);
  };

  async function save({ silent = false } = {}) {
    if (!form.client_id) {
      toast("Selecione um cliente.", "error");
      return null;
    }
    setBusy("save");
    try {
      const body = { ...form, items: lines.map(({ key, id, quote_id, line_total, position, ...rest }) => rest) };
      const json = await api(isNew ? "/api/admin/quotes" : `/api/admin/quotes/${initial.id}`, { method: isNew ? "POST" : "PUT", body });
      setDirty(false);
      if (!silent) toast(isNew ? `Orçamento ${json.data.number} criado.` : "Orçamento guardado.");
      if (isNew) router.replace(`/dashboard/orcamentos/${json.data.id}`);
      else router.refresh();
      return json.data;
    } catch (err) {
      toast(err.message, "error");
      return null;
    } finally {
      setBusy(null);
    }
  }

  async function changeStatus(next) {
    if (dirty && !(await save({ silent: true }))) return;
    setBusy(next);
    try {
      await api(`/api/admin/quotes/${initial.id}`, { method: "PATCH", body: { status: next } });
      setStatus(next);
      toast(`Orçamento marcado como ${QUOTE_STATUS[next].label.toLowerCase()}.`);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(null);
    }
  }

  async function convert() {
    if (dirty && !(await save({ silent: true }))) return;
    setBusy("convert");
    try {
      const json = await api(`/api/admin/quotes/${initial.id}/convert`, { method: "POST" });
      toast(json.existing ? "Esta obra já existia." : `Obra ${json.data.number} criada.`);
      router.push(`/dashboard/obras/${json.data.id}`);
    } catch (err) {
      toast(err.message, "error");
      setBusy(null);
    }
  }

  async function duplicate() {
    setBusy("duplicate");
    try {
      const json = await api(`/api/admin/quotes/${initial.id}/duplicate`, { method: "POST" });
      toast(`Criada a cópia ${json.data.number}.`);
      router.push(`/dashboard/orcamentos/${json.data.id}`);
    } catch (err) {
      toast(err.message, "error");
      setBusy(null);
    }
  }

  async function remove() {
    const ok = await confirm({ title: "Apagar orçamento", message: `Apagar o orçamento ${initial.number}?`, confirmLabel: "Apagar", danger: true });
    if (!ok) return;
    try {
      await api(`/api/admin/quotes/${initial.id}`, { method: "DELETE" });
      toast("Orçamento apagado.");
      router.push("/dashboard/orcamentos");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  async function preview() {
    if (dirty && !(await save({ silent: true }))) return;
    window.open(`/api/admin/quotes/${initial.id}/pdf`, "_blank", "noopener");
  }

  async function openSend() {
    if (dirty && !(await save({ silent: true }))) return;
    setSendForm({ to: client?.email || "", message: "" });
    setSendOpen(true);
  }

  async function send() {
    setBusy("send");
    try {
      await api(`/api/admin/quotes/${initial.id}/send`, { method: "POST", body: sendForm });
      setStatus((s) => (s === "rascunho" ? "enviado" : s));
      setSendOpen(false);
      toast(`Orçamento enviado para ${sendForm.to}.`);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(null);
    }
  }

  const job = initial?.jobs?.[0];
  const net = totals.subtotal - totals.discount_total;

  return (
    <div>
      <PageHeader
        back={{ href: "/dashboard/orcamentos", label: "Orçamentos" }}
        title={isNew ? "Novo orçamento" : initial.number}
        description={isNew ? "Preencha o cliente e as linhas; o número é atribuído ao guardar." : client?.name}
        actions={
          <>
            {!isNew && <StateBadge map={QUOTE_STATUS} value={status} />}
            {!isNew && (
              <>
                <Button icon={Eye} onClick={preview}>PDF</Button>
                <Button icon={Send} onClick={openSend}>Enviar</Button>
              </>
            )}
            <Button variant="primary" icon={Save} loading={busy === "save"} onClick={() => save()} disabled={!dirty && !isNew}>
              {isNew ? "Criar orçamento" : dirty ? "Guardar" : "Guardado"}
            </Button>
          </>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-6">
          <Card title="Dados do orçamento">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Cliente" required className="sm:col-span-2">
                <div className="flex gap-2">
                  <Select
                    value={form.client_id}
                    onChange={(e) => set({ client_id: e.target.value })}
                    options={clients.options}
                    placeholder={clients.loading ? "A carregar..." : "Selecione um cliente"}
                  />
                  <Button icon={UserPlus} onClick={() => setNewClient(true)} title="Novo cliente">
                    <span className="hidden sm:inline">Novo</span>
                  </Button>
                </div>
              </Field>
              <Field label="Assunto" className="sm:col-span-2">
                <Input value={form.title} onChange={(e) => set({ title: e.target.value })} placeholder="Ex.: Fornecimento e montagem de janelas em alumínio" />
              </Field>
              <Field label="Data">
                <Input type="date" value={form.issue_date} onChange={(e) => set({ issue_date: e.target.value })} />
              </Field>
              <Field label="Válido até">
                <Input type="date" value={form.valid_until || ""} onChange={(e) => set({ valid_until: e.target.value })} />
              </Field>
            </div>
          </Card>

          <Card
            title="Linhas"
            actions={
              <Button size="sm" icon={Plus} onClick={() => { setLines((ls) => [...ls, emptyLine()]); setDirty(true); }}>
                Adicionar linha
              </Button>
            }
            bodyClassName="px-5 py-2"
          >
            {lines.map((line) => (
              <LineRow
                key={line.key}
                line={line}
                products={products.rows}
                onChange={(next) => setLine(line.key, next)}
                onRemove={() => { setLines((ls) => (ls.length > 1 ? ls.filter((l) => l.key !== line.key) : [emptyLine()])); setDirty(true); }}
              />
            ))}
            {!products.loading && !products.rows.length && (
              <p className="py-3 text-xs text-slate-400">
                Dica: crie artigos em <Link href="/dashboard/stock" className="underline">Artigos e stock</Link> para preencher linhas mais depressa.
              </p>
            )}
          </Card>

          <Card title="Observações e condições">
            <div className="grid gap-4">
              <Field label="Observações (aparecem no PDF)">
                <Textarea rows={3} value={form.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Ex.: medições confirmadas no local a 12/03" />
              </Field>
              <Field label="Condições">
                <Textarea rows={4} value={form.terms || ""} onChange={(e) => set({ terms: e.target.value })} />
              </Field>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Totais">
            <div className="space-y-2 text-sm">
              <div className="flex justify-between"><span className="text-slate-500">Subtotal</span><span className="tabular-nums">{eur(totals.subtotal)}</span></div>
              <div className="flex items-center justify-between gap-3">
                <span className="whitespace-nowrap text-slate-500">Desconto (%)</span>
                <div className="w-24">
                  <Input type="number" step="0.5" min="0" max="100" className="py-1 text-right" value={form.discount_pct} onChange={(e) => set({ discount_pct: e.target.value })} />
                </div>
              </div>
              {totals.discount_total > 0 && (
                <div className="flex justify-between text-slate-500"><span>Desconto</span><span className="tabular-nums">− {eur(totals.discount_total)}</span></div>
              )}
              {vatBreakdown.map((v) => (
                <div key={v.rate} className="flex justify-between text-slate-500">
                  <span>IVA {v.rate}%</span>
                  <span className="tabular-nums">{eur(v.vat)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-semibold text-slate-900">
                <span>Total</span>
                <span className="tabular-nums">{eur(totals.total)}</span>
              </div>
              <p className="text-xs text-slate-400">Valor sem IVA: {eur(net)}</p>
            </div>
          </Card>

          {!isNew && (
            <Card title="Ações">
              <div className="grid gap-2">
                {job ? (
                  <Button icon={HardHat} href={`/dashboard/obras/${job.id}`}>Ver obra {job.number}</Button>
                ) : (
                  <Button variant="success" icon={HardHat} loading={busy === "convert"} onClick={convert}>Adjudicado → criar obra</Button>
                )}
                <Button
                  icon={Receipt}
                  onClick={() =>
                    setInvoice(
                      invoiceDefaults({
                        client_id: form.client_id,
                        quote_id: initial.id,
                        job_id: job?.id || null,
                        kind: "adiantamento",
                        description: `Adiantamento 50% — ${initial.number}`,
                        subtotal: Math.round(net * 50) / 100,
                        vat_total: Math.round((totals.total - net) * 50) / 100,
                        total: Math.round(totals.total * 50) / 100,
                      })
                    )
                  }
                >
                  Registar fatura / adiantamento
                </Button>
                {status !== "aceite" && <Button icon={CheckCircle2} loading={busy === "aceite"} onClick={() => changeStatus("aceite")}>Marcar como aceite</Button>}
                {status !== "recusado" && <Button icon={XCircle} loading={busy === "recusado"} onClick={() => changeStatus("recusado")}>Marcar como recusado</Button>}
                {status !== "enviado" && status !== "rascunho" && <Button loading={busy === "enviado"} onClick={() => changeStatus("enviado")}>Voltar a “enviado”</Button>}
                <Button icon={Copy} loading={busy === "duplicate"} onClick={duplicate}>Duplicar</Button>
                <Button variant="danger" icon={Trash2} onClick={remove}>Apagar</Button>
              </div>
              <div className="mt-4 space-y-1 border-t border-slate-100 pt-3 text-xs text-slate-400">
                {initial.sent_at && <p>Enviado em {date(initial.sent_at)}</p>}
                {initial.decided_at && <p>Decidido em {date(initial.decided_at)}</p>}
                {initial.invoices?.map((i) => (
                  <p key={i.id}>Fatura {i.external_ref || i.number}: {eur(i.total)}</p>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>

      <RecordModal
        open={newClient}
        onClose={() => setNewClient(false)}
        resource="clients"
        fields={clientFields}
        record={{ type: "particular" }}
        title="Novo cliente"
        onSaved={(row) => {
          clients.refresh();
          set({ client_id: row.id });
        }}
      />

      <RecordModal
        open={Boolean(invoice)}
        onClose={() => setInvoice(null)}
        resource="invoices"
        fields={invoiceFields}
        record={invoice}
        onFieldChange={invoiceFieldChange}
        title="Registar fatura"
        onSaved={() => router.refresh()}
      />

      <Modal
        open={sendOpen}
        onClose={() => setSendOpen(false)}
        title="Enviar orçamento por email"
        footer={
          <>
            <Button onClick={() => setSendOpen(false)}>Cancelar</Button>
            <Button variant="primary" icon={Send} loading={busy === "send"} onClick={send}>Enviar</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Para" required>
            <Input type="email" value={sendForm.to} onChange={(e) => setSendForm((f) => ({ ...f, to: e.target.value }))} />
          </Field>
          <Field label="Mensagem adicional (opcional)">
            <Textarea rows={4} value={sendForm.message} onChange={(e) => setSendForm((f) => ({ ...f, message: e.target.value }))} />
          </Field>
          <p className="text-xs text-slate-500">O PDF do orçamento ({eur(totals.total)}) segue em anexo. O estado passa a “enviado”.</p>
        </div>
      </Modal>
    </div>
  );
}
