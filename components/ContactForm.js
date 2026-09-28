"use client";

import { useState } from "react";
import { Send, CheckCircle, AlertCircle, Phone, Mail, MapPin, Clock } from "lucide-react";
import { EMPTY_CUSTOMER_FORM, SERVICE_OPTIONS } from "@/lib/customer-model";
import { SITE } from "@/lib/site";

const contactInfo = [
  { icon: Phone, label: "Telefone", value: SITE.phone, href: SITE.phoneHref },
  { icon: Mail, label: "Email", value: SITE.email, href: `mailto:${SITE.email}` },
  { icon: MapPin, label: "Área de atuação", value: SITE.area, href: null },
  { icon: Clock, label: "Horário", value: SITE.hours, href: null },
];

export default function ContactForm() {
  const [form, setForm] = useState(EMPTY_CUSTOMER_FORM);
  const [status, setStatus] = useState("idle"); // idle | loading | success | error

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
    <section id="contacto" className="scroll-mt-28 bg-white py-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 border border-slate-200 lg:grid-cols-5">
          {/* Contact info */}
          <div className="bg-brand-900 p-8 text-white md:p-10 lg:col-span-2">
            <p className="eyebrow text-brand-200">Contactos</p>
            <h2 className="mt-4 font-heading text-3xl font-semibold">Peça o seu orçamento</h2>
            <p className="mt-4 leading-7 text-brand-100">
              Preencha o formulário ou contacte-nos diretamente. Respondemos em menos de 24 horas úteis.
            </p>
            <ul className="mt-10 space-y-6">
              {contactInfo.map(({ icon: Icon, label, value, href }) => (
                <li key={label} className="flex items-start gap-4">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center border border-white/20">
                    <Icon size={18} className="text-brand-100" />
                  </span>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-brand-200">{label}</p>
                    {href ? (
                      <a href={href} className="font-medium text-white hover:underline">{value}</a>
                    ) : (
                      <p className="font-medium text-white">{value}</p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <div className="p-8 md:p-10">
              {status === "success" ? (
                <div className="text-center py-10">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <CheckCircle size={32} className="text-green-500" />
                  </div>
                  <h3 className="mb-2 font-heading text-xl font-semibold text-slate-900">Mensagem enviada!</h3>
                  <p className="text-slate-500 mb-6">
                    Obrigado pelo contacto. Entraremos em contacto em breve.
                  </p>
                  <button onClick={() => setStatus("idle")} className="btn-brand-outline">
                    Enviar outra mensagem
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label htmlFor="name" className="label">Nome *</label>
                      <input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={form.name}
                        onChange={handleChange}
                        placeholder="O seu nome"
                        className="input-field"
                      />
                    </div>
                    <div>
                      <label htmlFor="phone" className="label">Telefone</label>
                      <input
                        id="phone"
                        name="phone"
                        type="tel"
                        value={form.phone}
                        onChange={handleChange}
                        placeholder="9xx xxx xxx"
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="email" className="label">Email *</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      value={form.email}
                      onChange={handleChange}
                      placeholder="o.seu@email.com"
                      className="input-field"
                    />
                  </div>

                  <div>
                    <label htmlFor="service" className="label">Serviço pretendido</label>
                    <select
                      id="service"
                      name="service"
                      value={form.service}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="">Selecione um serviço</option>
                      {SERVICE_OPTIONS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="message" className="label">Mensagem *</label>
                    <textarea
                      id="message"
                      name="message"
                      required
                      rows={4}
                      value={form.message}
                      onChange={handleChange}
                      placeholder="Descreva o seu projeto ou problema..."
                      className="input-field resize-none"
                    />
                  </div>

                  {status === "error" && (
                    <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
                      <AlertCircle size={16} />
                      Ocorreu um erro. Por favor tente novamente ou contacte-nos por telefone.
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="btn-brand w-full disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {status === "loading" ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        A enviar...
                      </>
                    ) : (
                      <>
                        <Send size={18} />
                        Enviar pedido de contacto
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
