import Image from "next/image";
import Reveal from "@/components/Reveal";

const projects = [
  { title: "Caixilharia em alumínio preto", category: "Janelas", image: "/portfolio/caixilharia-aluminio-preta.jpg" },
  { title: "Fachada envidraçada", category: "Vidro e alumínio", image: "/portfolio/fachada-vidro-aluminio.jpg" },
  { title: "Porta com vidro texturado", category: "Portas", image: "/portfolio/porta-aluminio-vidro.jpg" },
  { title: "Porta técnica em obra", category: "Obra nova", image: "/portfolio/porta-aluminio-obra.jpg" },
  { title: "Porta exterior em alumínio", category: "Exterior", image: "/portfolio/porta-exterior-aluminio.jpg" },
];

export default function Portfolio() {
  return (
    <section id="projetos" className="scroll-mt-28 bg-white py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-14 max-w-2xl">
          <p className="eyebrow">Projetos</p>
          <h2 className="section-title mt-4">Trabalhos realizados</h2>
          <p className="mt-4 leading-7 text-slate-600">Alguns exemplos reais de intervenções em janelas, portas, fachadas e vidro.</p>
        </Reveal>

        <div className="grid auto-rows-[260px] gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[240px]">
          {projects.map((p, i) => (
            <Reveal
              as="figure"
              key={p.title}
              delay={i * 100}
              className={`group relative overflow-hidden bg-slate-200 ${i === 0 ? "sm:col-span-2 sm:row-span-2" : ""}`}
            >
              <Image src={p.image} alt={p.title} fill sizes={i === 0 ? "(min-width: 640px) 50vw, 100vw" : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"} className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-brand-950/85 via-brand-950/10 to-transparent" />
              <figcaption className="absolute inset-x-0 bottom-0 p-6 text-white">
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-brand-200">{p.category}</p>
                <p className="mt-1 font-heading text-lg font-semibold">{p.title}</p>
                <span className="mt-3 block h-[3px] w-8 bg-white transition-all duration-300 group-hover:w-16" />
              </figcaption>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
