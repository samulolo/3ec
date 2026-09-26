import { adminRoute, json, readJson } from "@/lib/admin/api";
import { saveQuote } from "@/lib/admin/quotes";
import { GET as genericList } from "../[resource]/route";

export const dynamic = "force-dynamic";

// Esta rota estática tem prioridade sobre /api/admin/[resource]; a listagem reutiliza a genérica.
export function GET(request) {
  return genericList(request, { params: { resource: "quotes" } });
}

export const POST = adminRoute(async ({ request, db }) => {
  const body = await readJson(request);
  const quote = await saveQuote(db, body);
  return json({ data: quote }, 201);
});
