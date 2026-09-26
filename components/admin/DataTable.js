"use client";

import clsx from "clsx";
import { useRouter } from "next/navigation";
import { EmptyState, ErrorState, Spinner } from "./ui";

/**
 * Tabela simples.
 * columns: [{ key, label, render?(row), className?, align?: "right", hideBelow?: "md"|"lg" }]
 */
export default function DataTable({ columns, rows, loading, error, onRetry, rowHref, onRowClick, empty, footer, minWidth = 720 }) {
  const router = useRouter();

  if (loading && !rows?.length) return <Spinner />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (!rows?.length) return empty || <EmptyState title="Sem registos" description="Ainda não existem dados para mostrar." />;

  const hide = (c) => (c.hideBelow === "md" ? "hidden md:table-cell" : c.hideBelow === "lg" ? "hidden lg:table-cell" : "");
  const clickable = Boolean(rowHref || onRowClick);

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm" style={{ minWidth }}>
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50/80 text-left">
            {columns.map((c) => (
              <th
                key={c.key}
                className={clsx(
                  "px-4 py-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500 first:pl-5 last:pr-5",
                  c.align === "right" && "text-right",
                  hide(c),
                  c.headClassName
                )}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className={clsx(loading && "opacity-60")}>
          {rows.map((row) => (
            <tr
              key={row.id}
              onClick={
                clickable
                  ? (e) => {
                      if (e.target.closest("a,button,input,select,label")) return;
                      if (onRowClick) onRowClick(row);
                      else router.push(rowHref(row));
                    }
                  : undefined
              }
              className={clsx("border-b border-slate-100 last:border-0", clickable && "cursor-pointer hover:bg-slate-50")}
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  className={clsx("px-4 py-3 align-middle text-slate-700 first:pl-5 last:pr-5", c.align === "right" && "text-right tabular-nums", hide(c), c.className)}
                >
                  {c.render ? c.render(row) : row[c.key] ?? "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
        {footer && <tfoot>{footer}</tfoot>}
      </table>
    </div>
  );
}
