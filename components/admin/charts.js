"use client";

import { useState } from "react";
import { eur } from "./format";

// Paleta categórica (ordem fixa): azul, laranja — validada para daltonismo.
export const SERIES_COLORS = ["#2a78d6", "#eb6834"];

const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];

function niceMax(v) {
  if (v <= 0) return 100;
  const p = 10 ** Math.floor(Math.log10(v));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p;
}

const compact = new Intl.NumberFormat("pt-PT", { notation: "compact", maximumFractionDigits: 1 });

/** Barras agrupadas por mês (mesmo eixo, euros). series: [{ key, label }] */
export function MonthlyBars({ months, series, height = 220 }) {
  const [hover, setHover] = useState(null);
  const max = niceMax(Math.max(0, ...months.flatMap((m) => series.map((s) => Number(m[s.key]) || 0))));
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => t * max);

  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-4">
        {series.map((s, i) => (
          <span key={s.key} className="inline-flex items-center gap-1.5 text-xs text-slate-600">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: SERIES_COLORS[i] }} />
            {s.label}
          </span>
        ))}
      </div>
      <div className="relative flex" style={{ height }}>
        <div className="flex w-12 shrink-0 flex-col-reverse justify-between pb-5 pr-2 text-right text-[10px] text-slate-400">
          {ticks.map((t) => (
            <span key={t} className="leading-none">{compact.format(t)}</span>
          ))}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-x-0 top-0 bottom-5 flex flex-col-reverse justify-between">
            {ticks.map((t) => (
              <div key={t} className="border-t border-slate-100" />
            ))}
          </div>
          <div className="absolute inset-x-0 top-0 bottom-5 flex items-end">
            {months.map((m, mi) => (
              <div
                key={mi}
                className="relative flex h-full flex-1 items-end justify-center gap-[2px] px-[3px]"
                onMouseEnter={() => setHover(mi)}
                onMouseLeave={() => setHover(null)}
              >
                {hover === mi && <div className="absolute inset-0 rounded bg-slate-100/70" />}
                {series.map((s, i) => {
                  const v = Number(m[s.key]) || 0;
                  return (
                    <div
                      key={s.key}
                      className="relative w-full max-w-[14px] rounded-t"
                      style={{ height: `${(v / max) * 100}%`, minHeight: v > 0 ? 2 : 0, backgroundColor: SERIES_COLORS[i] }}
                    />
                  );
                })}
                {hover === mi && (
                  <div className="pointer-events-none absolute bottom-full z-10 mb-1 w-max rounded-md border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg">
                    <p className="mb-1 font-semibold text-slate-900">{MONTHS[mi]}</p>
                    {series.map((s, i) => (
                      <p key={s.key} className="flex items-center gap-1.5 text-slate-600">
                        <span className="h-2 w-2 rounded-sm" style={{ backgroundColor: SERIES_COLORS[i] }} />
                        {s.label}: <span className="font-medium text-slate-900">{eur(m[s.key])}</span>
                      </p>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
          <div className="absolute inset-x-0 bottom-0 flex h-5 items-end">
            {months.map((_, mi) => (
              <div key={mi} className="flex-1 text-center text-[10px] text-slate-400">{MONTHS[mi]}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Barras horizontais de uma série (ex.: despesas por categoria). items: [{ label, value }] */
export function HBars({ items, format = eur }) {
  const max = Math.max(0, ...items.map((i) => i.value));
  if (!items.length) return <p className="text-sm text-slate-400">Sem dados.</p>;
  return (
    <div className="space-y-2.5">
      {items.map((i) => (
        <div key={i.label} title={`${i.label}: ${format(i.value)}`}>
          <div className="mb-1 flex justify-between gap-3 text-xs">
            <span className="truncate text-slate-600">{i.label}</span>
            <span className="font-medium tabular-nums text-slate-900">{format(i.value)}</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100">
            <div className="h-2 rounded-full" style={{ width: `${max ? (i.value / max) * 100 : 0}%`, backgroundColor: SERIES_COLORS[0] }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export { MONTHS };
