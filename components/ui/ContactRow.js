"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import { ChevronDown, FileText, Mail, Phone, Trash2, UserPlus, Users } from "lucide-react";
import { formatDate } from "@/utils/util";
import StatusBadge from "./StatusBadge";
import StatusSelect from "./StatusSelect";
import { Button, Textarea, useFeedback } from "@/components/admin/ui";
import { api } from "@/components/admin/client-api";

function ContactRow({ contact, onUpdate, onPatched, onDeleted }) {
  const router = useRouter();
  const { toast, confirm } = useFeedback();
  const [expanded, setExpanded] = useState(false);
  const [notes, setNotes] = useState(contact.notes || "");
  const [busy, setBusy] = useState(null);

  async function ensureClient() {
    if (contact.client_id) return contact.client_id;
    const json = await api(`/api/admin/contacts/${contact.id}/convert`, { method: "POST" });
    onPatched?.({ ...contact, client_id: json.data.client_id, status: contact.status === "novo" ? "em_contacto" : contact.status });
    return json.data.client_id;
  }

  async function convert() {
    setBusy("convert");
    try {
      const clientId = await ensureClient();
      toast("Cliente criado a partir do pedido.");
      router.push(`/dashboard/clientes/${clientId}`);
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(null);
    }
  }

  async function createQuote() {
    setBusy("quote");
    try {
      const clientId = await ensureClient();
      router.push(`/dashboard/orcamentos/novo?client=${clientId}&contact=${contact.id}`);
    } catch (err) {
      toast(err.message, "error");
      setBusy(null);
    }
  }

  async function saveNotes() {
    setBusy("notes");
    try {
      const json = await api("/api/contacts", { method: "PATCH", body: { id: contact.id, notes } });
      onPatched?.({ ...contact, ...json.data });
      toast("Notas guardadas.");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setBusy(null);
    }
  }

  async function remove() {
    const ok = await confirm({ title: "Apagar pedido", message: `Apagar o pedido de ${contact.name}?`, confirmLabel: "Apagar", danger: true });
    if (!ok) return;
    try {
      await api(`/api/contacts?id=${contact.id}`, { method: "DELETE" });
      onDeleted?.(contact.id);
      toast("Pedido apagado.");
    } catch (err) {
      toast(err.message, "error");
    }
  }

  return (
    <>
      <tr className="cursor-pointer border-b border-slate-100 transition-colors hover:bg-slate-50" onClick={(e) => !e.target.closest("a,button") && setExpanded((v) => !v)}>
        <td className="px-5 py-3 align-top">
          <p className="font-medium text-slate-900">{contact.name}</p>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
            <Mail size={12} />
            {contact.email}
          </p>
        </td>
        <td className="hidden px-4 py-3 align-top lg:table-cell">
          <p className="max-w-[240px] truncate text-sm text-slate-700">{contact.service || "Não indicado"}</p>
          <p className="mt-0.5 text-xs text-slate-400">{formatDate(contact.created_at, true)}</p>
        </td>
        <td className="hidden px-4 py-3 align-top md:table-cell">
          <p className="line-clamp-2 max-w-md text-sm text-slate-600">{contact.message}</p>
        </td>
        <td className="px-4 py-3 align-top">
          <StatusBadge status={contact.status} />
          {contact.client_id && (
            <p className="mt-1 flex items-center gap-1 text-[11px] text-slate-400">
              <Users size={11} /> Cliente
            </p>
          )}
        </td>
        <td className="px-5 py-3 align-top">
          <div className="flex justify-end gap-1.5">
            {contact.phone && (
              <a href={`tel:${contact.phone}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-white hover:text-slate-900" aria-label={`Ligar para ${contact.name}`}>
                <Phone size={15} />
              </a>
            )}
            <a href={`mailto:${contact.email}`} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-white hover:text-slate-900" aria-label={`Enviar email para ${contact.name}`}>
              <Mail size={15} />
            </a>
            <button
              type="button"
              onClick={createQuote}
              disabled={busy === "quote"}
              title="Criar orçamento"
              aria-label="Criar orçamento"
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-white hover:text-slate-900 disabled:opacity-50"
            >
              <FileText size={15} />
            </button>
            <button type="button" onClick={() => setExpanded((v) => !v)} className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-500 hover:bg-white" aria-label="Ver detalhes">
              <ChevronDown size={15} className={clsx("transition-transform", expanded && "rotate-180")} />
            </button>
          </div>
        </td>
      </tr>

      {expanded && (
        <tr className="border-b border-slate-100 bg-slate-50">
          <td colSpan={5} className="px-5 py-5">
            <div className="grid gap-5 lg:grid-cols-[1fr_300px]">
              <div className="space-y-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Mensagem do cliente</p>
                  <p className="mt-2 whitespace-pre-line rounded-md border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">{contact.message}</p>
                </div>
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Notas internas</p>
                  <Textarea className="mt-2" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: ligar na terça depois das 18h" />
                  <div className="mt-2 flex justify-end">
                    <Button size="sm" loading={busy === "notes"} onClick={saveNotes} disabled={(contact.notes || "") === notes}>
                      Guardar notas
                    </Button>
                  </div>
                </div>
              </div>
              <div className="space-y-4 rounded-md border border-slate-200 bg-white p-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">Estado</p>
                  <div className="mt-2">
                    <StatusSelect contactId={contact.id} currentStatus={contact.status} onUpdate={onUpdate} />
                  </div>
                </div>
                <div className="space-y-1.5 text-sm text-slate-600">
                  {contact.phone && (
                    <a href={`tel:${contact.phone}`} className="flex items-center gap-2 hover:text-slate-950">
                      <Phone size={14} /> {contact.phone}
                    </a>
                  )}
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2 break-all hover:text-slate-950">
                    <Mail size={14} /> {contact.email}
                  </a>
                </div>
                <div className="flex flex-col gap-2 border-t border-slate-100 pt-4">
                  {contact.client_id ? (
                    <Link href={`/dashboard/clientes/${contact.client_id}`} className="inline-flex items-center justify-center gap-2 rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                      <Users size={15} /> Ver ficha do cliente
                    </Link>
                  ) : (
                    <Button icon={UserPlus} loading={busy === "convert"} onClick={convert}>
                      Converter em cliente
                    </Button>
                  )}
                  <Button variant="primary" icon={FileText} loading={busy === "quote"} onClick={createQuote}>
                    Criar orçamento
                  </Button>
                  <Button variant="danger" icon={Trash2} onClick={remove}>
                    Apagar pedido
                  </Button>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default ContactRow;
