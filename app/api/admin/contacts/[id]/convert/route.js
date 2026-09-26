import { adminRoute, dbError, fail, json } from "@/lib/admin/api";
import { isUuid } from "@/lib/admin/resources";
import { CUSTOMER_STATUS } from "@/lib/customer-model";

export const dynamic = "force-dynamic";

// Converte um pedido de contacto em cliente (reaproveita cliente existente com o mesmo email).
export const POST = adminRoute(async ({ params, db }) => {
  if (!isUuid(params.id)) return fail("ID inválido.", 400);
  const { data: contact, error } = await db.from("contacts").select("*").eq("id", params.id).single();
  dbError(error, "Pedido não encontrado.");

  if (contact.client_id) return json({ data: { client_id: contact.client_id }, existing: true });

  let clientId = null;
  if (contact.email) {
    const { data: found } = await db.from("clients").select("id").ilike("email", contact.email).limit(1).maybeSingle();
    clientId = found?.id || null;
  }
  if (!clientId) {
    const { data: created, error: insertError } = await db
      .from("clients")
      .insert([{ name: contact.name, email: contact.email, phone: contact.phone, notes: contact.message ? `Pedido inicial: ${contact.message}` : null }])
      .select("id")
      .single();
    dbError(insertError, "Erro ao criar cliente.");
    clientId = created.id;
  }

  const patch = { client_id: clientId };
  if (contact.status === CUSTOMER_STATUS.NEW) patch.status = CUSTOMER_STATUS.CONTACTING;
  const { error: updateError } = await db.from("contacts").update(patch).eq("id", contact.id);
  dbError(updateError, "Erro ao ligar pedido ao cliente.");

  return json({ data: { client_id: clientId } }, 201);
});
