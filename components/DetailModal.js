"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { ArrowRight, X } from "lucide-react";

/** Modal com imagem, título e descrição. `item` = { title, subtitle, description, image, contain, icon } ou null. */
export default function DetailModal({ item, onClose, cta }) {
  const closeRef = useRef(null);

  useEffect(() => {
    if (!item) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [item, onClose]);

  if (!item) return null;
  const Icon = item.icon;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-brand-950/70 p-0 backdrop-blur-sm sm:items-center sm:p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={item.title}
        onMouseDown={(e) => e.stopPropagation()}
        className="relative grid max-h-[92vh] w-full max-w-4xl overflow-y-auto bg-white shadow-2xl md:grid-cols-2 motion-safe:animate-fade-in"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Fechar"
          className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center bg-white/90 text-slate-800 hover:bg-white"
        >
          <X size={20} />
        </button>

        <div className={`relative aspect-[4/3] md:aspect-auto md:min-h-[420px] ${item.contain ? "bg-white" : "bg-slate-100"}`}>
          {item.image ? (
            <Image src={item.image} alt={item.title} fill sizes="(min-width: 768px) 448px, 100vw" className={item.contain ? "object-contain p-10" : "object-cover"} />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center bg-brand-800">
              {Icon && <Icon strokeWidth={0.75} className="h-32 w-32 text-white/40" />}
            </span>
          )}
        </div>

        <div className="flex flex-col p-6 sm:p-10">
          {item.subtitle && <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">{item.subtitle}</p>}
          <h3 className="mt-2 font-heading text-2xl font-bold uppercase tracking-[0.1em] text-slate-900 sm:text-3xl">{item.title}</h3>
          <span className="mt-5 block h-[3px] w-12 bg-brand-800" />
          <p className="mt-5 leading-7 text-slate-600">{item.description}</p>
          {cta && (
            <a
              href="#orcamento"
              onClick={onClose}
              className="mt-8 inline-flex w-fit items-center gap-3 bg-brand-800 px-6 py-3.5 font-heading text-xs font-semibold uppercase tracking-[0.14em] text-white hover:bg-brand-900"
            >
              {cta} <ArrowRight size={15} />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
