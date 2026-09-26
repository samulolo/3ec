"use client";

import Link from "next/link";
import {
  AlertTriangle,
  CalendarDays,
  CircleDollarSign,
  FileText,
  HardHat,
  Inbox,
  Plus,
  Receipt,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { Button, Card, EmptyState, ErrorState, PageHeader, Spinner, StateBadge, Stat } from "@/components/admin/ui";
import { useRecord } from "@/components/admin/hooks";
import { date, datetime, eur, num } from "@/components/admin/format";
import { EVENT_TYPE, JOB_STATUS } from "@/lib/admin/constants";
import { STATUS_CONFIG } from "@/lib/contact-status";

function Row({ href, left, sub, right }) {
  return (
    <Link href={href} className="flex items-center justify-between gap-3 rounded-md px-2 py-2 hover:bg-slate-50">
      <div className="min-w-0">
        <p className="truncate text-sm font-medium text-slate-800">{left}</p>
        {sub && <p className="truncate text-xs text-slate-400">{sub}</p>}
      </div>
      <div className="shrink-0 text-right text-sm">{right}</div>
    </Link>
  );
}

export default function Overview() {
  const stats = useRecord("/api/admin/stats");

  const greeting = (() => {
    const h = new Date().getHours();
    return h < 12 ? "Bom dia" : h < 20 ? "Boa tarde" : "Boa noite";
  })();

  const header = (
    <PageHeader
      title={greeting}
      description={new Date().toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
      actions={
        <>
          <Button icon={CalendarDays} href="/dashboard/agenda">Agenda</Button>
          <Button variant="primary" icon={Plus} href="/dashboard/orcamentos/novo">Novo orçamento</Button>
        </>
      }
    />
  );

  if (stats.loading && !stats.data) return <>{header}<Spinner /></>;
  if (stats.error) return <>{header}<ErrorState message={stats.error} onRetry={stats.reload} /></>;
  const s = stats.data;

  const alerts = [
    s.leads.new > 0 && { href: "/dashboard/pedidos", text: `${s.leads.new} pedido(s) de contacto por responder` },
    s.finance.overdue.length > 0 && { href: "/dashboard/faturacao", text: `${s.finance.overdue.length} fatura(s) vencida(s) — ${eur(s.finance.overdueValue)} por receber` },
    s.quotes.expired.length > 0 && { href: "/dashboard/orcamentos", text: `${s.quotes.expired.length} orçamento(s) enviado(s) com validade ultrapassada` },
    s.jobs.late.length > 0 && { href: "/dashboard/obras", text: `${s.jobs.late.length} obra(s) com prazo ultrapassado` },
    s.lowStock.length > 0 && { href: "/dashboard/stock", text: `${s.lowStock.length} artigo(s) abaixo do stock mínimo` },
  ].filter(Boolean);

  return (
    <div>
      {header}

      <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat icon={Inbox} tone="blue" label="Pedidos por responder" value={s.leads.new} href="/dashboard/pedidos" />
        <Stat icon={FileText} tone="violet" label="Orçamentos a aguardar" value={s.quotes.open} helper={eur(s.quotes.openValue)} href="/dashboard/orcamentos" />
        <Stat icon={HardHat} tone="sky" label="Obras ativas" value={s.jobs.active} helper={`${s.jobs.byStatus.por_agendar || 0} por agendar`} href="/dashboard/obras" />
        <Stat icon={Receipt} tone="amber" label="Por receber" value={eur(s.finance.receivable)} helper={s.finance.overdueValue > 0 ? `${eur(s.finance.overdueValue)} vencido` : "Nada vencido"} href="/dashboard/faturacao" />
        <Stat icon={CircleDollarSign} tone="emerald" label="Recebido este mês" value={eur(s.finance.receivedMonth)} />
        <Stat icon={Wallet} tone="orange" label="Despesas este mês" value={eur(s.finance.expensesMonth)} helper="Com IVA" href="/dashboard/despesas" />
        <Stat icon={TrendingUp} label="Saldo do mês" value={eur(s.finance.receivedMonth - s.finance.expensesMonth)} helper="Recebido − despesas" href="/dashboard/relatorios" />
        <Stat icon={FileText} label="Rascunhos" value={s.quotes.drafts} helper="Orçamentos por enviar" href="/dashboard/orcamentos" />
      </div>

      {alerts.length > 0 && (
        <div className="mb-6 space-y-2">
          {alerts.map((a) => (
            <Link key={a.text} href={a.href} className="flex items-center gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-sm text-amber-900 hover:bg-amber-100">
              <AlertTriangle size={15} className="shrink-0" />
              {a.text}
            </Link>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Próximos 7 dias" actions={<Button size="sm" variant="ghost" href="/dashboard/agenda">Ver agenda</Button>} bodyClassName="p-3">
          {s.agenda.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Sem marcações" description="Agende medições e montagens na agenda." />
          ) : (
            s.agenda.map((e) => (
              <Row
                key={e.id}
                href={e.job ? `/dashboard/obras/${e.job.id}` : "/dashboard/agenda"}
                left={<span className={e.done ? "text-slate-400 line-through" : ""}>{e.title}</span>}
                sub={[datetime(e.starts_at), e.member?.name, e.location].filter(Boolean).join(" · ")}
                right={<StateBadge map={EVENT_TYPE} value={e.type} />}
              />
            ))
          )}
        </Card>

        <Card title="Obras em curso" actions={<Button size="sm" variant="ghost" href="/dashboard/obras">Ver obras</Button>}>
          {s.jobs.active === 0 ? (
            <EmptyState icon={HardHat} title="Sem obras ativas" description="Converta um orçamento aceite em obra." />
          ) : (
            <div className="space-y-3">
              {Object.entries(JOB_STATUS)
                .filter(([k]) => !["concluida", "cancelada"].includes(k))
                .map(([k, v]) => {
                  const count = s.jobs.byStatus[k] || 0;
                  return (
                    <div key={k} className="flex items-center gap-3">
                      <span className="w-28 text-xs text-slate-500">{v.label}</span>
                      <div className="h-2 flex-1 rounded-full bg-slate-100">
                        <div className="h-2 rounded-full bg-[#2a78d6]" style={{ width: `${(count / s.jobs.active) * 100}%` }} />
                      </div>
                      <span className="w-6 text-right text-sm font-medium tabular-nums">{count}</span>
                    </div>
                  );
                })}
              {s.jobs.late.length > 0 && (
                <div className="border-t border-slate-100 pt-3">
                  <p className="mb-1 text-xs font-medium text-red-600">Prazo ultrapassado</p>
                  {s.jobs.late.slice(0, 5).map((j) => (
                    <Row key={j.id} href={`/dashboard/obras/${j.id}`} left={j.title} sub={`${j.number} · ${j.client?.name || ""}`} right={<span className="text-xs text-red-600">{date(j.due_date)}</span>} />
                  ))}
                </div>
              )}
            </div>
          )}
        </Card>

        <Card title="Últimos pedidos" actions={<Button size="sm" variant="ghost" href="/dashboard/pedidos">Ver pedidos</Button>} bodyClassName="p-3">
          {s.leads.recent.length === 0 ? (
            <EmptyState icon={Inbox} title="Sem pedidos" />
          ) : (
            s.leads.recent.map((c) => (
              <Row
                key={c.id}
                href="/dashboard/pedidos"
                left={c.name}
                sub={`${c.service || "Serviço não indicado"} · ${date(c.created_at)}`}
                right={
                  <span className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-medium ${STATUS_CONFIG[c.status]?.tone || ""}`}>
                    {STATUS_CONFIG[c.status]?.label || c.status}
                  </span>
                }
              />
            ))
          )}
        </Card>

        <Card title="A receber e stock" bodyClassName="p-3">
          {s.finance.overdue.length === 0 && s.lowStock.length === 0 ? (
            <EmptyState icon={Receipt} title="Tudo em dia" description="Sem faturas vencidas nem artigos abaixo do mínimo." />
          ) : (
            <>
              {s.finance.overdue.map((i) => (
                <Row
                  key={i.id}
                  href="/dashboard/faturacao"
                  left={`${i.external_ref || i.number} · ${i.client?.name || ""}`}
                  sub={`Venceu a ${date(i.due_date)}`}
                  right={<span className="font-medium text-red-600">{eur(i.balance)}</span>}
                />
              ))}
              {s.lowStock.map((p) => (
                <Row key={p.id} href="/dashboard/stock" left={p.name} sub={`Mínimo ${num(p.min_stock)} ${p.unit}`} right={<span className="font-medium text-amber-700">{num(p.stock_qty)} {p.unit}</span>} />
              ))}
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
