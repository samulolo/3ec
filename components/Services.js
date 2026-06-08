import Image from "next/image";
import { CheckCircle2, SlidersHorizontal, Square, Wrench } from "lucide-react";

const services = [
  {
    icon: Wrench,
    title: "Manutenção de estruturas",
    subtitle: "Alumínio",
    image: "/services/aluminio.jpg",
    description:
      "Inspeção, afinação e manutenção preventiva ou corretiva de estruturas em alumínio para melhorar isolamento, durabilidade e funcionamento.",
    features: ["Janelas e portas", "Fachadas e caixilharia", "Vedantes e ferragens", "Afinações e isolamento"],
    color: "from-cyan-700 to-slate-950",
    border: "border-cyan-100",
  },
  {
    icon: Square,
    title: "Substituição de vidro",
    subtitle: "Vidro",
    image: "/services/vidro.jpg",
    description:
      "Substituição de vidros partidos ou degradados com vidros simples, duplos ou laminados. Trabalho rápido, limpo e com garantia.",
    features: ["Vidro simples e duplo", "Vidro laminado e temperado", "Espelhos", "Vidro decorativo"],
    color: "from-slate-600 to-slate-950",
    border: "border-slate-200",
  },
  {
    icon: SlidersHorizontal,
    title: "Estores",
    subtitle: "Montagem e reparação",
    image: "/services/estores.jpg",
    description:
      "Montagem de estores novos e reparação de estores existentes, incluindo enroladores, fitas, molas e lâminas danificadas.",
    features: ["Estores de rolo", "Venezianas", "Estores de lâminas", "Fitas, molas e enroladores"],
    color: "from-amber-500 to-slate-900",
    border: "border-amber-100",
  },
];

export default function Services() {
  return (
    <section id="servicos" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <span className="inline-block bg-amber-100 text-amber-800 text-sm font-semibold px-4 py-1.5 rounded-lg mb-4">
            Os nossos serviços
          </span>
          <h2 className="section-title">
            Alumínio, vidro e estores<br className="hidden sm:block" /> com execução cuidada
          </h2>
          <p className="section-subtitle">
            Foco nos serviços essenciais da 2EC, com resposta clara, orçamento objetivo
            e acabamento profissional em cada intervenção.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <article
                key={service.title}
                className={`group overflow-hidden rounded-lg border bg-white shadow-sm transition-transform duration-300 hover:scale-[1.01] hover:shadow-md ${service.border}`}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-200">
                  <Image
                    src={service.image}
                    alt={service.title}
                    fill
                    sizes="(min-width: 768px) 33vw, 100vw"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
                  <div className={`absolute left-4 bottom-4 w-12 h-12 rounded-lg bg-gradient-to-br ${service.color} flex items-center justify-center shadow-md`}>
                    <Icon size={22} className="text-white" />
                  </div>
                </div>

                <div className="p-6">
                  <div className="mb-5">
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">
                      {service.subtitle}
                    </p>
                    <h3 className="text-xl font-bold text-slate-900">{service.title}</h3>
                  </div>

                  <p className="text-slate-500 leading-relaxed mb-5">{service.description}</p>

                  <ul className="space-y-2">
                    {service.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-2 text-sm text-slate-600">
                        <CheckCircle2 size={15} className="text-emerald-600 flex-shrink-0" />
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
