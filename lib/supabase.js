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

// Server-side client with service role key (bypasses RLS)
export function createServerClient() {
  const serviceKey = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  assertSupabaseConfig(serviceKey, "server client");
  return createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
}
