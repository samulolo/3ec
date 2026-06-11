"use client";

import { useState } from "react";
import { Send, CheckCircle, AlertCircle, Phone, Mail, MapPin, Clock } from "lucide-react";

const serviceOptions = [
  "Montagem e manutenção de estruturas em alumínio e PVC",
  "Substituição de vidro",
  "Montagem de estores",
  "Reparação de estores",
  "Outro",
];

const contactInfo = [
  { icon: Phone, label: "Telefone", value: "+351 926 422 959", href: "tel:+351926422959" },
  { icon: Mail, label: "Email", value: "geral@2ec.pt", href: "mailto:geral@2ec.pt" },
  { icon: MapPin, label: "Área de atuação", value: "Lisboa e arredores", href: null },
  { icon: Clock, label: "Horário", value: "Seg–Sex: 8h–18h", href: null },
];

export default function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", service: "", message: "" });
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
      setForm({ name: "", email: "", phone: "", service: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  return (
    <section id="contacto" className="py-24 bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-14 text-center">
          <span className="mb-4 inline-block font-heading text-xs font-medium uppercase tracking-[0.18em] text-slate-500">
            Contacto
          </span>
          <h2 className="section-title">Peça o seu orçamento</h2>
          <p className="section-subtitle">
            Preencha o formulário e entraremos em contacto em menos de 24 horas.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12">
          {/* Contact info */}
          <div className="lg:col-span-2 space-y-4">
            {contactInfo.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="card flex items-start gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-md bg-slate-100">
                  <Icon size={18} className="text-slate-700" />
                </div>
                <div>
                  <p className="mb-0.5 text-xs font-medium uppercase tracking-[0.16em] text-slate-400">{label}</p>
                  {href ? (
                    <a href={href} className="font-medium text-slate-700 transition-colors hover:text-slate-950">
                      {value}
                    </a>
                  ) : (
                    <p className="font-medium text-slate-700">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Form */}
          <div className="lg:col-span-3">
            <div className="card">
              {status === "success" ? (
                <div className="text-center py-10">
                  <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100">
                    <CheckCircle size={32} className="text-green-500" />
                  </div>
                  <h3 className="mb-2 font-heading text-xl font-semibold text-slate-900">Mensagem enviada!</h3>
                  <p className="text-slate-500 mb-6">
                    Obrigado pelo contacto. Entraremos em contacto em breve.
                  </p>
                  <button onClick={() => setStatus("idle")} className="btn-secondary">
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
                        placeholder="+351 926 422 959"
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
                      {serviceOptions.map((s) => (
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
                    className="btn-primary w-full justify-center py-4 disabled:opacity-60 disabled:cursor-not-allowed"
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
