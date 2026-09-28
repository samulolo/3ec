"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle, Clock, Mail, MapPin, Phone, Plus } from "lucide-react";
import { EMPTY_CUSTOMER_FORM, SERVICE_OPTIONS } from "@/lib/customer-model";
import { SITE } from "@/lib/site";
import Reveal from "@/components/Reveal";

const contactInfo = [
  { icon: MapPin, label: "Área de atuação", value: SITE.area, href: null },
  { icon: Phone, label: "Telefone", value: SITE.phone, href: SITE.phoneHref },
  {
    icon: Mail,
    label: "Email",
    // <wbr> permite quebrar a linha depois do @ em ecrãs estreitos
    value: (
      <>
        {SITE.email.split("@")[0]}@<wbr />
        {SITE.email.split("@")[1]}
      </>
    ),
    href: `mailto:${SITE.email}`,
  },
  { icon: Clock, label: "Horário", value: SITE.hours, href: null },
];

// Cor de destaque da secção (azul claro do "aqui" do logótipo)
const ACCENT = "text-sky-300";

const field =
  "w-full border border-white/15 bg-white/[0.04] px-4 py-3 text-sm text-white placeholder-slate-500 outline-none transition-colors focus:border-sky-300/70 focus:bg-white/[0.07]";
const labelCls = "mb-2 block text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400";

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY_CUSTOMER_FORM);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [open, setOpen] = useState(false);
  const formRef = useRef(null);

  // Links para #orcamento (botões "Pedir orçamento") abrem o formulário
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#orcamento") {
        setOpen(true);
        setTimeout(() => formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      }
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  useEffect(() => {
    if (open) setTimeout(() => formRef.current?.querySelector("input")?.focus({ preventScroll: true }), 350);
  }, [open]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("loading");
    try {
      const res = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!res.ok) throw new Error("Erro ao enviar");
      setStatus("success");
      setForm(EMPTY_CUSTOMER_FORM);
    } catch {
      setStatus("error");
    }
  };


  

  return (
    <section id="contacto" className="scroll-mt-20 bg-brand-900 py-24 text-white">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Cabeçalho */}
        <Reveal className="text-center">
          <span className="mx-auto block h-px w-16 bg-sky-300/70" />
          <p className={`mt-6 font-heading text-sm font-medium uppercase tracking-[0.22em] ${ACCENT}`}>Contactos</p>
          <h2 className="mt-4 font-heading text-3xl font-medium leading-tight sm:text-4xl md:text-5xl">
            Fale connosco sobre a sua obra
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-slate-300">
            Janelas, portas, vidros, estores ou toldos? Peça o seu orçamento — respondemos em menos de 24 horas úteis.
          </p>
        </Reveal>

        {/* Cartões de contacto */}
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:mt-16 sm:gap-5 lg:grid-cols-4">
          {contactInfo.map(({ icon: Icon, label, value, href }, i) => {
            const body = (
              <>
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-300/60 transition-colors sm:h-16 sm:w-16 group-hover:border-sky-300 group-hover:bg-sky-300/10">
                  <Icon size={20} strokeWidth={1.5} className={ACCENT} />
                </span>
                <p className="mt-4 text-[10px] font-medium uppercase tracking-[0.16em] text-slate-400 sm:mt-6 sm:text-xs sm:tracking-[0.2em]">{label}</p>
                <p className="mt-1.5 break-words text-sm leading-6 text-white sm:mt-2 sm:text-base sm:leading-7">{value}</p>
              </>
            );
            return (
              <Reveal as="li" key={label} delay={i * 100}>
                <div className="group h-full border border-white/10 bg-black/10 text-center transition-colors hover:border-white/20">
                {href ? (
                  <a href={href} className="block h-full px-3 py-7 sm:px-6 sm:py-12">
                    {body}
                  </a>
                ) : (
                  <div className="h-full px-3 py-7 sm:px-6 sm:py-12">{body}</div>
                )}
                </div>
              </Reveal>
            );
          })}
        </ul>

        <p className="mt-16 text-center text-xs uppercase tracking-[0.22em] text-slate-400">
          {SITE.name} · {SITE.tagline}
        </p>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="orcamento"
            className="inline-flex items-center gap-4 bg-slate-50 px-10 py-5 text-sm font-medium uppercase tracking-[0.16em] text-slate-900 transition-colors hover:bg-white"
          >
            Envie-nos um email
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-800 text-white">
              <Plus size={16} className={`transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
            </span>
          </button>
        </div>

        {/* Formulário (abre com o botão) */}
        <div
          id="orcamento"
          ref={formRef}
          className={`grid scroll-mt-24 transition-[grid-template-rows,opacity] duration-500 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
        >
          <div className="min-h-0 overflow-hidden" inert={open ? undefined : ""}>
        <div className="mx-auto mt-10 max-w-3xl border border-white/10 bg-black/10 p-6 sm:p-10">
          <p className="text-center text-xs font-medium uppercase tracking-[0.22em] text-slate-400">Pedido de orçamento</p>

          {status === "success" ? (
            <div className="py-10 text-center">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-sky-300/60">
                <CheckCircle size={26} strokeWidth={1.5} className={ACCENT} />
              </span>
              <h3 className="mt-6 font-heading text-2xl font-medium">Mensagem enviada</h3>
              <p className="mt-2 text-slate-300">Obrigado pelo contacto. Respondemos em breve.</p>
              <button
                type="button"
                onClick={() => setStatus("idle")}
                className="mt-8 border border-white/30 px-6 py-3 text-xs font-medium uppercase tracking-[0.18em] text-white transition-colors hover:bg-white/10"
              >
                Enviar outro pedido
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="name" className={labelCls}>Nome *</label>
                  <input id="name" name="name" type="text" required value={form.name} onChange={handleChange} placeholder="O seu nome" className={field} />
                </div>
                <div>
                  <label htmlFor="phone" className={labelCls}>Telefone</label>
                  <input id="phone" name="phone" type="tel" value={form.phone} onChange={handleChange} placeholder="9xx xxx xxx" className={field} />
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className={labelCls}>Email *</label>
                  <input id="email" name="email" type="email" required value={form.email} onChange={handleChange} placeholder="o.seu@email.com" className={field} />
                </div>
                <div>
                  <label htmlFor="service" className={labelCls}>Serviço</label>
                  <select id="service" name="service" value={form.service} onChange={handleChange} className={`${field} [&>option]:text-slate-900`}>
                    <option value="">Selecione um serviço</option>
                    {SERVICE_OPTIONS.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="message" className={labelCls}>Mensagem *</label>
                <textarea id="message" name="message" required rows={4} value={form.message} onChange={handleChange} placeholder="Descreva o trabalho que precisa..." className={`${field} resize-none`} />
              </div>

              {status === "error" && (
                <div className="flex items-center gap-2 border border-red-400/40 bg-red-500/10 px-4 py-3 text-sm text-red-200">
                  <AlertCircle size={16} />
                  Ocorreu um erro. Tente novamente ou contacte-nos por telefone.
                </div>
              )}

              <div className="pt-2 text-center">
                <button
                  type="submit"
                  disabled={status === "loading"}
                  className="inline-flex items-center gap-4 bg-slate-50 px-10 py-5 text-sm font-medium uppercase tracking-[0.16em] text-slate-900 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {status === "loading" ? "A enviar..." : "Enviar pedido"}
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-800 text-white">
                    {status === "loading" ? (
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    ) : (
                      <Plus size={16} />
                    )}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>

          </div>
        </div>
      </div>
    </section>
  );
}
