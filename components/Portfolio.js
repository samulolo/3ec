"use client";

import { useCallback, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import PhotoCard from "@/components/PhotoCard";
import DetailModal from "@/components/DetailModal";

const projects = [
  {
    title: "Caixilharia em alumínio",
    subtitle: "Janelas",
    image: "/portfolio/caixilharia-aluminio-preta.jpg",
    description: "Instalação de janela de correr em alumínio com acabamento escuro e vidro duplo.",
  },
  {
    title: "Fachada envidraçada",
    subtitle: "Vidro e alumínio",
    image: "/portfolio/fachada-vidro-aluminio.jpg",
    description: "Estrutura ampla em alumínio branco com vidro refletivo, a fechar uma varanda de grandes dimensões.",
  },
  {
    title: "Porta com vidro texturado",
    subtitle: "Portas",
    image: "/portfolio/porta-vidro-texturado.jpg",
    description: "Porta dupla em alumínio branco com painéis de vidro decorativo e painel inferior liso.",
  },
  {
    title: "Porta técnica em obra",
    subtitle: "Obra nova",
    image: "/portfolio/porta-aluminio-obra.jpg",
    description: "Montagem de porta em alumínio com vidro fosco e bandeira lateral, em obra de construção nova.",
  },
  {
    title: "Porta exterior",
    subtitle: "Exterior",
    image: "/portfolio/porta-exterior-aluminio.jpg",
    description: "Porta exterior em alumínio cinza com vidro lateral, pronta para acabamento da fachada.",
  },
];

export default function Portfolio() {
  const [selected, setSelected] = useState(null);
  const track = useRef(null);
  const close = useCallback(() => setSelected(null), []);

  const scroll = (dir) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector("li");
    el.scrollBy({ left: dir * ((card?.offsetWidth || 300) + 24), behavior: "smooth" });
  };

  return (
    <section id="projetos" className="scroll-mt-28 bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-12 flex items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="eyebrow">Projetos</p>
            <h2 className="section-title mt-4">Trabalhos realizados</h2>
          </div>
          <div className="hidden gap-2 sm:flex">
            <button type="button" onClick={() => scroll(-1)} aria-label="Anterior" className="flex h-12 w-12 items-center justify-center border border-slate-300 text-slate-700 hover:border-brand-800 hover:bg-brand-800 hover:text-white">
              <ChevronLeft size={20} />
            </button>
            <button type="button" onClick={() => scroll(1)} aria-label="Seguinte" className="flex h-12 w-12 items-center justify-center border border-slate-300 text-slate-700 hover:border-brand-800 hover:bg-brand-800 hover:text-white">
              <ChevronRight size={20} />
            </button>
          </div>
        </Reveal>

        {/* Carrossel horizontal com snap */}
        <ul
          ref={track}
          className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto scroll-smooth px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:scroll-px-0 sm:gap-6 sm:px-0 [&::-webkit-scrollbar]:hidden"
        >
          {projects.map((p, i) => (
            <Reveal as="li" key={p.title} delay={i * 100} className="aspect-[3/4] w-[75vw] shrink-0 snap-start sm:w-[calc((100%-1.5rem)/2)] lg:w-[calc((100%-3rem)/3)]">
              <PhotoCard title={p.title} subtitle={p.subtitle} image={p.image} onClick={() => setSelected(p)} sizes="(min-width: 1024px) 30vw, 75vw" />
            </Reveal>
          ))}
        </ul>
      </div>

      <DetailModal item={selected} onClose={close} cta="Pedir orçamento" />
    </section>
  );
}
