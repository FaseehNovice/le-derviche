/**
 * Admin session: one password (ADMIN_PASSWORD env var) and a signed, httpOnly cookie.
 * Uses Web Crypto only, so it works in middleware (edge) and in server actions (node).
 * Changing ADMIN_PASSWORD logs every session out.
 */
export const SESSION_COOKIE = "ld_admin";
export const SESSION_DAYS = 7;

const enc = new TextEncoder();

async function key(): Promise<CryptoKey | null> {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  const secret = `${process.env.ADMIN_SECRET ?? ""}:${password}:le-derviche-admin`;
  return crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

const toHex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
const fromHex = (hex: string) => new Uint8Array((hex.match(/.{2}/g) ?? []).map((h) => parseInt(h, 16)));

export async function createSessionToken(): Promise<string | null> {
  const k = await key();
  if (!k) return null;
  const expires = Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000;
  const sig = await crypto.subtle.sign("HMAC", k, enc.encode(String(expires)));
  return `${expires}.${toHex(sig)}`;
}

export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const [expires, sig] = token.split(".");
  if (!expires || !sig || !/^\d+$/.test(expires) || Number(expires) < Date.now()) return false;
  const k = await key();
  if (!k) return false;
  return crypto.subtle.verify("HMAC", k, fromHex(sig), enc.encode(expires));
}

/** Constant-time password check (compares HMACs of both values). */
export async function checkPassword(input: string): Promise<boolean> {
  const password = process.env.ADMIN_PASSWORD;
  const k = await key();
  if (!password || !k) return false;
  const [a, b] = await Promise.all([
    crypto.subtle.sign("HMAC", k, enc.encode(input)),
    crypto.subtle.sign("HMAC", k, enc.encode(password)),
  ]);
  const x = new Uint8Array(a), y = new Uint8Array(b);
  let diff = x.length ^ y.length;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

export const adminConfigured = () => !!process.env.ADMIN_PASSWORD;
