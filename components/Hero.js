import { ArrowRight, CalendarCheck, Clock, Phone, ShieldCheck } from "lucide-react";

const badges = [
  { icon: ShieldCheck, text: "Intervenções com garantia" },
  { icon: CalendarCheck, text: "Visita técnica agendada" },
  { icon: Clock, text: "Resposta em 24h úteis" },
];

export default function Hero() {
  return (
    <section className="relative min-h-[88vh] overflow-hidden bg-slate-950">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(15,23,42,0.88) 0%, rgba(15,23,42,0.72) 46%, rgba(15,23,42,0.36) 100%), url('https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=82')",
        }}
      />

      <div className="relative mx-auto flex min-h-[88vh] max-w-7xl items-center px-4 pb-14 pt-28 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <p className="mb-5 font-heading text-sm font-medium uppercase tracking-[0.18em] text-slate-200">
            2EC Alumínio, Vidro e Estores
          </p>

          <h1 className="mb-6 font-heading text-4xl font-semibold leading-tight text-white sm:text-5xl md:text-6xl">
            Soluções em alumínio, PVC, vidro e estores.
          </h1>

          <p className="mb-8 max-w-2xl text-base leading-8 text-slate-200 md:text-lg">
            Montagem, manutenção e reparação com acompanhamento técnico, orçamento claro
            e execução cuidada para habitação, comércio e condomínios.
          </p>

          <div className="mb-10 flex flex-col gap-3 sm:flex-row">
            <a href="#contacto" className="inline-flex items-center justify-center gap-2 rounded-md bg-white px-7 py-3.5 text-sm font-medium text-slate-900 transition-colors hover:bg-slate-100">
              Pedir orçamento
              <ArrowRight size={17} />
            </a>
            <a
              href="tel:+351926422959"
              className="inline-flex items-center justify-center gap-2 rounded-md border border-white/40 px-7 py-3.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <Phone size={17} />
              +351 926 422 959
            </a>
          </div>

          <div className="grid max-w-3xl gap-px border-y border-white/20 sm:grid-cols-3">
            {badges.map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-3 py-4 text-sm text-slate-100 sm:px-4 first:sm:pl-0">
                <Icon size={17} className="flex-shrink-0 text-slate-200" />
                <span>{text}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* <div className="absolute inset-x-0 bottom-0 hidden border-t border-white/15 bg-slate-950/35 backdrop-blur-sm lg:block">
        <div className="mx-auto grid max-w-7xl grid-cols-3 divide-x divide-white/15 px-4 sm:px-6 lg:px-8">
          {["Vidros", "Caixilharia", "Estores"].map((item) => (
            <div key={item} className="py-5">
              <p className="font-heading text-sm font-medium text-white">{item}</p>
              <p className="mt-1 text-sm text-slate-300">Avaliação e orçamento por marcação</p>
            </div>
          ))}
        </div>
      </div> */}
    </section>
  );
}
