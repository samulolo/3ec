"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Menu, X, Phone } from "lucide-react";

const navLinks = [
  { label: "Serviços", href: "#servicos" },
  { label: "Portfólio", href: "#portfolio" },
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
          ? "border-b border-slate-200 bg-white/95 backdrop-blur-sm"
          : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link href="/" className="group flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-slate-900 transition-colors group-hover:bg-slate-700">
              <span className="font-heading text-sm font-semibold leading-none text-white">2EC</span>
            </div>
            <div className="hidden sm:block">
              <p className={`font-heading text-base font-semibold leading-tight transition-colors ${scrolled ? "text-slate-900" : "text-white"}`}>
                2EC
              </p>
              <p className={`text-xs leading-tight transition-colors ${scrolled ? "text-slate-500" : "text-slate-200"}`}>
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
                className={`text-sm font-medium transition-colors ${
                  scrolled ? "text-slate-600" : "text-white/90"
                } hover:text-slate-950 ${scrolled ? "" : "hover:text-white"}`}
              >
                {l.label}
              </a>
            ))}
          </nav>

          {/* CTA + mobile toggle */}
          <div className="flex items-center gap-3">
            <a
              href="tel:+351926422959"
              className={`hidden md:flex items-center gap-2 text-sm font-semibold transition-colors ${
                scrolled ? "text-slate-700 hover:text-slate-950" : "text-white hover:text-slate-200"
              }`}
            >
              <Phone size={15} />
              +351 926 422 959
            </a>
            <a href="#contacto" className={`hidden rounded-md px-5 py-2.5 text-sm font-medium transition-colors md:block ${
              scrolled
                ? "bg-slate-900 text-white hover:bg-slate-700"
                : "bg-white text-slate-900 hover:bg-slate-100"
            }`}>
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
              <a href="tel:+351926422959" className="flex items-center gap-2 px-3 py-2 font-medium text-slate-800">
                <Phone size={16} />
                +351 926 422 959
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
