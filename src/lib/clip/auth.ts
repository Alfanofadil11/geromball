import "server-only";
import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/dashboard/db";
import type { GoogleUser } from "./google";

// Clippers sign in with email + password or with Google (see google.ts). A typed-in address proves
// nothing, so it stays unverified until Google confirms it, and an unverified clipper is not paid.
// The session is a signed, expiring cookie that carries the clipper id; it is separate from the
// internal dashboard's password cookie.
export const CLIP_COOKIE = "gb_clip";
const DAYS = 30;

function secret(): string {
  const s = process.env.DASHBOARD_SECRET;
  if (!s || s.length < 32) throw new Error("DASHBOARD_SECRET must be set (32+ characters)");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`clip:${payload}`).digest("base64url");
}

export function makeClipSession(clipperId: number, now = Date.now()): string {
  const payload = `${clipperId}.${now + DAYS * 86_400_000}`;
  return `${payload}.${sign(payload)}`;
}

export function readClipSession(value: string | undefined, now = Date.now()): { id: number; issuedAt: number } | null {
  if (!value) return null;
  const [id, expires, mac] = value.split(".");
  if (!id || !expires || !mac || Number(expires) < now) return null;
  const expected = Buffer.from(sign(`${id}.${expires}`));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return { id: Number(id), issuedAt: Number(expires) - DAYS * 86_400_000 };
}

export async function setClipSession(clipperId: number) {
  (await cookies()).set(CLIP_COOKIE, makeClipSession(clipperId), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function clearClipSession() {
  (await cookies()).delete({ name: CLIP_COOKIE, path: "/" });
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16);
  const hash = scryptSync(password, salt, 32);
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

/** False for an account without a password (it signs in with Google). */
export function checkPassword(password: string, stored: string | null): boolean {
  const [scheme, salt, hash] = (stored ?? "").split("$");
  if (scheme !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const given = scryptSync(password, Buffer.from(salt, "base64url"), expected.length);
  return timingSafeEqual(expected, given);
}

// Between "Lanjut dengan Google" and the name + WhatsApp step, the verified Google user waits in a
// short-lived signed cookie. Nothing is stored in the database until the form is sent.
const PENDING_COOKIE = "gb_clip_new";
const PENDING_MINUTES = 30;

export async function setPendingSignUp(user: GoogleUser) {
  const body = Buffer.from(JSON.stringify({ ...user, exp: Date.now() + PENDING_MINUTES * 60_000 })).toString("base64url");
  (await cookies()).set(PENDING_COOKIE, `${body}.${sign(`signup:${body}`)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: PENDING_MINUTES * 60,
  });
}

export async function pendingSignUp(): Promise<GoogleUser | null> {
  const [body, mac] = ((await cookies()).get(PENDING_COOKIE)?.value ?? "").split(".");
  if (!body || !mac) return null;
  const expected = Buffer.from(sign(`signup:${body}`));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  const { exp, sub, email, name } = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
  return exp > Date.now() ? { sub, email, name } : null;
}

export async function clearPendingSignUp() {
  (await cookies()).delete({ name: PENDING_COOKIE, path: "/" });
}

export interface Clipper {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  payout_method: string | null;
  payout_account: string | null;
  kind: "community" | "internal";
  status: "active" | "blocked";
  created_at: string;
  /** set once Google confirmed the address; without it the clipper can submit but is not paid */
  email_verified_at: string | null;
}

export const CLIPPER_COLUMNS = "id,name,email,phone,payout_method,payout_account,kind,status,created_at,email_verified_at";

/** The signed-in clipper, or null. */
export async function currentClipper(): Promise<Clipper | null> {
  const session = readClipSession((await cookies()).get(CLIP_COOKIE)?.value);
  if (!session) return null;
  const { data } = await db().from("clip_clippers").select(CLIPPER_COLUMNS).eq("id", session.id).maybeSingle();
  if (!data || data.status !== "active") return null;
  // Sessions from before the address was proven may belong to someone who only typed it in.
  if (data.email_verified_at && session.issuedAt < Date.parse(data.email_verified_at)) return null;
  return data as Clipper;
}

/** Call at the top of every clipper page and Server Function. */
export async function requireClipper(): Promise<Clipper> {
  const c = await currentClipper();
  if (!c) redirect("/clip/masuk");
  return c;
}
