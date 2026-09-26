"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import clsx from "clsx";
import {
  BarChart3,
  Boxes,
  CalendarDays,
  ExternalLink,
  FileText,
  HardHat,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Receipt,
  Settings,
  Truck,
  UserCog,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { FeedbackProvider } from "./ui";

const NAV = [
  { items: [{ href: "/dashboard", label: "Visão geral", icon: LayoutDashboard, exact: true }] },
  {
    title: "Comercial",
    items: [
      { href: "/dashboard/pedidos", label: "Pedidos", icon: Inbox },
      { href: "/dashboard/clientes", label: "Clientes", icon: Users },
      { href: "/dashboard/orcamentos", label: "Orçamentos", icon: FileText },
    ],
  },
  {
    title: "Operação",
    items: [
      { href: "/dashboard/obras", label: "Obras", icon: HardHat },
      { href: "/dashboard/agenda", label: "Agenda", icon: CalendarDays },
      { href: "/dashboard/stock", label: "Artigos e stock", icon: Boxes },
      { href: "/dashboard/fornecedores", label: "Fornecedores", icon: Truck },
      { href: "/dashboard/equipa", label: "Equipa", icon: UserCog },
    ],
  },
  {
    title: "Finanças",
    items: [
      { href: "/dashboard/faturacao", label: "Faturação", icon: Receipt },
      { href: "/dashboard/despesas", label: "Despesas", icon: Wallet },
      { href: "/dashboard/relatorios", label: "Relatórios", icon: BarChart3 },
    ],
  },
];

function NavLinks({ pathname, onNavigate }) {
  return (
    <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4">
      {NAV.map((group, i) => (
        <div key={i}>
          {group.title && <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{group.title}</p>}
          <div className="space-y-0.5">
            {group.items.map((item) => {
              const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={clsx(
                    "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                    active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  )}
                >
                  <item.icon size={16} />
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );
}

export default function AdminShell({ children, authEnabled = true }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  const logout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  };

  const bottom = (
    <div className="space-y-0.5 border-t border-slate-200 px-3 py-3">
      <Link
        href="/dashboard/definicoes"
        className={clsx(
          "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
          pathname.startsWith("/dashboard/definicoes") ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100"
        )}
      >
        <Settings size={16} />
        Definições
      </Link>
      <Link href="/" className="flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
        <ExternalLink size={16} />
        Ver site
      </Link>
      {authEnabled ? (
        <button type="button" onClick={logout} className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100">
          <LogOut size={16} />
          Sair
        </button>
      ) : (
        <p className="px-3 py-2 text-[11px] leading-4 text-amber-700">Autenticação desativada — acesso sem login.</p>
      )}
    </div>
  );

  const brand = (
    <Link href="/dashboard" className="flex h-14 items-center gap-2 border-b border-slate-200 px-5">
      <Image src="/logo-horizontal.svg" alt="Caixilhoaqui" width={140} height={28} className="h-6 w-auto" priority />
      <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-slate-500">Gestão</span>
    </Link>
  );

  return (
    <FeedbackProvider>
      <div className="min-h-screen bg-slate-50">
        {/* Sidebar desktop */}
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-slate-200 bg-white lg:flex">
          {brand}
          <NavLinks pathname={pathname} />
          {bottom}
        </aside>

        {/* Topbar mobile */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 lg:hidden">
          <Link href="/dashboard">
            <Image src="/logo-horizontal.svg" alt="Caixilhoaqui" width={120} height={24} className="h-6 w-auto" />
          </Link>
          <button type="button" onClick={() => setOpen(true)} className="rounded-md p-2 text-slate-600 hover:bg-slate-100" aria-label="Abrir menu">
            <Menu size={20} />
          </button>
        </header>

        {open && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <div className="absolute inset-0 bg-slate-900/40" onClick={() => setOpen(false)} />
            <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">
              <div className="flex items-center justify-between pr-3">
                {brand}
                <button type="button" onClick={() => setOpen(false)} className="rounded-md p-2 text-slate-500 hover:bg-slate-100" aria-label="Fechar menu">
                  <X size={18} />
                </button>
              </div>
              <NavLinks pathname={pathname} onNavigate={() => setOpen(false)} />
              {bottom}
            </aside>
          </div>
        )}

        <main className="lg:pl-60">
          <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</div>
        </main>
      </div>
    </FeedbackProvider>
  );
}
