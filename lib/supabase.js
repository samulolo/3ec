import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

function assertSupabaseConfig(key, label) {
  if (!supabaseUrl || !key) {
    throw new Error(`Missing Supabase environment variables for ${label}.`);
  }
}

export function createBrowserSupabaseClient() {
  assertSupabaseConfig(supabasePublishableKey, "browser client");
  return createClient(supabaseUrl, supabasePublishableKey);
}

// Server-side client with service role key (bypasses RLS) — para operações de dados
export function createServerClient() {
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  assertSupabaseConfig(serviceKey, "server client");
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
    // O Next.js 14 guarda em cache os fetch GET no servidor; os dados da gestão têm de vir sempre frescos.
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

// Client para verificar credenciais de login via Supabase Auth
// Usa a publishable key (não a service role) — apenas operações de autenticação
export function createAuthClient() {
  assertSupabaseConfig(supabasePublishableKey, "auth client");
  return createClient(supabaseUrl, supabasePublishableKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
}
