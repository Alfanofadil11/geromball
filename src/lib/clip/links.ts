export type Platform = "tiktok" | "instagram" | "x" | "youtube";

export const PLATFORMS: Platform[] = ["tiktok", "instagram", "x", "youtube"];

export const PLATFORM_LABEL: Record<Platform, string> = {
  tiktok: "TikTok",
  instagram: "Instagram",
  x: "X",
  youtube: "YouTube",
};

export interface ParsedLink {
  platform: Platform;
  /** canonical form, used to stop the same clip being submitted twice */
  url: string;
  account: string | null;
  /** the platform's own id for the post (TikTok/X number, Instagram code, YouTube id); null for short links */
  videoId: string | null;
  /** a short link (vm.tiktok.com, youtu.be) that must be followed to find the real post */
  short: boolean;
}

const SHORT_TIKTOK = new Set(["vm.tiktok.com", "vt.tiktok.com"]);

/** Recognises a link to one post on a supported platform, or returns null. */
export function parseClipLink(raw: string): ParsedLink | null {
  let u: URL;
  try {
    u = new URL(raw.trim());
  } catch {
    return null;
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") return null;
  const host = u.hostname.toLowerCase().replace(/^(www|m|mobile)\./, "");
  const parts = u.pathname.split("/").filter(Boolean);

  if (SHORT_TIKTOK.has(host) && parts[0]) {
    return { platform: "tiktok", url: `https://${host}/${parts[0]}/`, account: null, videoId: null, short: true };
  }
  if (host === "tiktok.com") {
    // /@user/video/123 or /@user/photo/123
    const at = parts[0]?.startsWith("@") ? parts[0].slice(1) : null;
    const kind = parts[1];
    const id = parts[2];
    if (at && (kind === "video" || kind === "photo") && id && /^\d+$/.test(id)) {
      return { platform: "tiktok", url: `https://www.tiktok.com/@${at}/${kind}/${id}`, account: at.toLowerCase(), videoId: id, short: false };
    }
    return null;
  }
  if (host === "instagram.com") {
    // /reel/CODE, /p/CODE, /username/reel/CODE
    const i = parts.findIndex((p) => p === "reel" || p === "reels" || p === "p");
    const code = i >= 0 ? parts[i + 1] : null;
    if (code) {
      const kind = parts[i] === "p" ? "p" : "reel";
      return { platform: "instagram", url: `https://www.instagram.com/${kind}/${code}/`, account: i > 0 ? parts[0].toLowerCase() : null, videoId: code, short: false };
    }
    return null;
  }
  if (host === "x.com" || host === "twitter.com") {
    if (parts[1] === "status" && parts[2] && /^\d+$/.test(parts[2])) {
      return { platform: "x", url: `https://x.com/${parts[0]}/status/${parts[2]}`, account: parts[0].toLowerCase(), videoId: parts[2], short: false };
    }
    return null;
  }
  if (host === "youtube.com" && parts[0] === "shorts" && parts[1]) {
    return { platform: "youtube", url: `https://www.youtube.com/shorts/${parts[1]}`, account: null, videoId: parts[1], short: false };
  }
  if (host === "youtu.be" && parts[0]) {
    return { platform: "youtube", url: `https://www.youtube.com/shorts/${parts[0]}`, account: null, videoId: parts[0], short: false };
  }
  return null;
}

/** When a TikTok post was made, read from its id (the top 32 bits are the time in seconds); null for other platforms. */
export function tiktokPostedAt(link: Pick<ParsedLink, "platform" | "videoId">): Date | null {
  if (link.platform !== "tiktok" || !link.videoId || !/^\d{18,20}$/.test(link.videoId)) return null;
  return new Date(Number(BigInt(link.videoId) >> BigInt(32)) * 1000);
}

/** Follows a TikTok short link to the post it points at. */
export async function resolveShortLink(link: ParsedLink): Promise<ParsedLink | null> {
  if (!link.short) return link;
  try {
    const res = await fetch(link.url, { redirect: "manual", headers: { "user-agent": "Mozilla/5.0" } });
    const to = res.headers.get("location");
    if (!to) return null;
    const parsed = parseClipLink(new URL(to, link.url).toString());
    return parsed && !parsed.short ? parsed : null;
  } catch {
    return null;
  }
}
