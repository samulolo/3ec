import { ArrowRight, CalendarCheck, Clock, Phone, ShieldCheck } from "lucide-react";

const badges = [
  { icon: ShieldCheck, text: "Intervenções com garantia" },
  { icon: CalendarCheck, text: "Visita técnica agendada" },
  { icon: Clock, text: "Resposta em 24h úteis" },
];

export default function Hero() {
  return (
    <section className="relative min-h-[92vh] bg-slate-950 overflow-hidden">
      <div
        className="absolute inset-0 bg-cover bg-center opacity-45"
        style={{
          backgroundImage:
            "linear-gradient(90deg, rgba(15,23,42,0.96) 0%, rgba(15,23,42,0.78) 48%, rgba(15,23,42,0.28) 100%), url('https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1800&q=80')",
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-slate-50 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-28 pb-16 md:pt-36 md:pb-20">
        <div className="grid lg:grid-cols-[1.02fr_0.72fr] gap-10 lg:gap-14 items-end">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-cyan-100 text-sm font-semibold px-4 py-2 rounded-lg mb-6">
              <span className="h-2 w-2 rounded-full bg-amber-300" />
              2EC Alumínio, Vidro e Estores
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black text-white leading-tight mb-6">
              Reparações e montagens em alumínio feitas com rigor.
            </h1>

            <p className="text-lg md:text-xl text-slate-200 leading-relaxed mb-8 max-w-2xl">
              Manutenção de caixilharias e estruturas em alumínio, substituição de vidro,
              montagem e reparação de estores para casas, lojas, condomínios e empresas.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 mb-10">
              <a href="#contacto" className="btn-primary text-base px-8 py-4 bg-amber-400 text-slate-950 hover:bg-amber-300">
                Pedir orçamento
                <ArrowRight size={18} />
              </a>
              <a
                href="tel:+351000000000"
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-white/30 bg-white/10 px-8 py-4 text-base font-semibold text-white transition-colors hover:bg-white/15"
              >
                <Phone size={18} />
                Ligar agora
              </a>
            </div>

            <div className="grid sm:grid-cols-3 gap-3 max-w-3xl">
              {badges.map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2 rounded-lg border border-white/15 bg-white/10 px-3 py-3 text-sm text-slate-100 backdrop-blur-sm">
                  <Icon size={17} className="text-amber-300 flex-shrink-0" />
                  <span>{text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="hidden lg:block">
            <div className="rounded-lg border border-white/15 bg-white/10 p-5 text-white backdrop-blur-md shadow-2xl">
              <p className="text-sm font-semibold uppercase tracking-wider text-amber-200">Serviços rápidos</p>
              <div className="mt-5 space-y-4">
                {["Vidros partidos", "Estores encravados", "Caixilharia desalinhada"].map((item) => (
                  <div key={item} className="flex items-center justify-between border-b border-white/10 pb-4 last:border-0 last:pb-0">
                    <span className="font-semibold">{item}</span>
                    <span className="text-sm text-slate-300">Orçamento</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
