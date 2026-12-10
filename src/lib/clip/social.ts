import { randomBytes } from "node:crypto";
import type { Platform } from "./links";

/**
 * Free, best-effort reads of public social pages for anti-fraud:
 * - a TikTok/Instagram bio, to prove a clipper owns an account (they put a code in it);
 * - who really posted a TikTok video (a TikTok link works with any @name in front of the id).
 * Platforms sometimes block server requests; every function returns null when it cannot tell,
 * and callers fall back to an admin check or to the daily yt-dlp run.
 */

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

/** Platforms where the bio can be checked automatically. */
export const BIO_CHECK: Platform[] = ["tiktok", "instagram"];

/** A short code to paste in the bio, e.g. GRB-7K2Q9. No 0/O/1/I so it is easy to copy. */
export function newVerifyCode(): string {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = randomBytes(5);
  return "GRB-" + Array.from(bytes, (b) => abc[b % abc.length]).join("");
}

/** "@Nama.Akun", "tiktok.com/@nama.akun" or "instagram.com/nama_akun/" → "nama.akun"; null if not a handle. */
export function normalizeHandle(raw: string): string | null {
  let h = raw.trim();
  try {
    if (/^https?:\/\//i.test(h) || /\.(com|net)\//i.test(h)) {
      const u = new URL(/^https?:/i.test(h) ? h : `https://${h}`);
      h = u.pathname.split("/").filter(Boolean)[0] ?? "";
    }
  } catch {
    return null;
  }
  h = h.replace(/^@/, "").toLowerCase();
  return /^[a-z0-9._]{2,30}$/.test(h) ? h : null;
}

async function get(url: string, headers: Record<string, string> = {}): Promise<string | null> {
  try {
    const res = await fetch(url, {
      headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9", ...headers },
      cache: "no-store",
      signal: AbortSignal.timeout(10_000),
    });
    return res.ok ? await res.text() : null;
  } catch {
    return null;
  }
}

/** The JSON string value of `"key":"…"` after `from`, unescaped. */
function jsonString(html: string, key: string, from = 0): string | null {
  const re = new RegExp(`"${key}":("(?:[^"\\\\]|\\\\.)*")`, "g");
  re.lastIndex = from;
  const m = re.exec(html);
  if (!m) return null;
  try {
    return JSON.parse(m[1]) as string;
  } catch {
    return null;
  }
}

async function tiktokBio(handle: string): Promise<string | null> {
  // the creator embed page carries the profile, bio included, without the bot wall of the profile page
  const embed = `https://www.tiktok.com/embed/@${handle}`;
  for (const url of [embed, embed, `https://www.tiktok.com/@${handle}`]) {
    const html = await get(url);
    if (!html) continue;
    const at = html.indexOf(`"uniqueId":"${handle}"`);
    if (at < 0) continue;
    const bio = jsonString(html, "signature", at);
    if (bio !== null) return bio;
  }
  return null;
}

async function instagramBio(handle: string): Promise<string | null> {
  const body = await get(`https://www.instagram.com/api/v1/users/web_profile_info/?username=${handle}`, {
    "x-ig-app-id": "936619743392459",
  });
  if (!body) return null;
  try {
    const bio = (JSON.parse(body) as { data?: { user?: { biography?: string } } }).data?.user?.biography;
    return typeof bio === "string" ? bio : null;
  } catch {
    return null;
  }
}

/** Reads the public bio of an account; null when the platform could not be read. */
export async function readBio(platform: Platform, handle: string): Promise<string | null> {
  if (platform === "tiktok") return tiktokBio(handle);
  if (platform === "instagram") return instagramBio(handle);
  return null;
}

/** The @name that really posted a TikTok video, or null when TikTok could not be read. */
export async function tiktokOwner(videoId: string): Promise<string | null> {
  // TikTok sometimes serves a challenge page instead; one retry is usually enough
  for (let attempt = 0; attempt < 2; attempt++) {
    const html = await get(`https://www.tiktok.com/@_/video/${videoId}`);
    const at = html ? html.indexOf('"author":{') : -1;
    const owner = html && at >= 0 ? jsonString(html, "uniqueId", at) : null;
    if (owner) return owner.toLowerCase();
  }
  return null;
}
