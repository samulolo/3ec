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
  return (
    process.env.DASHBOARD_AUTH_SECRET ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    ""
  );
}

export function getDashboardCredentials() {
  return {
    username: process.env.DASHBOARD_USERNAME || "",
    password: process.env.DASHBOARD_PASSWORD || "",
  };
}

export function isDashboardAuthConfigured() {
  const { username, password } = getDashboardCredentials();
  return Boolean(username && password && getSigningSecret());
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

export async function createDashboardSession(username) {
  const payload = base64UrlEncode({
    username,
    expiresAt: Date.now() + 1000 * 60 * 60 * 8,
  });
  const signature = await hmacSha256(payload);
  return `${payload}.${signature}`;
}

export async function verifyDashboardSession(token) {
  if (!token || !isDashboardAuthConfigured()) return false;

  const [payload, signature] = token.split(".");
  if (!payload || !signature) return false;

  const expectedSignature = await hmacSha256(payload);
  if (signature !== expectedSignature) return false;

  try {
    const session = JSON.parse(base64UrlDecode(payload));
    const { username } = getDashboardCredentials();
    return session.username === username && Number(session.expiresAt) > Date.now();
  } catch {
    return false;
  }
}
