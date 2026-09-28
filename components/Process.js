import { ClipboardList, HardHat, PhoneCall, Ruler } from "lucide-react";
import Reveal from "@/components/Reveal";
import CitySkyline from "@/components/CitySkyline";

const steps = [
  { icon: PhoneCall, title: "Contacto" },
  { icon: Ruler, title: "Visita técnica" },
  { icon: ClipboardList, title: "Orçamento detalhado" },
  { icon: HardHat, title: "Execução e garantia" },
];

export default function Process() {
  return (
    <section className="relative overflow-hidden bg-brand-900 pb-48 pt-24 text-white md:pb-56">
      <CitySkyline className="pointer-events-none absolute inset-x-0 bottom-0 h-[260px] w-full text-white/[0.14] md:h-[360px]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-brand-200">Como trabalhamos</p>
          <h2 className="mt-4 font-heading text-2xl font-semibold md:text-3xl">Um processo simples, do pedido à entrega</h2>
        </Reveal>
        <ol className="mt-12 grid grid-cols-2 border-t border-white/10 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title }, i) => (
            <Reveal
              as="li"
              key={title}
              delay={i * 120}
              className={`flex flex-col items-start gap-3 border-b sm:flex-row sm:items-center sm:gap-4 border-white/10 py-6 pr-4 lg:border-b-0 lg:py-8 ${i % 2 === 1 ? "border-l pl-4 sm:pl-6" : ""} ${i > 0 ? "lg:border-l lg:pl-6" : ""}`}
            >
              <span className="flex items-center gap-3">
                <span className="font-heading text-sm font-semibold text-white/30">{String(i + 1).padStart(2, "0")}</span>
                <Icon size={22} strokeWidth={1.5} className="shrink-0 text-brand-200" />
              </span>
              <h3 className="font-heading text-sm font-semibold sm:text-base">{title}</h3>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
