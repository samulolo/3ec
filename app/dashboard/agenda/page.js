"use client";

import { useMemo, useState } from "react";
import clsx from "clsx";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";
import CrudPage from "@/components/admin/CrudPage";
import RecordModal from "@/components/admin/RecordModal";
import { Button, Card, ErrorState, PageHeader, Select, Tabs } from "@/components/admin/ui";
import { useList, useOptions } from "@/components/admin/hooks";
import { time } from "@/components/admin/format";
import { eventColumns, eventDefaults, eventFields } from "@/components/admin/schemas";
import { EVENT_TYPE, opts } from "@/lib/admin/constants";

const WEEKDAYS = ["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"];

function monthGrid(year, month) {
  const first = new Date(year, month, 1);
  const offset = (first.getDay() + 6) % 7; // segunda = 0
  const start = new Date(year, month, 1 - offset);
  return Array.from({ length: 42 }, (_, i) => new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
}

const dayKey = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

function Calendar() {
  const now = new Date();
  const [cursor, setCursor] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [member, setMember] = useState("");
  const [editing, setEditing] = useState(null);
  const team = useOptions("team", { params: { active: "true" } });

  const days = useMemo(() => monthGrid(cursor.y, cursor.m), [cursor]);
  const params = useMemo(
    () => ({
      from: new Date(days[0].getFullYear(), days[0].getMonth(), days[0].getDate()).toISOString(),
      to: new Date(days[41].getFullYear(), days[41].getMonth(), days[41].getDate(), 23, 59, 59).toISOString(),
      member_id: member,
      limit: 1000,
    }),
    [days, member]
  );
  const events = useList("events", params);

  const byDay = useMemo(() => {
    const map = {};
    for (const e of events.data) (map[dayKey(new Date(e.starts_at))] ||= []).push(e);
    return map;
  }, [events.data]);

  const move = (delta) =>
    setCursor(({ y, m }) => {
      const d = new Date(y, m + delta, 1);
      return { y: d.getFullYear(), m: d.getMonth() };
    });

  const newOn = (d) => {
    const start = new Date(d.getFullYear(), d.getMonth(), d.getDate(), 9, 0);
    setEditing({ ...eventDefaults(), starts_at: start.toISOString(), member_id: member || null });
  };

  const today = dayKey(now);
  const title = new Date(cursor.y, cursor.m, 1).toLocaleDateString("pt-PT", { month: "long", year: "numeric" });

  return (
    <>
      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 p-3">
          <Button size="sm" icon={ChevronLeft} onClick={() => move(-1)} aria-label="Mês anterior" />
          <Button size="sm" icon={ChevronRight} onClick={() => move(1)} aria-label="Mês seguinte" />
          <Button size="sm" onClick={() => setCursor({ y: now.getFullYear(), m: now.getMonth() })}>Hoje</Button>
          <h2 className="ml-2 font-heading text-base font-semibold text-slate-900 first-letter:uppercase">{title}</h2>
          <div className="ml-auto flex items-center gap-2">
            <Select className="w-auto py-1.5 text-xs" value={member} onChange={(e) => setMember(e.target.value)} options={team.options} placeholder="Toda a equipa" />
            <Button size="sm" variant="primary" icon={Plus} onClick={() => newOn(now)}>Marcação</Button>
          </div>
        </div>
        {events.error ? (
          <ErrorState message={events.error} onRetry={events.reload} />
        ) : (
          <div className={clsx("overflow-x-auto", events.loading && "opacity-60")}>
            <div className="grid min-w-[720px] grid-cols-7 border-b border-slate-100 bg-slate-50/80">
              {WEEKDAYS.map((d) => (
                <div key={d} className="px-2 py-2 text-center text-[11px] font-semibold uppercase tracking-wider text-slate-500">{d}</div>
              ))}
            </div>
            <div className="grid min-w-[720px] grid-cols-7">
              {days.map((d) => {
                const key = dayKey(d);
                const list = byDay[key] || [];
                const inMonth = d.getMonth() === cursor.m;
                return (
                  <div
                    key={key}
                    onClick={(e) => !e.target.closest("button") && newOn(d)}
                    className={clsx("min-h-28 cursor-pointer border-b border-r border-slate-100 p-1.5 transition-colors hover:bg-slate-50 [&:nth-child(7n)]:border-r-0", !inMonth && "bg-slate-50/60")}
                  >
                    <div className={clsx("mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium", key === today ? "bg-slate-900 text-white" : inMonth ? "text-slate-700" : "text-slate-300")}>
                      {d.getDate()}
                    </div>
                    <div className="space-y-1">
                      {list.slice(0, 4).map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setEditing(ev)}
                          className={clsx("block w-full truncate rounded px-1.5 py-0.5 text-left text-[11px] font-medium text-white", ev.done && "opacity-50 line-through")}
                          style={{ backgroundColor: EVENT_TYPE[ev.type]?.color || "#475569" }}
                          title={`${time(ev.starts_at)} ${ev.title}${ev.member ? ` · ${ev.member.name}` : ""}`}
                        >
                          {time(ev.starts_at)} {ev.title}
                        </button>
                      ))}
                      {list.length > 4 && <p className="px-1 text-[11px] text-slate-400">+{list.length - 4} mais</p>}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
        <div className="flex flex-wrap gap-3 px-4 py-3">
          {Object.entries(EVENT_TYPE).map(([k, v]) => (
            <span key={k} className="inline-flex items-center gap-1.5 text-xs text-slate-500">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: v.color }} />
              {v.label}
            </span>
          ))}
        </div>
      </Card>
      <RecordModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        resource="events"
        fields={eventFields}
        record={editing}
        title={editing?.id ? "Editar marcação" : "Nova marcação"}
        onSaved={() => events.reload()}
      />
    </>
  );
}

export default function AgendaPage() {
  const [view, setView] = useState("calendario");
  return (
    <div>
      {view === "calendario" && <PageHeader title="Agenda" description="Medições, montagens, visitas e entregas da equipa." />}
      <Tabs
        value={view}
        onChange={setView}
        tabs={[
          { value: "calendario", label: "Calendário" },
          { value: "lista", label: "Lista" },
        ]}
      />
      {view === "calendario" ? (
        <Calendar />
      ) : (
        <CrudPage
          resource="events"
          title="Agenda"
          description="Todas as marcações, com filtros."
          singular="marcação"
          fields={eventFields}
          defaults={eventDefaults}
          columns={eventColumns}
          dateRange
          filters={[
            { name: "type", label: "Todos os tipos", options: opts.eventType },
            { name: "done", label: "Pendentes e concluídas", options: [{ value: "false", label: "Pendentes" }, { value: "true", label: "Concluídas" }] },
          ]}
        />
      )}
    </div>
  );
}

