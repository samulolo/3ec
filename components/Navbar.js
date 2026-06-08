"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";

const navLinks = [
  { label: "Serviços", href: "#servicos" },
  { label: "Sobre nós", href: "#sobre" },
  { label: "Contacto", href: "#contacto" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-white/95 backdrop-blur-sm shadow-sm border-b border-slate-100"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-lg gradient-primary flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white font-black text-base leading-none">2EC</span>
            </div>
            <div className="hidden sm:block">
              <p className={`font-bold text-base leading-tight transition-colors ${scrolled ? "text-slate-900" : "text-white"}`}>
                2EC
              </p>
              <p className={`text-xs leading-tight transition-colors ${scrolled ? "text-slate-500" : "text-cyan-100"}`}>
                Alumínio & Vidro
              </p>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                className={`text-sm font-medium transition-colors hover:text-amber-300 ${
                  scrolled ? "text-slate-600" : "text-white/90"
                }`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* CTA + mobile toggle */}
          <div className="flex items-center gap-3">
            <a
              href="tel:+351000000000"
              className={`hidden md:flex items-center gap-2 text-sm font-semibold transition-colors ${
                scrolled ? "text-slate-800 hover:text-slate-950" : "text-white hover:text-amber-200"
              }`}
            >
              <Phone size={15} />
              +351 000 000 000
            </a>
            <a href="#contacto" className="hidden md:block btn-primary text-sm px-5 py-2.5">
              Pedir orçamento
            </a>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className={`md:hidden p-2 rounded-lg transition-colors ${
                scrolled ? "text-slate-700 hover:bg-slate-100" : "text-white hover:bg-white/10"
              }`}
              aria-label="Menu"
            >
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 shadow-lg">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1">
            {navLinks.map((l) => (
              <a
                key={l.href}
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="text-slate-700 font-medium px-3 py-3 rounded-lg hover:bg-slate-50 transition-colors"
              >
                {l.label}
              </a>
            ))}
            <div className="pt-3 border-t border-slate-100 mt-1 flex flex-col gap-2">
              <a href="tel:+351000000000" className="flex items-center gap-2 text-primary-700 font-semibold px-3 py-2">
                <Phone size={16} />
                +351 000 000 000
              </a>
              <a href="#contacto" onClick={() => setMenuOpen(false)} className="btn-primary justify-center">
                Pedir orçamento
              </a>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
