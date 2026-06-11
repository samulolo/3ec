import { NextResponse } from "next/server";
import {
  createDashboardSession,
  DASHBOARD_SESSION_COOKIE,
  getDashboardCredentials,
  isDashboardAuthConfigured,
} from "@/lib/dashboard-auth";

export async function POST(request) {
  const { username, password } = await request.json();

  if (!isDashboardAuthConfigured()) {
    return NextResponse.json(
      { error: "Autenticação da dashboard não configurada." },
      { status: 500 }
    );
  }

  const credentials = getDashboardCredentials();
  const isValid =
    String(username || "").trim() === credentials.username &&
    String(password || "") === credentials.password;

  if (!isValid) {
    return NextResponse.json({ error: "Login ou palavra-passe inválidos." }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set({
    name: DASHBOARD_SESSION_COOKIE,
    value: await createDashboardSession(credentials.username),
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 8,
  });

  return response;
}
