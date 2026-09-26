"use client";

import { useMemo, useState } from "react";
import { Pencil, Plus, Search, Trash2, X } from "lucide-react";
import DataTable from "./DataTable";
import RecordModal from "./RecordModal";
import { Button, Card, IconButton, Input, PageHeader, Select, useFeedback } from "./ui";
import { useDebounced, useList } from "./hooks";
import { api } from "./client-api";

/**
 * Página/listagem genérica com pesquisa, filtros, criação, edição e eliminação.
 *
 * Props principais:
 *  - resource: nome em /api/admin/<resource>
 *  - columns, fields (ver DataTable / RecordForm)
 *  - filters: [{ name, label, options }]
 *  - params: filtros fixos (ex.: { job_id }) — usados também como valores por defeito ao criar
 *  - defaults: valores iniciais (objeto ou função) para novos registos
 *  - dateRange: mostra filtros de/até (usa o dateField do recurso)
 *  - embedded: sem cabeçalho de página (para usar dentro de fichas)
 */
export default function CrudPage({
  resource,
  title,
  description,
  singular = "registo",
  columns,
  fields,
  filters = [],
  params = {},
  defaults,
  rowHref,
  canCreate = true,
  canEdit = true,
  canDelete = true,
  dateRange = false,
  embedded = false,
  headerActions,
  rowActions,
  summary,
  onFieldChange,
  onChanged,
  searchPlaceholder = "Pesquisar...",
  empty,
  modalSize,
  minWidth,
}) {
  const { toast, confirm } = useFeedback();
  const [search, setSearch] = useState("");
  const [filterValues, setFilterValues] = useState({});
  const [range, setRange] = useState({ from: "", to: "" });
  const [editing, setEditing] = useState(null); // null | {} | row
  const q = useDebounced(search);

  const query = useMemo(() => ({ ...params, ...filterValues, q, ...(dateRange ? range : {}) }), [params, filterValues, q, range, dateRange]);
  const list = useList(resource, query);

  const openNew = () => {
    const base = typeof defaults === "function" ? defaults() : defaults || {};
    const fixed = Object.fromEntries(Object.entries(params).filter(([k]) => fields.some((f) => f.name === k)));
    setEditing({ ...base, ...fixed });
  };

  const remove = async (row) => {
    const ok = await confirm({
      title: `Apagar ${singular}`,
      message: `Tem a certeza que quer apagar este ${singular}? Esta ação não pode ser desfeita.`,
      confirmLabel: "Apagar",
      danger: true,
    });
    if (!ok) return;
    try {
      await api(`/api/admin/${resource}/${row.id}`, { method: "DELETE" });
      list.setData((rows) => rows.filter((r) => r.id !== row.id));
      toast("Registo apagado.");
      onChanged?.();
    } catch (err) {
      toast(err.message, "error");
    }
  };

  const allColumns = [...columns];
  if (canEdit || canDelete || rowActions) {
    allColumns.push({
      key: "_actions",
      label: "",
      align: "right",
      className: "w-px whitespace-nowrap",
      render: (row) => (
        <div className="flex justify-end gap-0.5">
          {rowActions?.(row, list.reload)}
          {canEdit && <IconButton icon={Pencil} label="Editar" onClick={() => setEditing(row)} />}
          {canDelete && <IconButton icon={Trash2} label="Apagar" tone="danger" onClick={() => remove(row)} />}
        </div>
      ),
    });
  }

  const hasFilters = search || Object.values(filterValues).some(Boolean) || range.from || range.to;

  const toolbar = (
    <div className="flex flex-col gap-2 border-b border-slate-100 p-3 lg:flex-row lg:items-center">
      <div className="relative flex-1 lg:max-w-xs">
        <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <Input className="pl-9" placeholder={searchPlaceholder} value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <Select
            key={f.name}
            className="w-auto min-w-40"
            value={filterValues[f.name] ?? ""}
            onChange={(e) => setFilterValues((v) => ({ ...v, [f.name]: e.target.value }))}
            options={f.options}
            placeholder={f.label}
          />
        ))}
        {dateRange && (
          <>
            <Input type="date" className="w-auto" value={range.from} onChange={(e) => setRange((r) => ({ ...r, from: e.target.value }))} aria-label="De" />
            <Input type="date" className="w-auto" value={range.to} onChange={(e) => setRange((r) => ({ ...r, to: e.target.value }))} aria-label="Até" />
          </>
        )}
        {hasFilters && (
          <Button
            variant="ghost"
            icon={X}
            onClick={() => {
              setSearch("");
              setFilterValues({});
              setRange({ from: "", to: "" });
            }}
          >
            Limpar
          </Button>
        )}
      </div>
      <div className="text-xs text-slate-400 lg:ml-auto">
        {list.count} {list.count === 1 ? singular : `${singular}s`}
      </div>
    </div>
  );

  const content = (
    <>
      {summary && !list.loading && !list.error && summary(list.data)}
      <Card bodyClassName="p-0">
        {toolbar}
        <DataTable
          columns={allColumns}
          rows={list.data}
          loading={list.loading}
          error={list.error}
          onRetry={list.reload}
          rowHref={rowHref}
          empty={empty}
          minWidth={minWidth}
        />
      </Card>
      <RecordModal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        resource={resource}
        fields={fields}
        record={editing}
        title={editing?.id ? `Editar ${singular}` : `Novo ${singular}`}
        onFieldChange={onFieldChange}
        size={modalSize}
        onSaved={(row, isEdit) => {
          if (isEdit) list.setData((rows) => rows.map((r) => (r.id === row.id ? row : r)));
          else list.reload();
          onChanged?.();
        }}
      />
    </>
  );

  if (embedded) {
    return (
      <div>
        {(title || canCreate || headerActions) && (
          <div className="mb-3 flex items-center justify-between gap-2">
            {title && <h3 className="font-heading text-sm font-semibold text-slate-900">{title}</h3>}
            <div className="ml-auto flex gap-2">
              {headerActions}
              {canCreate && (
                <Button size="sm" icon={Plus} onClick={openNew}>
                  Adicionar
                </Button>
              )}
            </div>
          </div>
        )}
        {content}
      </div>
    );
  }

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        actions={
          <>
            {headerActions}
            {canCreate && (
              <Button variant="primary" icon={Plus} onClick={openNew}>
                Novo {singular}
              </Button>
            )}
          </>
        }
      />
      {content}
    </div>
  );
}
