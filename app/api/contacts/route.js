import { NextResponse } from "next/server";
import { DASHBOARD_SESSION_COOKIE, verifyDashboardSession } from "@/lib/dashboard-auth";
import { createServerClient } from "@/lib/supabase";

const VALID_STATUSES = new Set(["novo", "em_contacto", "orcamento_enviado", "fechado", "cancelado"]);

function apiErrorMessage(error) {
  if (error?.message?.includes("Missing Supabase environment variables")) {
    return "Supabase não configurado. Verifique as variáveis de ambiente.";
  }
  return "Erro interno do servidor.";
}

function cleanText(value) {
  return typeof value === "string" ? value.trim() : "";
}

async function requireDashboardAuth(request) {
  const token = request.cookies.get(DASHBOARD_SESSION_COOKIE)?.value;
  if (await verifyDashboardSession(token)) return null;
  return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const name = cleanText(body.name);
    const email = cleanText(body.email).toLowerCase();
    const phone = cleanText(body.phone) || null;
    const service = cleanText(body.service) || null;
    const message = cleanText(body.message);

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Campos obrigatórios em falta: nome, email e mensagem." },
        { status: 400 }
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Email inválido." }, { status: 400 });
    }

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("contacts")
      .insert([{ name, email, phone, service, message, status: "novo" }])
      .select()
      .single();

    if (error) {
      console.error("Supabase insert error:", error);
      return NextResponse.json({ error: "Erro ao guardar contacto." }, { status: 500 });
    }

    return NextResponse.json({ success: true, data }, { status: 201 });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ error: apiErrorMessage(err) }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const authError = await requireDashboardAuth(request);
    if (authError) return authError;

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Erro ao obter contactos." }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ error: apiErrorMessage(err) }, { status: 500 });
  }
}

export async function PATCH(request) {
  try {
    const authError = await requireDashboardAuth(request);
    if (authError) return authError;

    const body = await request.json();
    const { id, status } = body;

    if (!id || !status) {
      return NextResponse.json({ error: "ID e status são obrigatórios." }, { status: 400 });
    }

    if (!VALID_STATUSES.has(status)) {
      return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
    }

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("contacts")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: "Erro ao atualizar contacto." }, { status: 500 });
    }

    return NextResponse.json({ success: true, data });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ error: apiErrorMessage(err) }, { status: 500 });
  }
}
