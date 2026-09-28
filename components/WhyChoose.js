import { ClipboardCheck, Ruler, ShieldCheck, Sparkles } from "lucide-react";
import { SITE } from "@/lib/site";
import Reveal from "@/components/Reveal";

const commitments = [
  { icon: Ruler, title: "Avaliação técnica", text: "Medições no local e escolha da solução adequada antes de qualquer execução." },
  { icon: ClipboardCheck, title: "Orçamentos transparentes", text: "Propostas escritas e detalhadas, sem custos escondidos no decorrer da obra." },
  { icon: ShieldCheck, title: "Materiais e garantia", text: "Sistemas e ferragens adequados ao uso, com garantia sobre o trabalho executado." },
  { icon: Sparkles, title: "Obra limpa e prazos cumpridos", text: "Proteção do espaço, limpeza no final e compromisso com prazos realistas." },
];

export default function WhyChoose() {
  return (
    <section id="qualidade" className="scroll-mt-28 border-t border-slate-200 bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal>
            <p className="eyebrow">Política de qualidade</p>
            <h2 className="section-title mt-4">Compromissos que assumimos em cada obra</h2>
            <p className="mt-5 leading-7 text-slate-600">
              A qualidade de uma janela ou porta depende tanto do material como da montagem. Por isso acompanhamos cada
              intervenção de perto, do primeiro contacto à conclusão do serviço.
            </p>
            <div className="mt-8 border-l-4 border-brand-800 bg-white p-6">
              <p className="font-heading text-lg font-semibold text-slate-900">Atendimento de proximidade</p>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Trabalhamos na {SITE.area}. Deslocamo-nos ao local para avaliação sem compromisso.
              </p>
            </div>
          </Reveal>
          <div className="grid gap-px border border-slate-200 bg-slate-200 sm:grid-cols-2">
            {commitments.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="article" key={title} delay={(i % 2) * 120} className="bg-white p-8">
                <div className="flex h-12 w-12 items-center justify-center bg-brand-800 text-white">
                  <Icon size={22} strokeWidth={1.75} />
                </div>
                <h3 className="mt-6 font-heading text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">{text}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
