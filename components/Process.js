import { ClipboardList, HardHat, PhoneCall, Ruler } from "lucide-react";
import Reveal from "@/components/Reveal";

const steps = [
  { icon: PhoneCall, title: "Contacto", text: "Recebemos o seu pedido por telefone, email ou formulário e respondemos em 24h úteis." },
  { icon: Ruler, title: "Visita técnica", text: "Deslocamo-nos ao local para avaliar a situação e tirar medidas rigorosas." },
  { icon: ClipboardList, title: "Orçamento detalhado", text: "Enviamos uma proposta clara, com materiais, prazos e valores discriminados." },
  { icon: HardHat, title: "Execução e garantia", text: "Montagem pela nossa equipa, limpeza no final e garantia do trabalho executado." },
];

export default function Process() {
  return (
    <section className="bg-brand-900 py-24 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="max-w-2xl">
          <p className="eyebrow text-brand-200">Como trabalhamos</p>
          <h2 className="mt-4 font-heading text-3xl font-semibold md:text-4xl">Um processo simples, do pedido à entrega</h2>
        </Reveal>
        <ol className="mt-14 grid gap-px bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 120} className="bg-brand-900 p-8">
              <div className="flex items-center justify-between">
                <Icon size={30} strokeWidth={1.5} className="text-brand-200" />
                <span className="font-heading text-4xl font-semibold text-white/15">{String(i + 1).padStart(2, "0")}</span>
              </div>
              <h3 className="mt-8 font-heading text-lg font-semibold">{title}</h3>
              <p className="mt-3 text-sm leading-6 text-brand-100">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
