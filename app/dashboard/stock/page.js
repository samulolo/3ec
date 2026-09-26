"use client";

import { useState } from "react";
import { PackageMinus, PackagePlus } from "lucide-react";
import CrudPage from "@/components/admin/CrudPage";
import RecordModal from "@/components/admin/RecordModal";
import { Badge, IconButton, Tabs } from "@/components/admin/ui";
import { eur, num, todayISO } from "@/components/admin/format";
import { movementColumns, movementFields, productFields } from "@/components/admin/schemas";
import { PRODUCT_TYPE, labelOf, opts } from "@/lib/admin/constants";

export default function StockPage() {
  const [tab, setTab] = useState("artigos");
  const [movement, setMovement] = useState(null);
  const [version, setVersion] = useState(0);

  const productColumns = [
    {
      key: "name",
      label: "Artigo",
      render: (r) => (
        <div>
          <p className="font-medium text-slate-900">{r.name}</p>
          <p className="text-xs text-slate-400">{[r.sku, r.category].filter(Boolean).join(" · ") || labelOf(PRODUCT_TYPE, r.type)}</p>
        </div>
      ),
    },
    { key: "type", label: "Tipo", hideBelow: "md", render: (r) => <Badge tone={r.type === "servico" ? "violet" : "slate"}>{labelOf(PRODUCT_TYPE, r.type)}</Badge> },
    { key: "unit_price", label: "Preço s/ IVA", align: "right", render: (r) => `${eur(r.unit_price)} / ${r.unit}` },
    { key: "cost_price", label: "Custo", align: "right", hideBelow: "lg", render: (r) => eur(r.cost_price) },
    {
      key: "stock_qty",
      label: "Stock",
      align: "right",
      render: (r) => {
        if (r.type === "servico") return <span className="text-slate-300">—</span>;
        const low = Number(r.min_stock) > 0 && Number(r.stock_qty) <= Number(r.min_stock);
        return (
          <span className={low ? "font-semibold text-red-600" : "font-medium"}>
            {num(r.stock_qty)} {r.unit}
            {low && <span className="ml-1 text-[11px] font-normal">(mín. {num(r.min_stock)})</span>}
          </span>
        );
      },
    },
    { key: "active", label: "", hideBelow: "md", render: (r) => (!r.active ? <Badge>Inativo</Badge> : null) },
  ];

  const openMovement = (product, type) =>
    setMovement({ product_id: product.id, type, quantity: 1, unit_cost: product.cost_price, moved_at: todayISO(), supplier_id: type === "entrada" ? product.supplier_id : null });

  return (
    <div>
      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { value: "artigos", label: "Artigos e serviços" },
          { value: "movimentos", label: "Movimentos de stock" },
        ]}
      />
      {tab === "artigos" ? (
        <CrudPage
          key={`p${version}`}
          resource="products"
          title="Artigos e stock"
          description="Catálogo usado nos orçamentos e controlo de stock de materiais."
          singular="artigo"
          fields={productFields}
          defaults={{ type: "material", unit: "un", vat_rate: 23, active: true, unit_price: 0, cost_price: 0, min_stock: 0 }}
          columns={productColumns}
          filters={[
            { name: "type", label: "Todos os tipos", options: opts.productType },
            { name: "active", label: "Ativos e inativos", options: [{ value: "true", label: "Ativos" }, { value: "false", label: "Inativos" }] },
          ]}
          searchPlaceholder="Pesquisar nome, referência, categoria..."
          rowActions={(r) =>
            r.type === "material" && (
              <>
                <IconButton icon={PackagePlus} label="Entrada de stock" onClick={() => openMovement(r, "entrada")} />
                <IconButton icon={PackageMinus} label="Saída para obra" onClick={() => openMovement(r, "saida")} />
              </>
            )
          }
        />
      ) : (
        <CrudPage
          key={`m${version}`}
          resource="stock_movements"
          title="Movimentos de stock"
          description="Entradas de material, saídas para obras e ajustes de inventário. O stock é atualizado automaticamente."
          singular="movimento"
          fields={movementFields}
          defaults={{ type: "entrada", quantity: 1, moved_at: todayISO() }}
          columns={movementColumns}
          canEdit={false}
          dateRange
          filters={[{ name: "type", label: "Todos os tipos", options: opts.stockMovementType }]}
        />
      )}
      <RecordModal
        open={Boolean(movement)}
        onClose={() => setMovement(null)}
        resource="stock_movements"
        fields={movementFields}
        record={movement}
        title={movement?.type === "saida" ? "Saída de material para obra" : "Entrada de stock"}
        onSaved={() => setVersion((v) => v + 1)}
      />
    </div>
  );
}
