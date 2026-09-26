import { adminRoute, dbError, fail, json, readJson } from "@/lib/admin/api";
import { RESOURCES, isUuid, sanitize } from "@/lib/admin/resources";

export const dynamic = "force-dynamic";

function resolve(params) {
  const resource = Object.prototype.hasOwnProperty.call(RESOURCES, params.resource) ? RESOURCES[params.resource] : null;
  if (!resource) return { error: fail("Recurso desconhecido.", 404) };
  if (!isUuid(params.id)) return { error: fail("ID inválido.", 400) };
  return { resource };
}

export const GET = adminRoute(async ({ params, db }) => {
  const { resource, error: err } = resolve(params);
  if (err) return err;
  const { data, error } = await db.from(resource.table).select(resource.select || "*").eq("id", params.id).single();
  dbError(error, "Erro ao obter registo.");
  return json({ data });
});

export const PATCH = adminRoute(async ({ request, params, db }) => {
  const { resource, error: err } = resolve(params);
  if (err) return err;
  if (resource.readOnly || resource.immutable) return fail("Este registo não pode ser editado.", 405);

  const body = await readJson(request);
  const { data, errors, valid } = sanitize(resource, body, { partial: true });
  if (!valid) return fail("Dados inválidos.", 400, { fields: errors });
  if (!Object.keys(data).length) return fail("Nada para atualizar.", 400);

  const { data: row, error } = await db
    .from(resource.table)
    .update(data)
    .eq("id", params.id)
    .select(resource.select || "*")
    .single();
  dbError(error, "Erro ao atualizar registo.");
  return json({ data: row });
});

export const DELETE = adminRoute(async ({ params, db }) => {
  const { resource, error: err } = resolve(params);
  if (err) return err;
  if (resource.table === "job_financials") return fail("Operação não suportada.", 405);

  const { error } = await db.from(resource.table).delete().eq("id", params.id);
  dbError(error, "Erro ao apagar registo.");
  return json({ success: true });
});
