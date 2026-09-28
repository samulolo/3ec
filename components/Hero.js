import { ArrowRight, Phone } from "lucide-react";
import { SITE } from "@/lib/site";
import Reveal from "@/components/Reveal";

const highlights = [
  { value: "24h", label: "Resposta a pedidos de orçamento" },
  { value: "Visita", label: "Avaliação e medição no local, sem compromisso" },
  { value: "Garantia", label: "Em todos os trabalhos executados" },
  { value: "Local", label: SITE.area },
];

export default function Hero() {
  return (
    <section id="inicio" className="relative">
      <div className="relative overflow-hidden bg-brand-950">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "linear-gradient(90deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.72) 46%, rgba(15,23,42,0.36) 100%), url('https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=82')",
          }}
        />
        <div className="relative mx-auto max-w-7xl px-4 pb-28 pt-36 sm:px-6 md:pb-32 md:pt-52 lg:px-8">
          <Reveal className="max-w-3xl">
            <div className="mb-6 flex items-center gap-3">
              <span className="h-[3px] w-10 bg-white" />
              <p className="font-heading text-xs font-semibold uppercase tracking-[0.24em] text-brand-100">
                {SITE.tagline}
              </p>
            </div>
            <h1 className="font-heading text-4xl font-semibold leading-[1.1] text-white sm:text-5xl lg:text-6xl">
              Caixilharia, vidro e estores com rigor profissional.
            </h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-brand-100 md:text-lg">
              Fornecemos, montamos e fazemos manutenção de soluções em alumínio e PVC para habitação,
              comércio e condomínios — com acompanhamento técnico do primeiro contacto à conclusão da obra.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <a
                href="#orcamento"
                className="inline-flex items-center justify-center gap-3 bg-white px-8 py-4 font-heading text-[13px] font-semibold uppercase tracking-[0.12em] text-brand-900 transition-colors hover:bg-brand-50"
              >
                Pedir orçamento <ArrowRight size={17} />
              </a>
              <a
                href={SITE.phoneHref}
                className="inline-flex items-center justify-center gap-3 border border-white/40 px-8 py-4 font-heading text-[13px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-white/10"
              >
                <Phone size={16} /> {SITE.phone}
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Faixa de destaques sobreposta */}
      <div className="relative z-10 mx-auto -mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 border border-slate-200 bg-white shadow-xl shadow-brand-950/10 lg:grid-cols-4">
          {highlights.map((h, i) => (
            <Reveal
              key={h.label}
              delay={150 + i * 100}
              className={`p-5 md:px-6 md:py-5 ${i % 2 === 1 ? "border-l border-slate-200" : ""} ${i >= 2 ? "border-t border-slate-200 lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""}`}
            >
              <p className="font-heading text-lg font-semibold text-brand-800 md:text-xl">{h.value}</p>
              <p className="mt-1 text-xs leading-5 text-slate-500 md:text-[13px]">{h.label}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
