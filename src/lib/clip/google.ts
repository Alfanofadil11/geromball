import "server-only";
import { createPublicKey, verify, type JsonWebKey } from "node:crypto";

// "Lanjut dengan Google": the browser gets a signed ID token from Google, and we check that
// signature here. Only the public client id is needed, no client secret.
// https://developers.google.com/identity/gsi/web/guides/verify-google-id-token

export interface GoogleUser {
  sub: string;
  email: string;
  name: string;
}

/** Public OAuth client id; null until GOOGLE_CLIENT_ID is set. */
export function googleClientId(): string | null {
  return process.env.GOOGLE_CLIENT_ID?.trim() || null;
}

function decode(part: string): Record<string, unknown> {
  return JSON.parse(Buffer.from(part, "base64url").toString("utf8"));
}

/** The verified Google user, or null when the token is forged, expired, for another app, or not a Gmail address. */
export async function verifyGoogleToken(token: string, clientId: string, now = Date.now()): Promise<GoogleUser | null> {
  const [head, body, sig, extra] = token.split(".");
  if (!head || !body || !sig || extra !== undefined) return null;
  let header: Record<string, unknown>, claims: Record<string, unknown>;
  try {
    header = decode(head);
    claims = decode(body);
  } catch {
    return null;
  }
  if (header.alg !== "RS256") return null;

  const res = await fetch("https://www.googleapis.com/oauth2/v3/certs", { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`Google certs: HTTP ${res.status}`);
  const { keys } = (await res.json()) as { keys: (JsonWebKey & { kid?: string })[] };
  const jwk = keys.find((k) => k.kid === header.kid);
  if (!jwk) return null;
  const key = createPublicKey({ key: jwk, format: "jwk" });
  if (!verify("RSA-SHA256", Buffer.from(`${head}.${body}`), key, Buffer.from(sig, "base64url"))) return null;

  if (claims.aud !== clientId) return null;
  if (claims.iss !== "https://accounts.google.com" && claims.iss !== "accounts.google.com") return null;
  if (typeof claims.exp !== "number" || claims.exp * 1000 < now) return null;
  if (typeof claims.sub !== "string" || typeof claims.email !== "string" || claims.email_verified !== true) return null;
  // Google only vouches for the current owner of Gmail addresses, so only those are accepted.
  const email = claims.email.toLowerCase();
  if (!email.endsWith("@gmail.com")) return null;
  return { sub: claims.sub, email, name: typeof claims.name === "string" ? claims.name : "" };
}
