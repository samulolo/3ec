import Image from "next/image";
import { CheckCircle2, SlidersHorizontal, Square, Wrench } from "lucide-react";

const services = [
  {
    icon: Wrench,
    title: "Montagem e manutenção de estruturas",
    subtitle: "Alumínio e PVC",
    image: "/services/janela-card.png",
    description:
      "Montagem, inspeção, afinação e manutenção preventiva ou corretiva de estruturas em alumínio e PVC para melhorar isolamento, durabilidade e funcionamento.",
    features: ["Janelas e portas", "Fachadas e caixilharia", "Estruturas em PVC", "Afinações e isolamento"],
  },
  {
    icon: Square,
    title: "Substituição de vidro",
    subtitle: "Vidro",
    image: "/services/porta-card.jpg",
    description:
      "Substituição de vidros partidos ou degradados com vidros simples, duplos ou laminados. Trabalho rápido, limpo e com garantia.",
    features: ["Vidro simples e duplo", "Vidro laminado e temperado", "Espelhos", "Vidro decorativo"],
  },
  {
    icon: SlidersHorizontal,
    title: "Estores",
    subtitle: "Montagem e reparação",
    image: "/services/estores-card.png",
    description:
      "Montagem de estores novos e reparação de estores existentes, incluindo enroladores, fitas, molas e lâminas danificadas.",
    features: ["Estores de rolo", "Venezianas", "Estores de lâminas", "Fitas, molas e enroladores"],
  },
];

export default function Services() {
  return (
    <section id="servicos" className="bg-white py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="mb-4 inline-block font-heading text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
            Os nossos serviços
          </span>
          <h2 className="section-title">
            Alumínio, PVC, vidro e estores<br className="hidden sm:block" /> com execução cuidada
          </h2>
          <p className="section-subtitle">
            Foco nos serviços essenciais da Caixilhoaqui, com resposta clara, orçamento objetivo
            e acabamento profissional em cada intervenção.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                className="group overflow-hidden rounded-md border border-slate-200 bg-white transition-colors duration-300 hover:border-slate-300"
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    unoptimized
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 via-transparent to-transparent opacity-70" />
                  <div className="absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-md bg-white/95">
                    <Icon size={20} className="text-slate-800" />
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-5">
                    <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-400">
                      {service.subtitle}
                    </p>
                    <h3 className="mt-1 font-heading text-xl font-semibold text-slate-900">{service.title}</h3>
                  </div>

                  <p className="text-slate-500 leading-relaxed mb-5">{service.description}</p>

                  <ul className="space-y-2">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle2 size={15} className="flex-shrink-0 text-slate-400" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
