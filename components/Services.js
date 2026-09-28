import Image from "next/image";
import { ArrowRight, Hammer, Square, Umbrella } from "lucide-react";
import Reveal from "@/components/Reveal";

const services = [
  {
    title: "Janelas",
    subtitle: "Alumínio e PVC",
    image: "/services/janela-card.png",
    description: "Janelas de batente, oscilobatentes e de correr, com vidro duplo e corte térmico para melhor isolamento.",
  },
  {
    title: "Portas",
    subtitle: "Interiores e exteriores",
    image: "/services/porta-card.jpg",
    description: "Portas de entrada, de varanda e técnicas em alumínio, com painel ou vidro e ferragens de segurança.",
  },
  {
    title: "Estores",
    subtitle: "Montagem e reparação",
    image: "/services/estores-card.png",
    description: "Estores de rolo e de lâminas, manuais ou motorizados. Reparação de fitas, molas, enroladores e lâminas.",
  },
  {
    title: "Substituição de vidro",
    subtitle: "Vidro simples, duplo e laminado",
    icon: Square,
    description: "Substituição de vidros partidos ou degradados, espelhos e vidro decorativo, com trabalho rápido e limpo.",
  },
  {
    title: "Manutenção e afinação",
    subtitle: "Caixilharia existente",
    icon: Hammer,
    description: "Afinação de caixilharia, substituição de vedantes e ferragens, e correção de infiltrações em janelas e portas.",
  },
  {
    title: "Toldos",
    subtitle: "Montagem",
    icon: Umbrella,
    description: "Montagem de toldos para varandas, esplanadas e montras, com estrutura em alumínio e lona à medida.",
  },
];

export default function Services() {
  return (
    <section id="servicos" className="scroll-mt-28 bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-14 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Serviços</p>
            <h2 className="section-title mt-4">Soluções completas em caixilharia</h2>
            <p className="mt-4 leading-7 text-slate-600">
              Da medição à montagem, tratamos de todo o processo — para obras novas, remodelações e reparações.
            </p>
          </div>
          <a href="#orcamento" className="btn-brand-outline w-fit">Pedir orçamento</a>
        </Reveal>

        <div className="grid gap-px border border-slate-200 bg-slate-200 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s, i) => {
            const Icon = s.icon;
            return (
              <Reveal as="article" key={s.title} delay={(i % 3) * 120} className="group flex flex-col bg-white">
                <div className="relative flex aspect-[16/10] items-center justify-center overflow-hidden bg-white">
                  {s.image ? (
                    <Image
                      src={s.image}
                      alt={s.title}
                      fill
                      unoptimized
                      sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                      className="object-contain p-8 transition-transform duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center bg-brand-50">
                      <Icon size={72} strokeWidth={1} className="text-brand-800 transition-transform duration-500 group-hover:scale-110" />
                    </div>
                  )}
                  <span className="absolute left-0 top-0 bg-brand-800 px-3 py-1.5 font-heading text-xs font-semibold text-white">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex flex-1 flex-col border-t border-slate-100 p-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-600">{s.subtitle}</p>
                  <h3 className="mt-2 font-heading text-xl font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-3 flex-1 text-sm leading-6 text-slate-600">{s.description}</p>
                  <a href="#orcamento" className="mt-6 inline-flex items-center gap-2 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-brand-800 group-hover:gap-3">
                    Pedir orçamento <ArrowRight size={14} className="transition-all" />
                  </a>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
