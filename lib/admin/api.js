import { NextResponse } from "next/server";
import { DASHBOARD_SESSION_COOKIE, verifyDashboardSession } from "@/lib/dashboard-auth";
import { createServerClient } from "@/lib/supabase";

export function json(data, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(message, status = 400, extra = {}) {
  return NextResponse.json({ error: message, ...extra }, { status });
}

export async function isAuthenticated(request) {
  const token = request.cookies.get(DASHBOARD_SESSION_COOKIE)?.value;
  return verifyDashboardSession(token);
}

/**
 * Envolve um handler de API da dashboard:
 *  - exige sessão válida
 *  - injeta o cliente Supabase (service role)
 *  - converte exceções em respostas JSON
 */
export function adminRoute(handler) {
  return async (request, context = {}) => {
    try {
      if (!(await isAuthenticated(request))) return fail("Não autorizado.", 401);
      const db = createServerClient();
      return await handler({ request, params: context.params || {}, db });
    } catch (err) {
      console.error("Admin API error:", err);
      if (err?.status) return fail(err.message, err.status, err.extra);
      if (err?.message?.includes("Missing Supabase environment variables")) {
        return fail("Supabase não configurado. Verifique as variáveis de ambiente.", 500);
      }
      return fail("Erro interno do servidor.", 500);
    }
  };
}

export class HttpError extends Error {
  constructor(message, status = 400, extra) {
    super(message);
    this.status = status;
    this.extra = extra;
  }
}

/** Lança HttpError a partir de um erro do Supabase/PostgREST com mensagem legível. */
export function dbError(error, fallback = "Erro na base de dados.") {
  if (!error) return;
  console.error("Supabase error:", error);
  if (error.code === "23503") throw new HttpError("Registo em uso por outros dados — não pode ser apagado.", 409);
  if (error.code === "23505") throw new HttpError("Já existe um registo com esse valor único.", 409);
  if (error.code === "23514") throw new HttpError("Valor inválido para um dos campos.", 400);
  if (error.code === "PGRST116") throw new HttpError("Registo não encontrado.", 404);
  if (error.code === "42P01" || error.code === "PGRST205") {
    throw new HttpError("Tabela em falta. Execute a migração lib/migrations/002_gestao.sql no Supabase.", 500);
  }
  throw new HttpError(fallback, 500);
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError("Corpo do pedido inválido.", 400);
  }
}

export const round2 = (n) => Math.round((Number(n) || 0) * 100) / 100;
