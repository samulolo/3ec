"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import clsx from "clsx";
import { AlertCircle, CheckCircle2, Clock, MessageSquare, RefreshCw, Search, Users, X } from "lucide-react";
import { CUSTOMER_STATUS } from "@/lib/customer-model";
import { STATUS_CONFIG, STATUS_ORDER } from "@/lib/contact-status";
import ContactRow from "@/components/ui/ContactRow";
import { Button, Card, EmptyState, ErrorState, Input, PageHeader, Spinner, Stat } from "@/components/admin/ui";
import { api } from "@/components/admin/client-api";

export default function PedidosPage() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("todos");

  const fetchContacts = useCallback(async (silent = false) => {
    silent ? setRefreshing(true) : setLoading(true);
    try {
      const json = await api("/api/contacts");
      setContacts(json.data ?? []);
      setError(null);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchContacts();
  }, [fetchContacts]);

  const patch = (row) => setContacts((prev) => prev.map((c) => (c.id === row.id ? { ...c, ...row } : c)));

  const handleUpdate = async (id, status) => {
    try {
      const json = await api("/api/contacts", { method: "PATCH", body: { id, status } });
      patch(json.data);
    } catch {
      /* o StatusSelect mantém o estado anterior */
    }
  };

  const stats = useMemo(() => {
    const total = contacts.length;
    const closed = contacts.filter((c) => c.status === CUSTOMER_STATUS.CLOSED).length;
    return {
      total,
      novos: contacts.filter((c) => c.status === CUSTOMER_STATUS.NEW).length,
      open: contacts.filter((c) => ![CUSTOMER_STATUS.CLOSED, CUSTOMER_STATUS.CANCELED].includes(c.status)).length,
      quotes: contacts.filter((c) => c.quote_sent).length,
      closed,
      conversion: total ? Math.round((closed / total) * 100) : 0,
    };
  }, [contacts]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return contacts.filter((c) => {
      const matchSearch = !q || [c.name, c.email, c.phone, c.service, c.message].some((v) => v?.toLowerCase().includes(q));
      return matchSearch && (filterStatus === "todos" || c.status === filterStatus);
    });
  }, [contacts, filterStatus, search]);

  return (
    <div>
      <PageHeader
        title="Pedidos de contacto"
        description="Pedidos recebidos pelo formulário do site. Converta-os em clientes e orçamentos."
        actions={
          <Button icon={RefreshCw} loading={refreshing} onClick={() => fetchContacts(true)}>
            Atualizar
          </Button>
        }
      />

      <div className="mb-6 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
        <Stat icon={Users} label="Total" value={stats.total} helper="Pedidos registados" />
        <Stat icon={AlertCircle} tone="blue" label="Por responder" value={stats.novos} helper="Novos contactos" />
        <Stat icon={Clock} tone="amber" label="Em aberto" value={stats.open} helper="Em acompanhamento" />
        <Stat icon={MessageSquare} tone="emerald" label="Com orçamento" value={stats.quotes} helper="Orçamento enviado" />
        <Stat icon={CheckCircle2} label="Conversão" value={`${stats.conversion}%`} helper={`${stats.closed} fechados`} />
      </div>

      <Card bodyClassName="p-0">
        <div className="space-y-3 border-b border-slate-100 p-3">
          <div className="relative max-w-md">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <Input className="pl-9 pr-9" placeholder="Pesquisar por cliente, email, telefone ou serviço" value={search} onChange={(e) => setSearch(e.target.value)} />
            {search && (
              <button type="button" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700" aria-label="Limpar pesquisa">
                <X size={15} />
              </button>
            )}
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {["todos", ...STATUS_ORDER].map((status) => {
              const count = status === "todos" ? contacts.length : contacts.filter((c) => c.status === status).length;
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => setFilterStatus(status)}
                  className={clsx(
                    "whitespace-nowrap rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                    filterStatus === status ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                  )}
                >
                  {status === "todos" ? "Todos" : STATUS_CONFIG[status].shortLabel} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {loading ? (
          <Spinner label="A carregar pedidos..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => fetchContacts()} />
        ) : filtered.length === 0 ? (
          <EmptyState icon={Users} title="Nenhum pedido encontrado" description="Ajuste a pesquisa ou os filtros." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-left">
                  <th className="px-5 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Cliente</th>
                  <th className="hidden px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 lg:table-cell">Serviço / data</th>
                  <th className="hidden px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 md:table-cell">Resumo</th>
                  <th className="px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">Estado</th>
                  <th className="px-5 py-2.5 text-right text-[11px] font-semibold uppercase tracking-wider text-slate-500">Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((contact) => (
                  <ContactRow
                    key={contact.id}
                    contact={contact}
                    onUpdate={handleUpdate}
                    onPatched={patch}
                    onDeleted={(id) => setContacts((prev) => prev.filter((c) => c.id !== id))}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
