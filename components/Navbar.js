"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronRight, Clock, Facebook, Instagram, Linkedin, Mail, MapPin, Menu, Phone, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/site";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  // Enquanto o hero está por baixo do cabeçalho, o cabeçalho fica transparente
  const [overHero, setOverHero] = useState(true);
  const closeRef = useRef(null);
  const toggleRef = useRef(null);
  const close = useCallback(() => setMenuOpen(false), []);

  // Menu aberto: bloqueia o scroll da página, fecha com Esc e ao passar para ecrã grande
  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e) => e.key === "Escape" && setMenuOpen(false);
    const mq = window.matchMedia("(min-width: 1024px)");
    const onMq = (e) => e.matches && setMenuOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
      toggleRef.current?.focus();
    };
  }, [menuOpen]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const hero = document.getElementById("inicio");
      setOverHero(hero ? hero.getBoundingClientRect().bottom > 90 : false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  const clear = overHero && !menuOpen;

  return (
    <header className="fixed inset-x-0 top-0 z-50">
      {/* Barra superior */}
      <div className={`hidden text-brand-100 transition-all duration-300 md:block ${clear ? "border-b border-white/10 bg-transparent" : "bg-brand-900"} ${scrolled ? "h-0 overflow-hidden border-b-0" : "h-10"}`}>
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
      <div className={`border-b transition-colors duration-300 ${clear ? "border-white/10 bg-transparent" : "border-slate-200 bg-white"} ${scrolled && !clear ? "shadow-sm" : ""}`}>
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 md:h-20 lg:px-8">
          <Link href="/" className="flex items-center" aria-label="Caixilhoaqui — início">
            <span className="relative block">
              {/* As duas versões do logótipo ficam carregadas; troca-se só a visibilidade (sem piscar) */}
              <Image src="/logo-horizontal.svg" alt="Caixilhoaqui" width={220} height={44} priority className={`h-8 w-auto transition-opacity duration-300 md:h-10 ${clear ? "opacity-0" : "opacity-100"}`} />
              <Image src="/logo-horizontal-white.svg" alt="" aria-hidden="true" width={220} height={44} priority className={`absolute inset-0 h-8 w-auto transition-opacity duration-300 md:h-10 ${clear ? "opacity-100" : "opacity-0"}`} />
            </span>
          </Link>

          <nav className="hidden items-center lg:flex">
            {NAV_LINKS.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`relative px-4 py-2 font-heading text-[13px] font-medium uppercase tracking-[0.12em] transition-colors after:absolute after:inset-x-4 after:-bottom-[26px] after:h-[3px] after:scale-x-0 after:transition-transform hover:after:scale-x-100 ${clear ? "text-white/85 after:bg-white hover:text-white" : "text-slate-700 after:bg-brand-800 hover:text-brand-800"}`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <a
              href="#orcamento"
              className={`hidden px-6 py-3 font-heading text-[13px] font-semibold uppercase tracking-[0.12em] transition-colors md:inline-flex ${clear ? "bg-white text-brand-900 hover:bg-slate-100" : "bg-brand-800 text-white hover:bg-brand-900"}`}
            >
              Pedir orçamento
            </a>
            <a href={SITE.phoneHref} className={`flex h-11 w-11 items-center justify-center border transition-colors md:hidden ${clear ? "border-white/30 text-white" : "border-slate-200 text-slate-800"}`} aria-label={`Ligar ${SITE.phone}`}>
              <Phone size={18} />
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setMenuOpen(true)}
              className={`flex h-11 items-center gap-2 px-3 font-heading text-xs font-semibold uppercase tracking-[0.12em] transition-colors lg:hidden ${clear ? "border border-white/30 bg-white/10 text-white" : "bg-brand-800 text-white"}`}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              aria-controls="menu-movel"
            >
              <Menu size={20} />
              <span className="hidden sm:inline">Menu</span>
            </button>
          </div>
        </div>

      </div>

      {/* Menu móvel (gaveta lateral) */}
      <div
        className={`fixed inset-0 z-[60] lg:hidden ${menuOpen ? "" : "pointer-events-none"}`}
        aria-hidden={!menuOpen}
      >
        <div
          onClick={close}
          className={`absolute inset-0 bg-brand-950/60 transition-opacity duration-300 ${menuOpen ? "opacity-100" : "opacity-0"}`}
        />
        <aside
          id="menu-movel"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          className={`absolute inset-y-0 right-0 flex w-full flex-col bg-white sm:max-w-sm sm:shadow-2xl transition-transform duration-300 ease-out ${menuOpen ? "translate-x-0" : "translate-x-full"}`}
        >
          <div className="flex h-20 shrink-0 items-center justify-between border-b border-slate-200 px-5">
            <Image src="/logo-horizontal.svg" alt="Caixilhoaqui" width={180} height={36} className="h-9 w-auto" />
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              className="-mr-2 flex h-11 w-11 items-center justify-center text-slate-700 hover:bg-slate-100"
              aria-label="Fechar menu"
            >
              <X size={24} />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-5 py-2">
            {NAV_LINKS.map((l, i) => (
              <a
                key={l.href}
                href={l.href}
                onClick={close}
                tabIndex={menuOpen ? 0 : -1}
                className="group flex items-center justify-between border-b border-slate-100 py-4"
              >
                <span className="flex items-baseline gap-4">
                  <span className="font-heading text-xs font-semibold text-slate-300">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-heading text-lg font-semibold text-slate-900 group-hover:text-brand-700">{l.label}</span>
                </span>
                <ChevronRight size={18} className="text-slate-300 transition-transform group-hover:translate-x-1 group-hover:text-brand-700" />
              </a>
            ))}

            <div className="mt-6 space-y-3 text-sm text-slate-600">
              <a href={SITE.phoneHref} tabIndex={menuOpen ? 0 : -1} className="flex items-center gap-3 py-1 font-medium text-slate-900">
                <span className="flex h-10 w-10 items-center justify-center bg-slate-100"><Phone size={17} /></span>
                {SITE.phone}
              </a>
              <a href={`mailto:${SITE.email}`} tabIndex={menuOpen ? 0 : -1} className="flex items-center gap-3 py-1">
                <span className="flex h-10 w-10 items-center justify-center bg-slate-100"><Mail size={17} /></span>
                {SITE.email}
              </a>
              <p className="flex items-center gap-3 py-1">
                <span className="flex h-10 w-10 items-center justify-center bg-slate-100"><Clock size={17} /></span>
                {SITE.hours}
              </p>
            </div>
          </nav>

          <div className="shrink-0 space-y-4 border-t border-slate-200 p-5">
            <a
              href="#orcamento"
              onClick={close}
              tabIndex={menuOpen ? 0 : -1}
              className="flex items-center justify-center gap-2 bg-brand-800 py-4 font-heading text-sm font-semibold uppercase tracking-[0.12em] text-white hover:bg-brand-900"
            >
              Pedir orçamento <ArrowRight size={16} />
            </a>
            <div className="flex items-center justify-center gap-3">
              {[
                { icon: Facebook, href: SITE.socials.facebook, label: "Facebook" },
                { icon: Instagram, href: SITE.socials.instagram, label: "Instagram" },
                { icon: Linkedin, href: SITE.socials.linkedin, label: "LinkedIn" },
              ].map(({ icon: Icon, href, label }) => (
                <a key={label} href={href} aria-label={label} tabIndex={menuOpen ? 0 : -1} className="flex h-10 w-10 items-center justify-center border border-slate-200 text-slate-600 hover:border-slate-400 hover:text-slate-900">
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </header>
  );
}
