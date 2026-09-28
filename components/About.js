import Image from "next/image";
import { Award, CheckCircle2, MapPin, ThumbsUp, Users } from "lucide-react";
import Reveal from "@/components/Reveal";

const stats = [
  { icon: Award, value: "5+", label: "Anos de experiência" },
  { icon: Users, value: "10+", label: "Clientes satisfeitos" },
  { icon: ThumbsUp, value: "98%", label: "Taxa de satisfação" },
  { icon: MapPin, value: "Baixa da Banheira", label: "e arredores" },
];

const values = ["Competência técnica", "Rigor nas medições", "Cumprimento de prazos", "Limpeza em obra"];

export default function About() {
  return (
    <section id="empresa" className="scroll-mt-28 bg-white pb-24 pt-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-14 lg:grid-cols-2">
          <Reveal className="relative">
            <div className="relative aspect-[4/3] overflow-hidden">
              <Image src="/services/aluminio.jpg" alt="Técnico da Caixilhoaqui a afinar caixilharia" fill sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
            </div>
            <div className="absolute -bottom-8 right-0 hidden w-60 bg-brand-800 p-6 text-white sm:block lg:-right-8">
              <p className="font-heading text-4xl font-semibold">5+</p>
              <p className="mt-1 text-sm leading-6 text-brand-100">anos de experiência em alumínio, vidro e estores</p>
            </div>
            <div className="absolute -left-4 -top-4 -z-0 hidden h-24 w-24 border-l-4 border-t-4 border-brand-800 lg:block" />
          </Reveal>

          <Reveal delay={150}>
            <p className="eyebrow">Quem somos</p>
            <h2 className="section-title mt-4">Uma empresa de caixilharia focada em fazer bem à primeira.</h2>
            <div className="mt-6 space-y-4 leading-7 text-slate-600">
              <p>
                A <strong className="text-slate-900">Caixilhoaqui</strong> é especializada em soluções de alumínio, PVC, vidro e estores
                para habitação, comércio e condomínios. Respondemos a intervenções urgentes, reparações planeadas e obras de
                substituição completa de caixilharia.
              </p>
              <p>
                Cada trabalho começa com uma avaliação técnica no local e um orçamento detalhado. Executamos com materiais
                adequados e acompanhamento até à entrega.
              </p>
            </div>
            <ul className="mt-8 grid gap-3 sm:grid-cols-2">
              {values.map((v) => (
                <li key={v} className="flex items-center gap-3 font-medium text-slate-800">
                  <CheckCircle2 size={18} className="shrink-0 text-brand-800" /> {v}
                </li>
              ))}
            </ul>
            <a href="#contacto" className="btn-brand mt-10">Fale connosco</a>
          </Reveal>
        </div>

        <div className="mt-24 grid grid-cols-2 border-y border-slate-200 lg:grid-cols-4">
          {stats.map(({ icon: Icon, value, label }, i) => (
            <Reveal key={label} delay={i * 100} className={`flex items-center gap-4 py-8 ${i > 0 ? "lg:border-l lg:border-slate-200 lg:pl-8" : ""} ${i % 2 === 1 ? "border-l border-slate-200 pl-6 lg:pl-8" : ""}`}>
              <Icon size={28} className="shrink-0 text-brand-800" strokeWidth={1.5} />
              <div>
                <p className="font-heading text-xl font-semibold text-slate-900 sm:text-2xl">{value}</p>
                <p className="text-sm text-slate-500">{label}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
