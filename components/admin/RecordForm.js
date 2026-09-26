"use client";

import clsx from "clsx";
import { Checkbox, Field, Input, Select, Textarea } from "./ui";
import { useOptions } from "./hooks";
import { toLocalInput } from "./format";

function RelationSelect({ field, value, onChange, id }) {
  const { options, loading } = useOptions(field.resource, {
    fields: field.optionFields || "id,name",
    label: field.optionLabel || ((r) => r.name),
    params: field.optionParams || {},
  });
  return (
    <Select
      id={id}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value || null)}
      options={options}
      placeholder={loading ? "A carregar..." : field.placeholder ?? "— Nenhum —"}
      disabled={field.disabled}
    />
  );
}

export function FieldInput({ field, value, onChange }) {
  const id = `f-${field.name}`;
  const common = { id, name: field.name, disabled: field.disabled, placeholder: field.placeholder };
  switch (field.type) {
    case "textarea":
      return <Textarea {...common} rows={field.rows || 3} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
    case "select":
      return (
        <Select
          {...common}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          options={field.options}
          placeholder={field.required ? undefined : field.placeholder ?? "—"}
        />
      );
    case "relation":
      return <RelationSelect field={field} value={value} onChange={onChange} id={id} />;
    case "checkbox":
      return <Checkbox label={field.checkboxLabel || field.label} checked={value} onChange={onChange} />;
    case "number":
    case "money":
    case "percent":
      return (
        <Input
          {...common}
          type="number"
          inputMode="decimal"
          step={field.step || (field.type === "number" ? "any" : "0.01")}
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value === "" ? null : e.target.value)}
        />
      );
    case "date":
      return <Input {...common} type="date" value={value ? String(value).slice(0, 10) : ""} onChange={(e) => onChange(e.target.value || null)} />;
    case "datetime":
      return (
        <Input
          {...common}
          type="datetime-local"
          value={toLocalInput(value)}
          onChange={(e) => onChange(e.target.value ? new Date(e.target.value).toISOString() : null)}
        />
      );
    default:
      return <Input {...common} type={field.type || "text"} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />;
  }
}

/**
 * Formulário gerado a partir de uma lista de campos.
 * fields: [{ name, label, type, required, span, options, resource, help, show?(values) }]
 */
export default function RecordForm({ fields, values, onChange, errors = {} }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {fields
        .filter((f) => !f.show || f.show(values))
        .map((f) => (
          <Field
            key={f.name}
            label={f.type === "checkbox" ? null : f.label}
            required={f.required}
            error={errors[f.name]}
            help={f.help}
            htmlFor={`f-${f.name}`}
            className={clsx(f.span === 2 || f.type === "textarea" ? "sm:col-span-2" : "")}
          >
            <FieldInput field={f} value={values[f.name]} onChange={(v) => onChange({ ...values, [f.name]: v }, f.name, v)} />
          </Field>
        ))}
    </div>
  );
}
