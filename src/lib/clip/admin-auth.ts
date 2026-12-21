import "server-only";
import { createHmac, randomBytes, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/dashboard/db";

// Admin side of Geromball Rewards, separate from the internal dashboard: its own cookie and its own
// password. The password is changed in the app (/clip/admin/password) or, without the old one, on
// a machine holding the Supabase key (`npm run clip:password`), and stored hashed in
// clip_admin_settings. Until it has been set there, CLIP_ADMIN_PASSWORD (or the dashboard
// password) is accepted. A session cookie is signed with the current password's fingerprint, so
// changing the password signs every other device out.
export const CLIP_ADMIN_COOKIE = "gb_clip_admin";
export const MIN_PASSWORD = 10;
const DAYS = 30;
const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;

function secret(): string {
  const s = process.env.DASHBOARD_SECRET;
  if (!s || s.length < 32) throw new Error("DASHBOARD_SECRET must be set (32+ characters)");
  return s;
}

function envPassword(): string | undefined {
  return process.env.CLIP_ADMIN_PASSWORD || process.env.DASHBOARD_PASSWORD;
}

async function storedHash(): Promise<string | null> {
  const { data, error } = await db().from("clip_admin_settings").select("password_hash").eq("id", 1).maybeSingle();
  if (error) throw error;
  return data?.password_hash || null;
}

/** Changes whenever the password changes; never reveals it. */
function fingerprint(hash: string | null): string {
  return hash ?? createHmac("sha256", "pw").update(envPassword() ?? "").digest("base64url");
}

function sign(payload: string, hash: string | null): string {
  return createHmac("sha256", secret()).update(`clip-admin:${fingerprint(hash)}:${payload}`).digest("base64url");
}

async function hashPassword(pw: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(pw, salt, 32);
  return `scrypt$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

async function hashMatches(pw: string, stored: string): Promise<boolean> {
  const [kind, salt, hash] = stored.split("$");
  if (kind !== "scrypt" || !salt || !hash) return false;
  const expected = Buffer.from(hash, "base64url");
  const given = await scrypt(pw, Buffer.from(salt, "base64url"), expected.length);
  return timingSafeEqual(expected, given);
}

function envMatches(input: string): boolean {
  const real = envPassword();
  if (!real) return false;
  const a = createHmac("sha256", "pw").update(input).digest();
  const b = createHmac("sha256", "pw").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function adminPasswordMatches(input: string): Promise<boolean> {
  const hash = await storedHash();
  return hash ? hashMatches(input, hash) : envMatches(input);
}

/** Store a new password. Every other device is signed out: their cookies carry the old fingerprint. */
export async function changeAdminPassword(next: string): Promise<void> {
  const { error } = await db().from("clip_admin_settings").upsert({
    id: 1,
    password_hash: await hashPassword(next),
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

export async function setAdminSession() {
  const expires = String(Date.now() + DAYS * 86_400_000);
  const mac = sign(expires, await storedHash());
  (await cookies()).set(CLIP_ADMIN_COOKIE, `${expires}.${mac}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/clip/admin",
    maxAge: DAYS * 86400,
  });
}

export async function clearAdminSession() {
  (await cookies()).delete({ name: CLIP_ADMIN_COOKIE, path: "/clip/admin" });
}

export async function isClipAdmin(): Promise<boolean> {
  const value = (await cookies()).get(CLIP_ADMIN_COOKIE)?.value;
  if (!value) return false;
  const [expires, mac] = value.split(".");
  if (!expires || !mac || Number(expires) < Date.now()) return false;
  const expected = Buffer.from(sign(expires, await storedHash()));
  const given = Buffer.from(mac);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Call at the top of every Geromball Rewards admin page and Server Function. */
export async function requireClipAdmin(): Promise<void> {
  if (!(await isClipAdmin())) redirect("/clip/admin/masuk");
}
