import Image from "next/image";
import Link from "next/link";
import { Facebook, Instagram, Linkedin, Mail, MapPin, Phone, Clock } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/site";

const services = ["Janelas", "Portas", "Estores", "Substituição de vidro", "Manutenção e afinação", "Toldos"];

export default function Footer() {
  return (
    <footer className="bg-brand-950 text-brand-100/80">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 md:grid-cols-2 lg:grid-cols-4">
          <div>
            <Image src="/logo-horizontal-white.svg" alt="Caixilhoaqui" width={200} height={40} className="h-9 w-auto" />
            <p className="mt-5 max-w-xs text-sm leading-6">{SITE.tagline}. Montagem, manutenção e reparação com rigor profissional.</p>
            <div className="mt-6 flex gap-2">
              {[
                { icon: Facebook, href: SITE.socials.facebook, label: "Facebook" },
                { icon: Instagram, href: SITE.socials.instagram, label: "Instagram" },
                { icon: Linkedin, href: SITE.socials.linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} aria-label={label} className="flex h-9 w-9 items-center justify-center border border-white/15 transition-colors hover:border-white hover:text-white">
                  <Icon size={15} />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="footer-title">Empresa</h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {NAV_LINKS.map((l) => (
                <li key={l.href}><a href={l.href} className="hover:text-white">{l.label}</a></li>
              ))}
              <li><Link href="/dashboard" className="hover:text-white">Área reservada</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="footer-title">Serviços</h3>
            <ul className="mt-5 space-y-2.5 text-sm">
              {services.map((s) => (
                <li key={s}><Link href="/servicos" className="hover:text-white">{s}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="footer-title">Contactos</h3>
            <ul className="mt-5 space-y-3.5 text-sm">
              <li className="flex gap-3"><Phone size={15} className="mt-0.5 shrink-0" /><a href={SITE.phoneHref} className="hover:text-white">{SITE.phone}</a></li>
              <li className="flex gap-3"><Mail size={15} className="mt-0.5 shrink-0" /><a href={`mailto:${SITE.email}`} className="hover:text-white">{SITE.email}</a></li>
              <li className="flex gap-3"><MapPin size={15} className="mt-0.5 shrink-0" /><span>{SITE.area}</span></li>
              <li className="flex gap-3"><Clock size={15} className="mt-0.5 shrink-0" /><span>{SITE.hours}</span></li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
          <p>© {new Date().getFullYear()} {SITE.name}. Todos os direitos reservados. · NIF {SITE.nif}</p>
          <div className="flex flex-wrap gap-x-6 gap-y-2">
            <a href="#" className="hover:text-white">Política de privacidade</a>
            <a href="https://www.livroreclamacoes.pt" target="_blank" rel="noopener noreferrer" className="hover:text-white">Livro de Reclamações</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
