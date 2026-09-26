export const DASHBOARD_SESSION_COOKIE = "dashboard_session";

const encoder = new TextEncoder();

function base64UrlEncode(value) {
  const input = typeof value === "string" ? value : JSON.stringify(value);
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlDecode(value) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(Math.ceil(normalized.length / 4) * 4, "=");
  return atob(padded);
}

function getSigningSecret() {
  // Apenas DASHBOARD_AUTH_SECRET — credenciais de login são agora geridas pelo Supabase Auth
  return process.env.DASHBOARD_AUTH_SECRET || "";
}

/**
 * Autenticação da dashboard LIGADA só quando DASHBOARD_AUTH_ENABLED=true.
 * Desligada (por defeito): /dashboard e /api/admin ficam acessíveis sem login.
 * Para voltar a exigir login via Supabase Auth, defina DASHBOARD_AUTH_ENABLED=true.
 */
export function isDashboardAuthEnabled() {
  return process.env.DASHBOARD_AUTH_ENABLED === "true";
}

// Verifica se o segredo de sessão está configurado
export function isDashboardAuthConfigured() {
  return Boolean(getSigningSecret());
}

async function hmacSha256(value) {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(getSigningSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(value));
  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

// Cria token de sessão assinado com HMAC — email vem do Supabase Auth após login
export async function createDashboardSession(email) {
  const payload = base64UrlEncode({
    email,
    expiresAt: Date.now() + 1000 * 60 * 60 * 8,
  });
  const signature = await hmacSha256(payload);
  return `${payload}.${signature}`;
}

export async function verifyDashboardSession(token) {
  if (!isDashboardAuthEnabled()) return true;
  if (!token || !isDashboardAuthConfigured()) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expectedSignature = await hmacSha256(payload);

  // Comparação timing-safe para prevenir ataques de timing
  const sigBytes = encoder.encode(signature);
  const expBytes = encoder.encode(expectedSignature);
  if (sigBytes.length !== expBytes.length) return false;
  const sigKey = await crypto.subtle.importKey("raw", sigBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const expKey = await crypto.subtle.importKey("raw", expBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const [sigVerify, expVerify] = await Promise.all([
    crypto.subtle.sign("HMAC", sigKey, encoder.encode("verify")),
    crypto.subtle.sign("HMAC", expKey, encoder.encode("verify")),
  ]);
  const sigArr = new Uint8Array(sigVerify);
  const expArr = new Uint8Array(expVerify);
  let diff = 0;
  for (let i = 0; i < sigArr.length; i++) diff |= sigArr[i] ^ expArr[i];
  if (diff !== 0) return false;

  try {
    const session = JSON.parse(base64UrlDecode(payload));
    // Verifica apenas a validade temporal — o email foi validado pelo Supabase no momento do login
    return Boolean(session.email) && Number(session.expiresAt) > Date.now();
  } catch {
    return false;
  }
}
