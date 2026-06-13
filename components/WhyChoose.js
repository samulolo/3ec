import { ClipboardCheck, Ruler, ShieldCheck, Sparkles } from "lucide-react";

const reasons = [
  {
    icon: Ruler,
    title: "Avaliação técnica cuidada",
    description:
      "Cada pedido é analisado no local ou por contacto direto para perceber medidas, materiais e a melhor solução antes da execução.",
  },
  {
    icon: ClipboardCheck,
    title: "Orçamentos claros",
    description:
      "Apresentamos uma proposta objetiva, com o serviço descrito e sem surpresas no decorrer do trabalho.",
  },
  {
    icon: Sparkles,
    title: "Acabamento limpo",
    description:
      "Trabalhamos com atenção ao detalhe, proteção do espaço e limpeza no final da intervenção.",
  },
  {
    icon: ShieldCheck,
    title: "Soluções duráveis",
    description:
      "Usamos materiais adequados para alumínio, PVC, vidro e estores, privilegiando segurança, isolamento e funcionamento correto.",
  },
];

export default function WhyChoose() {
  return (
    <section className="border-y border-slate-200 bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-[0.78fr_1fr] lg:items-start">
          <div>
            <span className="mb-4 inline-block font-heading text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Porque escolher a Caixilhoaqui
            </span>
            <h2 className="section-title">Rigor técnico, comunicação simples e execução profissional.</h2>
            <p className="mt-4 max-w-xl text-base leading-7 text-slate-500">
              A Caixilhoaqui acompanha cada intervenção com proximidade, desde o primeiro contacto
              até à conclusão do serviço.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {reasons.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-md border border-slate-200 bg-white p-6">
                <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-md bg-slate-100">
                  <Icon size={19} className="text-slate-800" />
                </div>
                <h3 className="font-heading text-lg font-semibold text-slate-900">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-slate-500">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
