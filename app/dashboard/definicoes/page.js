"use client";

import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import RecordForm from "@/components/admin/RecordForm";
import { Button, Card, ErrorState, PageHeader, Spinner, useFeedback } from "@/components/admin/ui";
import { useRecord } from "@/components/admin/hooks";
import { api } from "@/components/admin/client-api";
import { opts } from "@/lib/admin/constants";

const companyFields = [
  { name: "company_name", label: "Nome da empresa", required: true },
  { name: "tagline", label: "Descrição curta" },
  { name: "nif", label: "NIF" },
  { name: "phone", label: "Telefone" },
  { name: "email", label: "Email", type: "email" },
  { name: "website", label: "Website" },
  { name: "address", label: "Morada", span: 2 },
  { name: "postal_code", label: "Código postal" },
  { name: "city", label: "Localidade" },
  { name: "iban", label: "IBAN", span: 2, help: "Aparece no PDF dos orçamentos" },
];

const docFields = [
  { name: "default_vat_rate", label: "IVA por defeito", type: "select", options: opts.vatRates },
  { name: "quote_validity_days", label: "Validade dos orçamentos (dias)", type: "number" },
  { name: "invoice_due_days", label: "Prazo de pagamento das faturas (dias)", type: "number" },
  { name: "quote_terms", label: "Condições gerais dos orçamentos", type: "textarea", rows: 4 },
  { name: "payment_terms", label: "Condições de pagamento", type: "textarea", rows: 3 },
];

export default function DefinicoesPage() {
  const { toast } = useFeedback();
  const settings = useRecord("/api/admin/settings");
  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (settings.data) setValues(settings.data);
  }, [settings.data]);

  if (settings.loading && !settings.data) return <Spinner />;
  if (settings.error) return <ErrorState message={settings.error} onRetry={settings.reload} />;

  const save = async () => {
    setSaving(true);
    try {
      const json = await api("/api/admin/settings", { method: "PUT", body: values });
      settings.setData(json.data);
      toast("Definições guardadas.");
    } catch (err) {
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <PageHeader
        title="Definições"
        description="Dados da empresa usados nos orçamentos em PDF e nos emails."
        actions={<Button variant="primary" icon={Save} loading={saving} onClick={save}>Guardar</Button>}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Empresa">
          <RecordForm fields={companyFields} values={values} onChange={setValues} />
        </Card>
        <Card title="Orçamentos e faturação">
          <RecordForm fields={docFields} values={values} onChange={setValues} />
        </Card>
      </div>
    </div>
  );
}
