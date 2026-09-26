import { adminRoute, dbError, fail, json, readJson } from "@/lib/admin/api";
import { RESOURCES, isUuid, sanitize } from "@/lib/admin/resources";

export const dynamic = "force-dynamic";

function getResource(name) {
  return Object.prototype.hasOwnProperty.call(RESOURCES, name) ? RESOURCES[name] : null;
}

const COLUMN_RE = /^[a-z_]+$/;

export const GET = adminRoute(async ({ request, params, db }) => {
  const resource = getResource(params.resource);
  if (!resource) return fail("Recurso desconhecido.", 404);

  const url = new URL(request.url);
  const sp = url.searchParams;

  // Colunas: ?fields=id,name (leve, para selects) ou o select por defeito
  const fieldsParam = sp.get("fields");
  const columns =
    fieldsParam && fieldsParam.split(",").every((c) => COLUMN_RE.test(c)) ? fieldsParam : resource.select || "*";

  let query = db.from(resource.table).select(columns, { count: "exact" });

  // Pesquisa textual
  const q = (sp.get("q") || "").replace(/[,()*%\\]/g, " ").trim();
  if (q && resource.search?.length) {
    query = query.or(resource.search.map((col) => `${col}.ilike.*${q}*`).join(","));
  }

  // Filtros exatos permitidos
  for (const key of resource.filters || []) {
    const value = sp.get(key);
    if (value === null || value === "") continue;
    if (key.endsWith("_id")) {
      if (value === "none") query = query.is(key, null);
      else if (isUuid(value)) query = query.eq(key, value);
    } else if (value === "true" || value === "false") {
      query = query.eq(key, value === "true");
    } else if (value.includes("|")) {
      query = query.in(key, value.split("|"));
    } else {
      query = query.eq(key, value);
    }
  }

  // Intervalo de datas
  if (resource.dateField) {
    const from = sp.get("from");
    const to = sp.get("to");
    if (from) query = query.gte(resource.dateField, from);
    if (to) query = query.lte(resource.dateField, to);
  }

  // Ordenação
  const sort = sp.get("sort");
  const [defaultCol, defaultAsc] = resource.order || ["created_at", false];
  const sortCol = sort && COLUMN_RE.test(sort) ? sort : defaultCol;
  const asc = sp.has("dir") ? sp.get("dir") === "asc" : sort ? true : defaultAsc;
  query = query.order(sortCol, { ascending: asc, nullsFirst: false });

  const limit = Math.min(Math.max(Number(sp.get("limit")) || 500, 1), 2000);
  const offset = Math.max(Number(sp.get("offset")) || 0, 0);
  query = query.range(offset, offset + limit - 1);

  const { data, error, count } = await query;
  dbError(error, "Erro ao obter registos.");
  return json({ data: data ?? [], count: count ?? 0 });
});

export const POST = adminRoute(async ({ request, params, db }) => {
  const resource = getResource(params.resource);
  if (!resource) return fail("Recurso desconhecido.", 404);
  if (resource.readOnly) return fail("Operação não suportada neste recurso.", 405);

  const body = await readJson(request);
  const { data, errors, valid } = sanitize(resource, body);
  if (!valid) return fail("Dados inválidos.", 400, { fields: errors });

  const { data: row, error } = await db.from(resource.table).insert([data]).select(resource.select || "*").single();
  dbError(error, "Erro ao criar registo.");
  return json({ data: row }, 201);
});
