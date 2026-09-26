"use client";

import { useEffect, useState } from "react";
import RecordForm from "./RecordForm";
import { Button, Modal, useFeedback } from "./ui";
import { api } from "./client-api";
import { invalidateOptions } from "./hooks";

/**
 * Modal de criação/edição de um registo de /api/admin/<resource>.
 * record: objeto existente (edição) ou valores iniciais (criação, sem id).
 */
export default function RecordModal({ open, onClose, resource, fields, record, title, onSaved, onFieldChange, size }) {
  const { toast } = useFeedback();
  const [values, setValues] = useState({});
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const isEdit = Boolean(record?.id);

  useEffect(() => {
    if (open) {
      setValues(record || {});
      setErrors({});
    }
  }, [open, record]);

  const submit = async (e) => {
    e?.preventDefault();
    setSaving(true);
    setErrors({});
    try {
      const body = {};
      for (const f of fields) if (f.name in values) body[f.name] = values[f.name];
      const json = await api(isEdit ? `/api/admin/${resource}/${record.id}` : `/api/admin/${resource}`, {
        method: isEdit ? "PATCH" : "POST",
        body,
      });
      invalidateOptions(resource);
      toast(isEdit ? "Alterações guardadas." : "Registo criado.");
      onSaved?.(json.data, isEdit);
      onClose();
    } catch (err) {
      setErrors(err.fields || {});
      toast(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title || (isEdit ? "Editar" : "Novo registo")}
      size={size}
      footer={
        <>
          <Button onClick={onClose}>Cancelar</Button>
          <Button variant="primary" loading={saving} onClick={submit}>
            {isEdit ? "Guardar" : "Criar"}
          </Button>
        </>
      }
    >
      <form onSubmit={submit}>
        <RecordForm
          fields={fields}
          values={values}
          errors={errors}
          onChange={(next, name, value) => setValues(onFieldChange ? onFieldChange(next, name, value) : next)}
        />
        <button type="submit" className="hidden" />
      </form>
    </Modal>
  );
}
