"use client";

import CrudPage from "@/components/admin/CrudPage";
import { supplierFields } from "@/components/admin/schemas";

export default function FornecedoresPage() {
  return (
    <CrudPage
      resource="suppliers"
      title="Fornecedores"
      description="Fornecedores de perfis, vidro, ferragens, estores e serviços."
      singular="fornecedor"
      fields={supplierFields}
      searchPlaceholder="Pesquisar fornecedor, NIF, categoria..."
      columns={[
        { key: "name", label: "Nome", render: (r) => <span className="font-medium text-slate-900">{r.name}</span> },
        { key: "category", label: "Categoria" },
        { key: "contact_person", label: "Contacto", hideBelow: "md" },
        { key: "phone", label: "Telefone", render: (r) => (r.phone ? <a href={`tel:${r.phone}`} className="hover:underline">{r.phone}</a> : "—") },
        { key: "email", label: "Email", hideBelow: "lg", render: (r) => (r.email ? <a href={`mailto:${r.email}`} className="hover:underline">{r.email}</a> : "—") },
        { key: "nif", label: "NIF", hideBelow: "lg" },
      ]}
    />
  );
}
