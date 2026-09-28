"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/site";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50">
      {/* Barra superior */}
      <div className={`hidden bg-brand-900 text-brand-100 transition-all duration-300 md:block ${scrolled ? "h-0 overflow-hidden" : "h-10"}`}>
        <div className="mx-auto flex h-10 max-w-7xl items-center justify-between px-4 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <a href={SITE.phoneHref} className="flex items-center gap-2 hover:text-white">
              <Phone size={13} /> {SITE.phone}
            </a>
            <a href={`mailto:${SITE.email}`} className="flex items-center gap-2 hover:text-white">
              <Mail size={13} /> {SITE.email}
            </a>
            <span className="hidden items-center gap-2 lg:flex">
              <MapPin size={13} /> {SITE.area}
            </span>
          </div>
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-2">
              <Clock size={13} /> {SITE.hours}
            </span>
            <div className="flex items-center gap-3 border-l border-white/15 pl-5">
              <a href={SITE.socials.facebook} aria-label="Facebook" className="hover:text-white"><Facebook size={14} /></a>
              <a href={SITE.socials.instagram} aria-label="Instagram" className="hover:text-white"><Instagram size={14} /></a>
              <a href={SITE.socials.linkedin} aria-label="LinkedIn" className="hover:text-white"><Linkedin size={14} /></a>
            </div>
          </div>
        </div>
      </div>

      {/* Navegação principal */}
      <div className={`border-b border-slate-200 bg-white transition-shadow ${scrolled ? "shadow-sm" : ""}`}>
        <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center" aria-label="Caixilhoaqui — início">
            <Image src="/logo-horizontal.svg" alt="Caixilhoaqui" width={220} height={44} priority className="h-10 w-auto" />
          </Link>

          <nav className="hidden items-center lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className="relative px-4 py-2 font-heading text-[13px] font-medium uppercase tracking-[0.12em] text-slate-700 transition-colors after:absolute after:inset-x-4 after:-bottom-[26px] after:h-[3px] after:scale-x-0 after:bg-brand-800 after:transition-transform hover:text-brand-800 hover:after:scale-x-100"
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#contacto"
              className="hidden bg-brand-800 px-6 py-3 font-heading text-[13px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-brand-900 md:inline-flex"
            >
              Pedir orçamento
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              className="p-2 text-slate-800 lg:hidden"
              aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
              aria-expanded={menuOpen}
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="border-t border-slate-100 bg-white lg:hidden">
            <div className="mx-auto flex max-w-7xl flex-col px-4 py-3 sm:px-6">
              {NAV_LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setMenuOpen(false)}
                  className="border-b border-slate-100 py-3.5 font-heading text-sm font-medium uppercase tracking-[0.12em] text-slate-800 last:border-0"
                >
                  {l.label}
                </a>
              ))}
              <a href={SITE.phoneHref} className="mt-3 flex items-center gap-2 py-2 text-sm font-medium text-slate-700">
                <Phone size={16} /> {SITE.phone}
              </a>
              <a href="#contacto" onClick={() => setMenuOpen(false)} className="mt-2 bg-brand-800 py-3.5 text-center font-heading text-sm font-semibold uppercase tracking-[0.12em] text-white">
                Pedir orçamento
              </a>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
