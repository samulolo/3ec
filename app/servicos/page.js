import Link from "next/link";
import Navbar from "@/components/Navbar";
import ServiceGrid from "@/components/ServiceGrid";
import ContactForm from "@/components/ContactForm";
import Footer from "@/components/Footer";

export const metadata = {
  title: "Serviços",
  description:
    "Janelas, portas, estores, substituição de vidro, manutenção de caixilharia e toldos na Baixa da Banheira e arredores. Peça o seu orçamento.",
  alternates: { canonical: "/servicos" },
};

export default function ServicosPage() {
  return (
    <main>
      <Navbar />

      <section id="inicio" className="bg-brand-900 pb-16 pt-36 text-white md:pb-20 md:pt-48">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <nav aria-label="Caminho" className="text-xs uppercase tracking-[0.18em] text-brand-200">
            <Link href="/" className="hover:text-white">Início</Link>
            <span className="mx-2">/</span>
            <span className="text-white">Serviços</span>
          </nav>
          <h1 className="mt-4 font-heading text-3xl font-semibold md:text-4xl">Os nossos serviços</h1>
          <p className="mt-4 max-w-2xl leading-7 text-slate-300">
            Da medição à montagem, tratamos de todo o processo — para obras novas, remodelações e reparações. Clique num
            serviço para saber mais.
          </p>
        </div>
      </section>

      <section className="bg-slate-50 py-16 md:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <ServiceGrid />
        </div>
      </section>

      <ContactForm />
      <Footer />
    </main>
  );
}
