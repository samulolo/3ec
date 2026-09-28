"use client";

import { useCallback, useState } from "react";
import PhotoCard from "@/components/PhotoCard";
import DetailModal from "@/components/DetailModal";
import Reveal from "@/components/Reveal";
import { SERVICES } from "@/lib/services";

/** Grelha de cartões de serviço com modal de detalhe. `featured`: só os destaques (landing). */
export default function ServiceGrid({ featured = false }) {
  const services = featured ? SERVICES.filter((s) => s.featured) : SERVICES;
  const [selected, setSelected] = useState(null);
  const close = useCallback(() => setSelected(null), []);

  return (
    <>
      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {services.map((s, i) => (
          <Reveal key={s.title} delay={(i % 3) * 120} className={services.length % 2 === 1 && i === services.length - 1 ? "col-span-2 aspect-[3/2] lg:col-span-1 lg:aspect-[3/4]" : "aspect-[3/4]"}>
            <PhotoCard title={s.title} subtitle={s.subtitle} image={s.image} contain={s.contain} icon={s.icon} onClick={() => setSelected(s)} />
          </Reveal>
        ))}
      </div>
      <DetailModal item={selected} onClose={close} cta="Pedir orçamento" />
    </>
  );
}
