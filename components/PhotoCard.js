"use client";

import Image from "next/image";

/**
 * Cartão com foto a toda a altura e título grande em baixo.
 * - `image`: foto (object-cover) · `contain`: true para imagens de produto em fundo claro
 * - `icon`: ícone quando não há imagem
 */
export default function PhotoCard({ title, image, contain = false, icon: Icon, onClick, className = "", sizes }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-haspopup="dialog"
      className={`group relative block h-full w-full overflow-hidden bg-slate-200 text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-brand-800/40 ${className}`}
    >
      {image ? (
        <Image
          src={image}
          alt=""
          fill
          sizes={sizes || "(min-width: 1024px) 33vw, 50vw"}
          className={`transition-transform duration-700 group-hover:scale-105 ${contain ? "bg-white object-contain p-10 sm:p-14" : "object-cover"}`}
        />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center bg-brand-800">
          {Icon && <Icon strokeWidth={0.75} className="h-24 w-24 text-white/30 transition-transform duration-700 group-hover:scale-110 sm:h-32 sm:w-32" />}
        </span>
      )}

      {/* escurecer o fundo para o título ler bem */}
      <span className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/20 to-transparent transition-opacity duration-500 group-hover:opacity-90" />

      {/* quadrado de destaque */}
      <span className="absolute right-4 top-4 h-7 w-7 bg-brand-800 transition-transform duration-500 group-hover:rotate-90 sm:right-6 sm:top-6 sm:h-9 sm:w-9">
        <span className="absolute left-1/2 top-1/2 h-px w-3 -translate-x-1/2 -translate-y-1/2 bg-white sm:w-4" />
        <span className="absolute left-1/2 top-1/2 h-3 w-px -translate-x-1/2 -translate-y-1/2 bg-white sm:h-4" />
      </span>

      <span className="absolute inset-x-0 bottom-0 p-4 sm:p-7">
        <span className="block font-heading text-base font-bold uppercase leading-tight tracking-[0.14em] text-white sm:text-2xl lg:text-[1.7rem]">
          {title}
        </span>
      </span>
    </button>
  );
}
