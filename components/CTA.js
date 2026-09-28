import { ArrowRight, Phone } from "lucide-react";
import { SITE } from "@/lib/site";
import Reveal from "@/components/Reveal";

export default function CTA() {
  return (
    <section className="bg-brand-800">
      <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-8 px-4 py-14 sm:px-6 lg:flex-row lg:items-center lg:px-8">
        <Reveal>
          <h2 className="font-heading text-2xl font-semibold text-white md:text-3xl">Tem uma obra ou reparação em vista?</h2>
          <p className="mt-2 text-brand-100">Peça já o seu orçamento — respondemos em 24h úteis.</p>
        </Reveal>
        <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          <a href="#orcamento" className="inline-flex items-center justify-center gap-3 bg-white px-8 py-4 font-heading text-[13px] font-semibold uppercase tracking-[0.12em] text-brand-900 hover:bg-brand-50">
            Pedir orçamento <ArrowRight size={16} />
          </a>
          <a href={SITE.phoneHref} className="inline-flex items-center justify-center gap-3 border border-white/40 px-8 py-4 font-heading text-[13px] font-semibold uppercase tracking-[0.12em] text-white hover:bg-white/10">
            <Phone size={16} /> Ligar agora
          </a>
        </div>
      </div>
    </section>
  );
}
