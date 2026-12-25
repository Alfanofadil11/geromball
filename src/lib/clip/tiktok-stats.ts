// Reads one public TikTok video's numbers from its web page, no login and no API key.

export interface TikTokStats {
  views: number;
  likes: number | null;
  comments: number | null;
  /** yyyy-mm-dd, Jakarta time */
  posted_at: string | null;
  owner: string | null;
}

export type TikTokRead =
  | { ok: true; stats: TikTokStats }
  /**
   * hidden: TikTok answered that this video is private or gone.
   * region: the video is public, but TikTok does not show it in the country this server is in.
   * unreadable: TikTok blocked us or sent a challenge page.
   */
  | { ok: false; reason: "hidden" | "region" | "unreadable"; detail: string };

const CROSS_BORDER = 10231; // "cross_border_violation"

const UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

export function jakartaDay(d: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(d);
}

const count = (v: unknown): number | null => {
  const n = typeof v === "string" || typeof v === "number" ? Number(v) : NaN;
  return Number.isFinite(n) && n >= 0 ? n : null;
};

export function parseTikTokPage(html: string, videoId: string): TikTokRead {
  const m = /<script id="__UNIVERSAL_DATA_FOR_REHYDRATION__"[^>]*>([\s\S]*?)<\/script>/.exec(html);
  if (!m) return { ok: false, reason: "unreadable", detail: "halaman tanpa data (TikTok membatasi)" };
  let detail;
  try {
    detail = JSON.parse(m[1])?.__DEFAULT_SCOPE__?.["webapp.video-detail"];
  } catch {
    return { ok: false, reason: "unreadable", detail: "data halaman rusak" };
  }
  if (!detail) return { ok: false, reason: "unreadable", detail: "data video tidak ada di halaman" };
  if (detail.statusCode === CROSS_BORDER) return { ok: false, reason: "region", detail: "hanya terbuka di negara tertentu" };
  if (detail.statusCode) return { ok: false, reason: "hidden", detail: `TikTok status ${detail.statusCode}` };
  const item = detail.itemInfo?.itemStruct;
  const views = count(item?.statsV2?.playCount) ?? count(item?.stats?.playCount);
  if (!item || String(item.id) !== videoId || views === null) return { ok: false, reason: "unreadable", detail: "views tidak ada di data" };
  const created = count(item.createTime);
  return {
    ok: true,
    stats: {
      views,
      likes: count(item.statsV2?.diggCount) ?? count(item.stats?.diggCount),
      comments: count(item.statsV2?.commentCount) ?? count(item.stats?.commentCount),
      posted_at: created ? jakartaDay(new Date(created * 1000)) : null,
      owner: typeof item.author?.uniqueId === "string" ? item.author.uniqueId.toLowerCase() : null,
    },
  };
}

export async function readTikTok(videoId: string): Promise<TikTokRead> {
  let last: TikTokRead = { ok: false, reason: "unreadable", detail: "tidak ada jawaban" };
  for (let attempt = 0; attempt < 2; attempt++) {
    if (attempt) await new Promise((r) => setTimeout(r, 1500));
    try {
      // any @name works in front of the id; the page says who really posted it
      const res = await fetch(`https://www.tiktok.com/@_/video/${videoId}`, {
        headers: { "user-agent": UA, "accept-language": "en-US,en;q=0.9" },
        cache: "no-store",
        signal: AbortSignal.timeout(12_000),
      });
      last = res.ok ? parseTikTokPage(await res.text(), videoId) : { ok: false, reason: "unreadable", detail: `HTTP ${res.status}` };
    } catch (e) {
      last = { ok: false, reason: "unreadable", detail: e instanceof Error ? e.name : "gagal" };
    }
    if (last.ok || last.reason !== "unreadable") return last;
  }
  return last;
}
