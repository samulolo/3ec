import { Phone, Mail, MapPin, Facebook, Instagram, Linkedin } from "lucide-react";
import Link from "next/link";

const footerLinks = [
  { label: "Serviços", href: "#servicos" },
  { label: "Sobre nós", href: "#sobre" },
  { label: "Contacto", href: "#contacto" },
];

const socials = [
  { icon: Facebook, href: "#", label: "Facebook" },
  { icon: Instagram, href: "#", label: "Instagram" },
  { icon: Linkedin, href: "#", label: "LinkedIn" },
];

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 mb-10">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center shadow-md">
                <span className="text-white font-black text-base">2EC</span>
              </div>
              <div>
                <p className="text-white font-bold text-base leading-tight">2EC</p>
                <p className="text-slate-500 text-xs">Alumínio & Vidro</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed max-w-xs">
              Especialistas em alumínio, vidro e estores. Qualidade e rigor em cada projeto desde há mais de 10 anos.
            </p>
          </div>

          {/* Links */}
          <div>
            <h3 className="text-white font-semibold mb-4">Navegação</h3>
            <ul className="space-y-2">
              {footerLinks.map((l) => (
                <li key={l.href}>
                  <a href={l.href} className="text-sm hover:text-white transition-colors">
                    {l.label}
                  </a>
                </li>
              ))}
              <li>
                <Link href="/dashboard" className="text-sm hover:text-white transition-colors">
                  Área de gestão
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-semibold mb-4">Contacto</h3>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm">
                <Phone size={14} className="text-primary-400 flex-shrink-0" />
                <a href="tel:+351000000000" className="hover:text-white transition-colors">+351 000 000 000</a>
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Mail size={14} className="text-primary-400 flex-shrink-0" />
                <a href="mailto:geral@2ec.pt" className="hover:text-white transition-colors">geral@2ec.pt</a>
              </li>
              <li className="flex items-start gap-2 text-sm">
                <MapPin size={14} className="text-primary-400 flex-shrink-0 mt-0.5" />
                <span>Lisboa e arredores</span>
              </li>
            </ul>

            <div className="flex gap-3 mt-5">
              {socials.map(({ icon: Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  aria-label={label}
                  className="w-9 h-9 bg-slate-800 hover:bg-primary-700 rounded-lg flex items-center justify-center transition-colors"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-slate-800 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
          <p>© {new Date().getFullYear()} 2EC. Todos os direitos reservados.</p>
          <p className="text-slate-600">NIF: 000 000 000</p>
        </div>
      </div>
    </footer>
  );
}
