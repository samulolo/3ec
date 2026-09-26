import { NextResponse } from "next/server";
import { DASHBOARD_SESSION_COOKIE, verifyDashboardSession } from "@/lib/dashboard-auth";
import { createServerClient } from "@/lib/supabase";
import { CUSTOMER_STATUS, CUSTOMER_STATUS_VALUES, toContactInsert, validateCustomerForm } from "./client-model";

const VALID_STATUSES = new Set(CUSTOMER_STATUS_VALUES);

function apiErrorMessage(error) {
  if (error?.message?.includes("Missing Supabase environment variables")) {
    return "Supabase não configurado. Verifique as variáveis de ambiente.";
  }
  return "Erro interno do servidor.";
}

async function requireDashboardAuth(request) {
  const token = request.cookies.get(DASHBOARD_SESSION_COOKIE)?.value;
  if (await verifyDashboardSession(token)) return null;
  return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
}

export async function POST(request) {
  try {
    const body = await request.json();
    const validation = validateCustomerForm(body);

    if (!validation.valid) {
      return NextResponse.json({ error: "Dados inválidos.", fields: validation.errors }, { status: 400 });
    }

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("contacts")
      .insert([toContactInsert(validation.customer)])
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
    const { id, status, notes } = body;

    if (!id || (status === undefined && notes === undefined)) {
      return NextResponse.json({ error: "ID e estado ou notas são obrigatórios." }, { status: 400 });
    }

    const patch = {};
    if (status !== undefined) {
      if (!VALID_STATUSES.has(status)) {
        return NextResponse.json({ error: "Estado inválido." }, { status: 400 });
      }
      patch.status = status;
      patch.quote_sent = [CUSTOMER_STATUS.QUOTE_SENT, CUSTOMER_STATUS.CLOSED].includes(status);
    }
    if (notes !== undefined) patch.notes = typeof notes === "string" ? notes.trim() || null : null;

    const supabase = createServerClient();

    const { data, error } = await supabase
      .from("contacts")
      .update(patch)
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

export async function DELETE(request) {
  try {
    const authError = await requireDashboardAuth(request);
    if (authError) return authError;

    const id = new URL(request.url).searchParams.get("id");
    if (!id) return NextResponse.json({ error: "ID obrigatório." }, { status: 400 });

    const supabase = createServerClient();
    const { error } = await supabase.from("contacts").delete().eq("id", id);
    if (error) {
      return NextResponse.json({ error: "Erro ao apagar contacto." }, { status: 500 });
    }
    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("API error:", err);
    return NextResponse.json({ error: apiErrorMessage(err) }, { status: 500 });
  }
}
