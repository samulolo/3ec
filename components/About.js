import { ArrowRight } from "lucide-react";

const values = [
  { title: "Avaliação no local", text: "Medimos e analisamos antes de propor qualquer solução." },
  { title: "Orçamento claro", text: "Proposta escrita e detalhada, sem surpresas na obra." },
  { title: "Prazos cumpridos", text: "Datas realistas, combinadas consigo e respeitadas." },
  { title: "Obra limpa", text: "Protegemos o espaço e deixamos tudo arrumado no fim." },
];

const stats = [
  { value: "5+", label: "anos de experiência" },
  { value: "10+", label: "clientes satisfeitos" },
  { value: "98%", label: "taxa de satisfação" },
];

export default function About() {
  return (
    <section id="empresa" className="scroll-mt-28 bg-white pb-24 pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <p className="eyebrow">Quem somos</p>
            <h2 className="mt-5 font-heading text-4xl font-semibold leading-[1.1] text-slate-900 md:text-5xl">
              Fazemos bem à primeira.
            </h2>
          </div>

          <div className="lg:col-span-7 lg:pt-10">
            <p className="text-lg leading-8 text-slate-600">
              A <strong className="font-semibold text-slate-900">Caixilhoaqui</strong> monta, repara e faz manutenção de
              janelas, portas, vidros, estores e toldos para casas, comércio e condomínios na Baixa da Banheira e arredores.
            </p>
            <div className="mt-8 grid grid-cols-3 gap-4 sm:flex sm:flex-wrap sm:items-center sm:gap-x-10 sm:gap-y-4">
              {stats.map((s) => (
                <p key={s.label} className="flex flex-col sm:flex-row sm:items-baseline sm:gap-2">
                  <span className="font-heading text-2xl font-semibold text-slate-900">{s.value}</span>
                  <span className="text-xs leading-5 text-slate-500 sm:text-sm">{s.label}</span>
                </p>
              ))}
            </div>
            <a href="#contacto" className="mt-8 inline-flex items-center gap-2 font-heading text-sm font-semibold uppercase tracking-[0.14em] text-brand-800 hover:gap-3">
              Fale connosco <ArrowRight size={16} className="transition-all" />
            </a>
          </div>
        </div>

        <ol className="mt-16 grid grid-cols-2 border-t border-slate-200 lg:grid-cols-4">
          {values.map((v, i) => (
            <li key={v.title} className={`border-b border-slate-200 py-6 pr-4 sm:py-8 sm:pr-8 lg:border-b-0 ${i > 0 ? "lg:border-l lg:pl-8" : ""} ${i % 2 === 1 ? "border-l pl-4 sm:pl-8" : ""}`}>
              <span className="font-heading text-sm font-semibold text-slate-300">{String(i + 1).padStart(2, "0")}</span>
              <h3 className="mt-3 font-heading text-base font-semibold text-slate-900 sm:text-lg">{v.title}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">{v.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
