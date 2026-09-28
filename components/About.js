"use client";

import { useState } from "react";
import Reveal from "@/components/Reveal";

const stats = [
  { value: "5+", label: "anos de experiência" },
  { value: "10+", label: "clientes satisfeitos" },
  { value: "98%", label: "taxa de satisfação" },
];

// Desenho decorativo (linhas de caixilhos/fachadas), original e leve
function Sketch({ className = "" }) {
  const frames = [
    { x: 40, y: 150, w: 90, h: 170, cols: 2, rows: 3 },
    { x: 150, y: 70, w: 120, h: 250, cols: 3, rows: 5 },
    { x: 290, y: 120, w: 80, h: 200, cols: 2, rows: 4 },
    { x: 390, y: 30, w: 140, h: 290, cols: 4, rows: 6 },
    { x: 550, y: 160, w: 100, h: 160, cols: 2, rows: 3 },
  ];
  return (
    <svg viewBox="0 0 680 330" fill="none" aria-hidden="true" className={className}>
      <defs>
        <linearGradient id="sketch-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="white" stopOpacity="0" />
          <stop offset="0.35" stopColor="white" stopOpacity="1" />
        </linearGradient>
        <mask id="sketch-mask">
          <rect width="680" height="330" fill="url(#sketch-fade)" />
        </mask>
      </defs>
      <g mask="url(#sketch-mask)" stroke="currentColor" strokeWidth="1" strokeLinecap="round">
        {frames.map((f, i) => (
          <g key={i}>
            <rect x={f.x} y={f.y} width={f.w} height={f.h} />
            <rect x={f.x + 4} y={f.y + 4} width={f.w - 8} height={f.h - 8} strokeOpacity="0.6" />
            {Array.from({ length: f.cols - 1 }, (_, c) => {
              const x = f.x + ((c + 1) * f.w) / f.cols;
              return <line key={`c${c}`} x1={x} y1={f.y + 4} x2={x} y2={f.y + f.h - 4} strokeOpacity="0.7" />;
            })}
            {Array.from({ length: f.rows - 1 }, (_, r) => {
              const y = f.y + ((r + 1) * f.h) / f.rows;
              return <line key={`r${r}`} x1={f.x + 4} y1={y} x2={f.x + f.w - 4} y2={y} strokeOpacity="0.5" />;
            })}
            {/* linhas de construção */}
            <line x1={f.x - 12} y1={f.y} x2={f.x + f.w + 12} y2={f.y} strokeOpacity="0.35" strokeDasharray="3 5" />
            <line x1={f.x} y1={f.y - 18} x2={f.x} y2={330} strokeOpacity="0.3" strokeDasharray="2 6" />
          </g>
        ))}
        <line x1="0" y1="320" x2="680" y2="320" strokeOpacity="0.6" />
      </g>
    </svg>
  );
}

export default function About() {
  const [more, setMore] = useState(false);

  return (
    <section id="empresa" className="relative scroll-mt-28 overflow-hidden bg-white pb-24 pt-28">
      <Sketch className="pointer-events-none absolute bottom-0 right-0 hidden w-[380px] text-slate-300 lg:block xl:w-[500px]" />

      <Reveal className="relative mx-auto max-w-2xl px-4 text-center sm:px-6">
        <p className="font-heading text-xs font-medium uppercase tracking-[0.3em] text-slate-900 sm:text-sm">Quem somos</p>
        <h2 className="mt-2 font-heading text-2xl font-bold uppercase tracking-[0.12em] text-slate-900 sm:text-3xl">
          Caixilhoaqui
        </h2>

        <p className="mt-8 text-sm leading-7 tracking-wide text-slate-500 sm:text-[15px] sm:leading-8">
          A <strong className="font-semibold text-slate-700">Caixilhoaqui</strong> dedica-se à{" "}
          <strong className="font-semibold text-slate-700">montagem, reparação e manutenção de caixilharia em alumínio e PVC</strong>,
          vidros, estores e toldos, para habitação, comércio e condomínios na{" "}
          <strong className="font-semibold text-slate-700">Baixa da Banheira e arredores</strong>.
        </p>

        <div
          id="quem-somos-mais"
          className={`grid transition-[grid-template-rows,opacity] duration-500 ease-out ${more ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="min-h-0 overflow-hidden" inert={more ? undefined : ""}>
            <p className="mt-5 text-sm leading-7 tracking-wide text-slate-500 sm:text-[15px] sm:leading-8">
              Cada trabalho começa com uma <strong className="font-semibold text-slate-700">avaliação técnica no local</strong> e
              um <strong className="font-semibold text-slate-700">orçamento claro e detalhado</strong>. Cumprimos os prazos
              combinados e deixamos a obra limpa.
            </p>
            <div className="mx-auto mt-10 grid max-w-xl grid-cols-3 gap-4 border-y border-slate-200 py-8">
              {stats.map((s) => (
                <div key={s.label}>
                  <p className="font-heading text-2xl font-semibold text-slate-900">{s.value}</p>
                  <p className="mt-1 text-[10px] uppercase leading-4 tracking-[0.14em] text-slate-500 sm:text-[11px]">{s.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setMore((v) => !v)}
          aria-expanded={more}
          aria-controls="quem-somos-mais"
          className="group relative mt-10 inline-block px-7 py-3.5 font-heading text-xs font-semibold uppercase tracking-[0.24em] text-slate-900"
        >
          {/* moldura em "parênteses retos": linha de cima com traço à direita, linha de baixo com traço à esquerda */}
          <span className="absolute inset-x-0 top-0 h-2.5 border-r-2 border-t-2 border-slate-900 transition-all duration-300 group-hover:h-full" />
          <span className="absolute inset-x-0 bottom-0 h-2.5 border-b-2 border-l-2 border-slate-900 transition-all duration-300 group-hover:h-full" />
          {more ? "Ler menos" : "Ler mais"}
        </button>
      </Reveal>
    </section>
  );
}
