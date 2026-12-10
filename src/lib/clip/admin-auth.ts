import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

// Admin side of Clip Rewards, separate from the internal dashboard: its own cookie and its own
// password (CLIP_ADMIN_PASSWORD). Until that is set, the dashboard password is accepted.
export const CLIP_ADMIN_COOKIE = "gb_clip_admin";
const DAYS = 30;

function secret(): string {
  const s = process.env.DASHBOARD_SECRET;
  if (!s || s.length < 32) throw new Error("DASHBOARD_SECRET must be set (32+ characters)");
  return s;
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(`clip-admin:${payload}`).digest("base64url");
}

export function adminPasswordMatches(input: string): boolean {
  const real = process.env.CLIP_ADMIN_PASSWORD || process.env.DASHBOARD_PASSWORD;
  if (!real) return false;
  const a = createHmac("sha256", "pw").update(input).digest();
  const b = createHmac("sha256", "pw").update(real).digest();
  return timingSafeEqual(a, b);
}

export async function setAdminSession() {
  const expires = String(Date.now() + DAYS * 86_400_000);
  (await cookies()).set(CLIP_ADMIN_COOKIE, `${expires}.${sign(expires)}`, {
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
  const expected = Buffer.from(sign(expires));
  const given = Buffer.from(mac);
  return expected.length === given.length && timingSafeEqual(expected, given);
}

/** Call at the top of every Clip Rewards admin page and Server Function. */
export async function requireClipAdmin(): Promise<void> {
  if (!(await isClipAdmin())) redirect("/clip/admin/masuk");
}
