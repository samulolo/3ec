import Image from "next/image";

const projects = [
  {
    title: "Caixilharia em alumínio",
    category: "Janelas",
    image: "/portfolio/caixilharia-aluminio-preta.jpg",
    description: "Instalação de janela em alumínio com acabamento escuro.",
  },
  {
    title: "Porta com vidro texturado",
    category: "Portas",
    image: "/portfolio/porta-aluminio-vidro.jpg",
    description: "Porta em alumínio branco com painéis de vidro decorativo.",
  },
  {
    title: "Porta técnica em obra",
    category: "Alumínio",
    image: "/portfolio/porta-aluminio-obra.jpg",
    description: "Montagem de porta em zona de obra com vidro e painel inferior.",
  },
  {
    title: "Porta exterior em alumínio",
    category: "Exterior",
    image: "/portfolio/porta-exterior-aluminio.jpg",
    description: "Solução exterior em alumínio com vidro lateral.",
  },
  {
    title: "Fachada envidraçada",
    category: "Vidro",
    image: "/portfolio/fachada-vidro-aluminio.jpg",
    description: "Estrutura ampla em alumínio branco com vidro refletivo.",
  },
];

export default function Portfolio() {
  return (
    <section id="portfolio" className="border-y border-slate-200 bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-14 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <span className="font-heading text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
              Portfólio
            </span>
            <h2 className="section-title mt-4">Trabalhos realizados pela Caixilhoaqui</h2>
            <p className="mt-3 max-w-2xl text-base leading-7 text-slate-500">
              Alguns exemplos reais de intervenções em alumínio, portas, caixilharia e vidro.
            </p>
          </div>
          <a href="#contacto" className="btn-secondary w-fit">
            Pedir orçamento
          </a>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-6">
          {projects.map((project, index) => (
            <article
              key={project.title}
              className={`group overflow-hidden rounded-md border border-slate-200 bg-white ${
                index === 4 ? "md:col-span-2 lg:col-span-2" : "lg:col-span-2"
              }`}
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-slate-200">
                <Image
                  src={project.image}
                  alt={project.title}
                  fill
                  sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-slate-950/5 to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                  <p className="text-xs font-medium uppercase tracking-[0.16em] text-slate-200">{project.category}</p>
                  <h3 className="mt-1 font-heading text-lg font-medium">{project.title}</h3>
                </div>
              </div>
              <div className="p-5">
                <p className="text-sm leading-6 text-slate-500">{project.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
