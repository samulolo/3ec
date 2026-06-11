import { Award, Users, ThumbsUp, MapPin } from "lucide-react";

const stats = [
  { icon: Award, value: "10+", label: "Anos de experiência" },
  { icon: Users, value: "500+", label: "Clientes satisfeitos" },
  { icon: ThumbsUp, value: "98%", label: "Taxa de satisfação" },
  { icon: MapPin, value: "Lisboa", label: "e arredores" },
];

export default function About() {
  return (
    <section id="sobre" className="py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          {/* Left – text */}
          <div>
            <span className="mb-4 inline-block font-heading text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Sobre a 2EC
            </span>
            <h2 className="section-title mb-6">
              Experiência e rigor ao seu serviço
            </h2>
            <div className="space-y-4 text-slate-500 leading-relaxed">
              <p>
                A <strong className="text-slate-700">2EC</strong> é uma empresa especializada em alumínio,
                vidro e estores, preparada para responder a intervenções urgentes, reparações planeadas
                e trabalhos de manutenção em habitação, comércio e condomínios.
              </p>
              <p>
                Acompanhamos cada pedido com uma avaliação objetiva, orçamento claro e execução cuidada,
                desde a substituição de um vidro partido até à afinação de caixilharia ou instalação de estores.
              </p>
              <p>
                Trabalhamos com particulares, empresas e condomínios, sempre com atenção ao detalhe,
                limpeza em obra e compromisso com prazos realistas.
              </p>
            </div>

            <a href="#contacto" className="btn-primary mt-8 w-fit">
              Fale connosco
            </a>
          </div>

          {/* Right – stats grid */}
          <div className="grid grid-cols-2 gap-4">
            {stats.map(({ icon: Icon, value, label }) => (
              <div
                key={label}
                className="rounded-md border border-slate-200 bg-white p-6 text-center"
              >
                <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-md bg-slate-100">
                  <Icon size={20} className="text-slate-700" />
                </div>
                <p className="font-heading text-3xl font-semibold text-slate-900">{value}</p>
                <p className="text-sm text-slate-500 mt-1 font-medium">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
