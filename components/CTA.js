'use client'

import { ArrowRight, Phone } from "lucide-react";


export default function CTA() {
  return (
    <section className="bg-slate-900 py-20">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="mb-4 font-heading text-3xl font-semibold text-white md:text-4xl">
          Precisa de um orçamento?
        </h2>
        <p className="mx-auto mb-8 max-w-xl text-base leading-7 text-slate-300">
          Entre em contacto connosco hoje mesmo. Respondemos em menos de 24 horas
          e deslocamo-nos para avaliação sem compromisso.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="#contacto" className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-8 py-4 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-100">
            Enviar mensagem
            <ArrowRight size={18} />
          </a>
          <a
            href="tel:+351926422959"
            className="inline-flex items-center justify-center gap-2 rounded-md border border-white/30 px-8 py-4 text-sm font-medium text-white transition-colors hover:bg-white/10"
          >
            <Phone size={18} />
            Ligar agora
          </a>

        </div>
        
      </div>
    </section>

  );
}
