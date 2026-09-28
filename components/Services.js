import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Reveal from "@/components/Reveal";
import ServiceGrid from "@/components/ServiceGrid";

export default function Services() {
  return (
    <section id="servicos" className="scroll-mt-28 bg-slate-50 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Reveal className="mb-12 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow">Serviços</p>
            <h2 className="mt-4 font-heading text-2xl font-semibold text-slate-900 md:text-3xl">Soluções completas em caixilharia</h2>
            <p>Executamos nossos serviços com rigor e excelência</p>
          </div>
          <Link href="/servicos" className="btn-brand-outline hidden w-fit lg:inline-flex">
            Ver mais serviços <ArrowRight size={16} />
          </Link>
        </Reveal>

        <ServiceGrid featured />

        <div className="mt-10 text-center lg:hidden">
          <Link href="/servicos" className="btn-brand-outline">
            Ver mais serviços <ArrowRight size={16} />
          </Link>
        </div>
      </div>
    </section>
  );
}
