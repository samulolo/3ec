import { NextResponse } from "next/server";
import {
  createDashboardSession,
  DASHBOARD_SESSION_COOKIE,
  isDashboardAuthConfigured,
} from "@/lib/dashboard-auth";
import { createAuthClient } from "@/lib/supabase";

export async function POST(request) {
  if (!isDashboardAuthConfigured()) {
    return NextResponse.json(
      { error: "Autenticação da dashboard não configurada. Defina DASHBOARD_AUTH_SECRET." },
      { status: 500 }
    );
  }

  const { email, password } = await request.json();

  if (!email || !password) {
    return NextResponse.json({ error: "Email e palavra-passe são obrigatórios." }, { status: 400 });
  }

  // Verificar credenciais no Supabase Auth
  const supabase = createAuthClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });

  if (error || !data?.user) {
    // Mensagem genérica para não revelar se o email existe ou não
    return NextResponse.json({ error: "Email ou palavra-passe inválidos." }, { status: 401 });
  }

  // Credenciais válidas — criar sessão local assinada com HMAC
  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: DASHBOARD_SESSION_COOKIE,
    value: await createDashboardSession(data.user.email),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return response;
}
