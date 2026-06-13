"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  Clock,
  ExternalLink,
  Filter,
  MessageSquare,
  LogOut,
  RefreshCw,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import clsx from "clsx";
import { CUSTOMER_STATUS, CUSTOMER_STATUS_VALUES } from "@/lib/customer-model";

import ContactRow from "@/components/ui/ContactRow";

export const STATUS_CONFIG = {
  [CUSTOMER_STATUS.NEW]: {
    label: "Novo",
    shortLabel: "Novos",
    tone: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  [CUSTOMER_STATUS.CONTACTING]: {
    label: "Em contacto",
    shortLabel: "Em contacto",
    tone: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  [CUSTOMER_STATUS.QUOTE_SENT]: {
    label: "Orçamento enviado",
    shortLabel: "Orçamentos",
    tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  [CUSTOMER_STATUS.CLOSED]: {
    label: "Fechado",
    shortLabel: "Fechados",
    tone: "bg-slate-100 text-slate-800 border-slate-300",
    dot: "bg-slate-700",
  },
  [CUSTOMER_STATUS.CANCELED]: {
    label: "Cancelado",
    shortLabel: "Cancelados",
    tone: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
};

export const STATUS_ORDER = CUSTOMER_STATUS_VALUES;



function MetricCard({ icon: Icon, label, value, helper }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 font-heading text-3xl font-semibold tracking-normal text-slate-900">{value}</p>
        </div>
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-slate-100">
          <Icon size={19} className="text-slate-700" />
        </div>
      </div>
      {helper && <p className="mt-3 text-xs font-medium text-slate-400">{helper}</p>}
    </div>
  );

}




export default function Dashboard() {
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("todos");
  const [refreshing, setRefreshing] = useState(false);

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const fetchContacts = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else setLoading(true);

    try {
      const res = await fetch("/api/contacts");
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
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

  const handleUpdate = async (id, status) => {
    const res = await fetch("/api/contacts", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });

    if (res.ok) {
      const json = await res.json();
      setContacts((prev) => prev.map((contact) => (contact.id === id ? { ...contact, ...json.data } : contact)));
    }
  };

  const stats = useMemo(() => {
    const total = contacts.length;
    const open = contacts.filter((contact) => ![CUSTOMER_STATUS.CLOSED, CUSTOMER_STATUS.CANCELED].includes(contact.status)).length;
    const novos = contacts.filter((contact) => contact.status === CUSTOMER_STATUS.NEW).length;
    const orcamentos = contacts.filter((contact) => contact.quote_sent).length;
    const fechados = contacts.filter((contact) => contact.status === CUSTOMER_STATUS.CLOSED).length;
    const conversion = total ? Math.round((fechados / total) * 100) : 0;

    return { total, open, novos, orcamentos, fechados, conversion };
  }, [contacts]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return contacts.filter((contact) => {
      const matchSearch =
        !query ||
        contact.name?.toLowerCase().includes(query) ||
        contact.email?.toLowerCase().includes(query) ||
        contact.phone?.toLowerCase().includes(query) ||
        contact.service?.toLowerCase().includes(query) ||
        contact.message?.toLowerCase().includes(query);
      const matchStatus = filterStatus === "todos" || contact.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [contacts, filterStatus, search]);

  return (
    <main className="min-h-screen bg-white">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link href="/" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950">
              <ArrowLeft size={16} />
              Site
            </Link>
            <div className="h-6 w-px shrink-0 bg-slate-200" />
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-slate-900">
                <span className="font-heading text-xs font-semibold text-white">Caixilhoaqui</span>
              </div>
              <div className="min-w-0">
                <p className="truncate font-heading font-semibold leading-tight text-slate-900">Gestão de contactos</p>
                <p className="truncate text-xs font-medium text-slate-400">Pipeline comercial da Caixilhoaqui</p>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => fetchContacts(true)}
              disabled={refreshing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
            >
              <RefreshCw size={15} className={clsx(refreshing && "animate-spin")} />
              Atualizar
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
            >
              <LogOut size={15} />
              Sair
            </button>
          </div>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-slate-50">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="font-heading text-xs font-medium uppercase tracking-[0.18em] text-slate-500">Dashboard</p>
              <h1 className="mt-2 font-heading text-3xl font-semibold tracking-normal text-slate-900">Pedidos de contacto</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                Acompanhe novos pedidos, orçamentos enviados e contactos fechados a partir do formulário do site.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="mailto:geral@caixilhoaqui.pt" className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-slate-700">
                <Send size={15} />
                Email
              </a>
              <Link href="/" className="inline-flex items-center gap-2 rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50">
                Ver site
                <ExternalLink size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricCard icon={Users} label="Total" value={stats.total} helper="Pedidos registados" />
          <MetricCard icon={AlertCircle} label="Por responder" value={stats.novos} helper="Novos contactos" />
          <MetricCard icon={Clock} label="Em aberto" value={stats.open} helper="Em acompanhamento" />
          <MetricCard icon={MessageSquare} label="Orçamentos" value={stats.orcamentos} helper="Enviados ao cliente" />
          <MetricCard icon={CheckCircle2} label="Conversão" value={`${stats.conversion}%`} helper={`${stats.fechados} fechados`} />
        </div>

        <div className="mt-8 overflow-hidden rounded-md border border-slate-200 bg-white">
          <div className="border-b border-slate-200 p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="font-heading text-lg font-semibold text-slate-900">Contactos recebidos</h2>
                <p className="mt-1 text-sm text-slate-500">Clique numa linha para ver a mensagem completa e gerir o estado.</p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative sm:w-80">
                  <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Pesquisar por cliente, email, telefone ou serviço"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="w-full rounded-md border border-slate-300 bg-white py-2.5 pl-10 pr-9 text-sm outline-none transition focus:border-slate-700"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                      aria-label="Limpar pesquisa"
                    >
                      <X size={15} />
                    </button>
                  )}
                </div>

                <div className="relative">
                  <Filter size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <select
                    value={filterStatus}
                    onChange={(event) => setFilterStatus(event.target.value)}
                    className="w-full appearance-none rounded-md border border-slate-300 bg-white py-2.5 pl-10 pr-10 text-sm font-medium text-slate-700 outline-none transition focus:border-slate-700 sm:w-56"
                  >
                    <option value="todos">Todos os estados</option>
                    {STATUS_ORDER.map((status) => (
                      <option key={status} value={status}>
                        {STATUS_CONFIG[status].label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="mt-5 flex gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setFilterStatus("todos")}
                className={clsx(
                  "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                  filterStatus === "todos" ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                )}
              >
                Todos ({contacts.length})
              </button>
              {STATUS_ORDER.map((status) => {
                const count = contacts.filter((contact) => contact.status === status).length;
                return (
                  <button
                    key={status}
                    type="button"
                    onClick={() => setFilterStatus(status)}
                    className={clsx(
                      "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                      filterStatus === status ? "border-slate-900 bg-slate-900 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
                    )}
                  >
                    {STATUS_CONFIG[status].shortLabel} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-80 items-center justify-center text-slate-400">
              <span className="mr-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-slate-800" />
              A carregar contactos...
            </div>
          ) : error ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
              <AlertCircle size={36} className="mb-3 text-slate-400" />
              <p className="font-heading font-semibold text-slate-900">Não foi possível carregar os contactos</p>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{error}</p>
              <button type="button" onClick={() => fetchContacts()} className="btn-primary mt-5 px-4 py-2 text-sm">
                Tentar novamente
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
              <Users size={38} className="mb-3 text-slate-300" />
              <p className="font-heading font-semibold text-slate-900">Nenhum contacto encontrado</p>
              <p className="mt-2 text-sm text-slate-500">Ajuste a pesquisa ou limpe os filtros para ver mais pedidos.</p>
              {(search || filterStatus !== "todos") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilterStatus("todos");
                  }}
                  className="mt-4 text-sm font-medium text-slate-700 hover:text-slate-950"
                >
                  Limpar filtros
                </button>
              )}
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[900px]">
                <thead className="bg-slate-50">
                  <tr className="text-left">
                    <th className="px-6 py-3 font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Cliente</th>
                    <th className="hidden px-4 py-3 font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400 lg:table-cell">Serviço/Data</th>
                    <th className="hidden px-4 py-3 font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400 md:table-cell">Resumo</th>
                    <th className="px-4 py-3 font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Estado</th>
                    <th className="px-6 py-3 text-right font-heading text-xs font-medium uppercase tracking-[0.16em] text-slate-400">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((contact) => (
                    <ContactRow key={contact.id} contact={contact} onUpdate={handleUpdate} />
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {!loading && !error && filtered.length > 0 && (
            <div className="border-t border-slate-100 px-6 py-4 text-sm font-medium text-slate-500">
              A mostrar {filtered.length} {filtered.length === 1 ? "contacto" : "contactos"}
              {filtered.length !== contacts.length && ` de ${contacts.length}`}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
