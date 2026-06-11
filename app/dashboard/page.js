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
  Mail,
  MessageSquare,
  Phone,
  LogOut,
  RefreshCw,
  Search,
  Send,
  Users,
  X,
} from "lucide-react";
import clsx from "clsx";

const STATUS_CONFIG = {
  novo: {
    label: "Novo",
    shortLabel: "Novos",
    tone: "bg-sky-50 text-sky-700 border-sky-200",
    dot: "bg-sky-500",
  },
  em_contacto: {
    label: "Em contacto",
    shortLabel: "Em contacto",
    tone: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  orcamento_enviado: {
    label: "Orçamento enviado",
    shortLabel: "Orçamentos",
    tone: "bg-violet-50 text-violet-700 border-violet-200",
    dot: "bg-violet-500",
  },
  fechado: {
    label: "Fechado",
    shortLabel: "Fechados",
    tone: "bg-emerald-50 text-emerald-700 border-emerald-200",
    dot: "bg-emerald-500",
  },
  cancelado: {
    label: "Cancelado",
    shortLabel: "Cancelados",
    tone: "bg-rose-50 text-rose-700 border-rose-200",
    dot: "bg-rose-500",
  },
};

const STATUS_ORDER = ["novo", "em_contacto", "orcamento_enviado", "fechado", "cancelado"];

function formatDate(dateValue, withTime = false) {
  if (!dateValue) return "-";
  return new Date(dateValue).toLocaleDateString("pt-PT", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
  });
}

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] ?? {
    label: status || "Sem estado",
    tone: "bg-slate-50 text-slate-600 border-slate-200",
    dot: "bg-slate-400",
  };

  return (
    <span className={clsx("inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold", cfg.tone)}>
      <span className={clsx("h-1.5 w-1.5 rounded-full", cfg.dot)} />
      {cfg.label}
    </span>
  );
}

function MetricCard({ icon: Icon, label, value, helper, accent }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-2 text-3xl font-black tracking-tight text-slate-950">{value}</p>
        </div>
        <div className={clsx("flex h-10 w-10 items-center justify-center rounded-lg", accent)}>
          <Icon size={19} className="text-white" />
        </div>
      </div>
      {helper && <p className="mt-3 text-xs font-medium text-slate-400">{helper}</p>}
    </div>
  );
}

function StatusSelect({ contactId, currentStatus, onUpdate }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSelect = async (status) => {
    setLoading(true);
    setOpen(false);
    await onUpdate(contactId, status);
    setLoading(false);
  };

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:border-slate-300 hover:bg-slate-50 disabled:opacity-60"
      >
        <StatusBadge status={currentStatus} />
        {loading ? (
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-cyan-700" />
        ) : (
          <ChevronDown size={15} className="text-slate-400" />
        )}
      </button>

      {open && (
        <>
          <button type="button" aria-label="Fechar menu" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-20 mt-2 min-w-56 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-xl">
            {STATUS_ORDER.map((status) => {
              const cfg = STATUS_CONFIG[status];
              return (
                <button
                  key={status}
                  type="button"
                  onClick={() => handleSelect(status)}
                  className={clsx(
                    "flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors hover:bg-slate-50",
                    status === currentStatus && "bg-slate-50 font-semibold"
                  )}
                >
                  <span className={clsx("h-2.5 w-2.5 rounded-full", cfg.dot)} />
                  {cfg.label}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

function ContactRow({ contact, onUpdate }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <tr className="border-b border-slate-100 transition-colors hover:bg-slate-50/70">
        <td className="px-6 py-4 align-top">
          <button type="button" onClick={() => setExpanded((value) => !value)} className="text-left">
            <p className="font-semibold text-slate-950">{contact.name}</p>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
              <Mail size={12} />
              {contact.email}
            </p>
          </button>
        </td>
        <td className="hidden px-4 py-4 align-top lg:table-cell">
          <p className="max-w-[240px] truncate text-sm font-medium text-slate-700">{contact.service || "Não indicado"}</p>
          <p className="mt-1 text-xs text-slate-400">{formatDate(contact.created_at, true)}</p>
        </td>
        <td className="hidden px-4 py-4 align-top md:table-cell">
          <p className="line-clamp-2 max-w-md text-sm leading-6 text-slate-600">{contact.message}</p>
        </td>
        <td className="px-4 py-4 align-top">
          <StatusBadge status={contact.status} />
        </td>
        <td className="px-6 py-4 align-top">
          <div className="flex justify-end gap-2">
            {contact.phone && (
              <a
                href={`tel:${contact.phone}`}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
                aria-label={`Ligar para ${contact.name}`}
              >
                <Phone size={16} />
              </a>
            )}
            <a
              href={`mailto:${contact.email}`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:border-cyan-200 hover:bg-cyan-50 hover:text-cyan-700"
              aria-label={`Enviar email para ${contact.name}`}
            >
              <Mail size={16} />
            </a>
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition-colors hover:bg-slate-50"
              aria-label="Ver detalhes"
            >
              <ChevronDown size={16} className={clsx("transition-transform", expanded && "rotate-180")} />
            </button>
          </div>
        </td>
      </tr>

      {expanded && (
        <tr className="border-b border-slate-100 bg-slate-50">
          <td colSpan={5} className="px-6 py-5">
            <div className="grid gap-5 lg:grid-cols-[1fr_280px]">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Mensagem do cliente</p>
                <p className="mt-2 rounded-lg border border-slate-200 bg-white p-4 text-sm leading-6 text-slate-700">
                  {contact.message}
                </p>
              </div>
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-xs font-bold uppercase tracking-wide text-slate-400">Gestão do pedido</p>
                <div className="mt-3">
                  <StatusSelect contactId={contact.id} currentStatus={contact.status} onUpdate={onUpdate} />
                </div>
                <div className="mt-4 space-y-2 text-sm text-slate-600">
                  {contact.phone && (
                    <a href={`tel:${contact.phone}`} className="flex items-center gap-2 hover:text-cyan-700">
                      <Phone size={14} />
                      {contact.phone}
                    </a>
                  )}
                  <a href={`mailto:${contact.email}`} className="flex items-center gap-2 hover:text-cyan-700">
                    <Mail size={14} />
                    {contact.email}
                  </a>
                </div>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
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
      setContacts((prev) => prev.map((contact) => (contact.id === id ? { ...contact, status } : contact)));
    }
  };

  const stats = useMemo(() => {
    const total = contacts.length;
    const open = contacts.filter((contact) => !["fechado", "cancelado"].includes(contact.status)).length;
    const novos = contacts.filter((contact) => contact.status === "novo").length;
    const orcamentos = contacts.filter((contact) => contact.status === "orcamento_enviado").length;
    const fechados = contacts.filter((contact) => contact.status === "fechado").length;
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
    <main className="min-h-screen bg-slate-100">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3 sm:gap-4">
            <Link href="/" className="inline-flex shrink-0 items-center gap-2 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-950">
              <ArrowLeft size={16} />
              Site
            </Link>
            <div className="h-6 w-px shrink-0 bg-slate-200" />
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg gradient-primary shadow-sm">
                <span className="text-xs font-black text-white">2EC</span>
              </div>
              <div className="min-w-0">
                <p className="truncate font-black leading-tight text-slate-950">Gestão de contactos</p>
                <p className="truncate text-xs font-medium text-slate-400">Pipeline comercial da 2EC</p>
              </div>
            </div>
          </div>

          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => fetchContacts(true)}
              disabled={refreshing}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 disabled:opacity-60 sm:w-auto"
            >
              <RefreshCw size={15} className={clsx(refreshing && "animate-spin")} />
              Atualizar
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-50 sm:w-auto"
            >
              <LogOut size={15} />
              Sair
            </button>
          </div>
        </div>
      </header>

      <section className="border-b border-slate-200 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-cyan-200">Dashboard</p>
              <h1 className="mt-2 text-3xl font-black tracking-tight text-white">Pedidos de contacto</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-300">
                Acompanhe novos pedidos, orçamentos enviados e contactos fechados a partir do formulário do site.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a href="mailto:geral@2ec.pt" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-950 transition-colors hover:bg-slate-100">
                <Send size={15} />
                Email
              </a>
              <Link href="/" className="inline-flex items-center gap-2 rounded-lg border border-white/20 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-white/10">
                Ver site
                <ExternalLink size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <MetricCard icon={Users} label="Total" value={stats.total} helper="Pedidos registados" accent="bg-slate-900" />
          <MetricCard icon={AlertCircle} label="Por responder" value={stats.novos} helper="Novos contactos" accent="bg-sky-600" />
          <MetricCard icon={Clock} label="Em aberto" value={stats.open} helper="Em acompanhamento" accent="bg-amber-500" />
          <MetricCard icon={MessageSquare} label="Orçamentos" value={stats.orcamentos} helper="Enviados ao cliente" accent="bg-violet-600" />
          <MetricCard icon={CheckCircle2} label="Conversão" value={`${stats.conversion}%`} helper={`${stats.fechados} fechados`} accent="bg-emerald-600" />
        </div>

        <div className="mt-8 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-200 p-5">
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-950">Contactos recebidos</h2>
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
                    className="w-full rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-9 text-sm outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/15"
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
                    className="w-full appearance-none rounded-lg border border-slate-200 bg-white py-2.5 pl-10 pr-10 text-sm font-semibold text-slate-700 outline-none transition focus:border-cyan-700 focus:ring-2 focus:ring-cyan-700/15 sm:w-56"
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
                  "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                  filterStatus === "todos" ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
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
                      "whitespace-nowrap rounded-full border px-3 py-1.5 text-xs font-bold transition-colors",
                      filterStatus === status ? "border-slate-950 bg-slate-950 text-white" : "border-slate-200 text-slate-600 hover:bg-slate-50"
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
              <span className="mr-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-cyan-700" />
              A carregar contactos...
            </div>
          ) : error ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
              <AlertCircle size={36} className="mb-3 text-rose-500" />
              <p className="font-bold text-slate-950">Não foi possível carregar os contactos</p>
              <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">{error}</p>
              <button type="button" onClick={() => fetchContacts()} className="btn-primary mt-5 px-4 py-2 text-sm">
                Tentar novamente
              </button>
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex min-h-80 flex-col items-center justify-center px-6 text-center">
              <Users size={38} className="mb-3 text-slate-300" />
              <p className="font-bold text-slate-950">Nenhum contacto encontrado</p>
              <p className="mt-2 text-sm text-slate-500">Ajuste a pesquisa ou limpe os filtros para ver mais pedidos.</p>
              {(search || filterStatus !== "todos") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setFilterStatus("todos");
                  }}
                  className="mt-4 text-sm font-semibold text-cyan-700 hover:text-cyan-900"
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
                    <th className="px-6 py-3 text-xs font-black uppercase tracking-wide text-slate-400">Cliente</th>
                    <th className="hidden px-4 py-3 text-xs font-black uppercase tracking-wide text-slate-400 lg:table-cell">Serviço/Data</th>
                    <th className="hidden px-4 py-3 text-xs font-black uppercase tracking-wide text-slate-400 md:table-cell">Resumo</th>
                    <th className="px-4 py-3 text-xs font-black uppercase tracking-wide text-slate-400">Estado</th>
                    <th className="px-6 py-3 text-right text-xs font-black uppercase tracking-wide text-slate-400">Ações</th>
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
