import { NextResponse } from "next/server";
import { DASHBOARD_SESSION_COOKIE, verifyDashboardSession } from "@/lib/dashboard-auth";

export async function middleware(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(DASHBOARD_SESSION_COOKIE)?.value;
  const isAuthenticated = await verifyDashboardSession(token);

  // APIs internas: sem sessão → 401 (as rotas voltam a verificar a sessão)
  if ((pathname.startsWith("/api/admin") || pathname.startsWith("/api/send")) && !isAuthenticated) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  if (pathname.startsWith("/dashboard") && !isAuthenticated) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (pathname === "/login" && isAuthenticated) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/login", "/api/admin/:path*", "/api/send/:path*"],
};
