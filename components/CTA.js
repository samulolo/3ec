import { ArrowRight, Phone } from "lucide-react";

export default function CTA() {
  return (
    <section className="py-20 bg-slate-950 relative overflow-hidden">
      <div className="absolute inset-0 opacity-20 bg-[linear-gradient(90deg,#f59e0b_1px,transparent_1px),linear-gradient(0deg,#f59e0b_1px,transparent_1px)] bg-[size:44px_44px]" />
      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 className="text-3xl md:text-4xl font-black text-white mb-4">
          Precisa de um orçamento?
        </h2>
        <p className="text-slate-300 text-lg mb-8 max-w-xl mx-auto">
          Entre em contacto connosco hoje mesmo. Respondemos em menos de 24 horas
          e deslocamo-nos para avaliação sem compromisso.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a href="#contacto" className="inline-flex items-center justify-center gap-2 rounded-lg bg-amber-400 px-8 py-4 text-base font-semibold text-slate-950 transition-colors hover:bg-amber-300">
            Enviar mensagem
            <ArrowRight size={18} />
          </a>
          <a
            href="tel:+351000000000"
            className="inline-flex items-center justify-center gap-2 bg-white text-slate-950 font-semibold px-8 py-4 rounded-lg hover:bg-slate-100 transition-colors text-base"
          >
            <Phone size={18} />
            Ligar agora
          </a>
        </div>
      </div>
    </section>
  );
}
