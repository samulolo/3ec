"use client";

import { useCallback, useState } from "react";
import { Hammer, Square, Umbrella } from "lucide-react";
import PhotoCard from "@/components/PhotoCard";
import DetailModal from "@/components/DetailModal";
import Reveal from "@/components/Reveal";

const services = [
  {
    title: "Janelas",
    subtitle: "Alumínio e PVC",
    image: "/portfolio/caixilharia-aluminio-preta.jpg",
    description: "Janelas de batente, oscilobatentes e de correr, com vidro duplo e corte térmico para melhor isolamento.",
  },
  {
    title: "Portas",
    subtitle: "Interiores e exteriores",
    image: "/portfolio/porta-exterior-aluminio.jpg",
    description: "Portas de entrada, de varanda e técnicas em alumínio, com painel ou vidro e ferragens de segurança.",
  },
  {
    title: "Estores",
    subtitle: "Montagem e reparação",
    image: "/services/estores-card.png",
    contain: true,
    description: "Estores de rolo e de lâminas, manuais ou motorizados. Reparação de fitas, molas, enroladores e lâminas.",
  },
  {
    title: "Substituição de vidro",
    subtitle: "Vidro simples, duplo e laminado",
    icon: Square,
    image: "/portfolio/fachada-vidro-aluminio.jpg",
    description: "Substituição de vidros partidos ou degradados, espelhos e vidro decorativo, com trabalho rápido e limpo.",
  },
  {
    title: "Manutenção e afinação",
    subtitle: "Caixilharia existente",
    icon: Hammer,
    image: "/services/aluminio.jpg",
    description: "Afinação de caixilharia, substituição de vedantes e ferragens, e correção de infiltrações em janelas e portas.",
  },
  {
    title: "Toldos",
    subtitle: "Montagem",
    icon: Umbrella,
    image: "/services/toldo.png",
    contain: true,
    description: "Montagem de toldos para varandas, esplanadas e montras, com estrutura em alumínio e lona à medida.",
  },
];

export default function Services() {
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <section id="servicos" className="scroll-mt-28 bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Serviços</p>
            <h2 className="section-title mt-4">Soluções completas em caixilharia</h2>
          </div>
          <a href="#orcamento" className="btn-brand-outline w-fit">Pedir orçamento</a>
        </Reveal>

        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
          {services.map((s, i) => (
            <Reveal key={s.title} delay={(i % 3) * 120} className="aspect-[3/4]">
              <PhotoCard title={s.title} image={s.image} contain={s.contain} icon={s.icon} onClick={() => setSelected(s)} />
            </Reveal>
          ))}
        </div>
      </div>

      <DetailModal item={selected} onClose={close} cta="Pedir orçamento" />
    </section>
  );
}
