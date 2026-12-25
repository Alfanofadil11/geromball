import { jakartaDay, type TikTokStats } from "./tiktok-stats";

// Reads the clips TikTok does not show to our server: videos open in Indonesia only, or a blocked
// page. ScrapeCreators through treg, about $0.002 per reading; a failed reading is free.
// (Tried on a region-locked clip on 25 Dec 2026: crawl4ai and TikHub could not open it.)

const ENDPOINT = "https://treg.to/call/scrapecreators.tiktok.video.detail";

interface Answer {
  aweme_id?: string | number;
  create_time?: number;
  author?: { unique_id?: string };
  status?: { is_delete?: boolean; is_prohibited?: boolean; private_status?: number; self_see?: boolean };
  statistics?: { play_count?: number; digg_count?: number; comment_count?: number };
}

/** null when the answer is not this video, has no view count, or says the video is private or deleted. */
export function parsePaidAnswer(body: unknown, videoId: string): TikTokStats | null {
  const v = (body as { aweme_detail?: Answer } | null)?.aweme_detail;
  if (!v || String(v.aweme_id) !== videoId) return null;
  if (v.status?.is_delete || v.status?.is_prohibited || v.status?.private_status || v.status?.self_see) return null;
  const views = v.statistics?.play_count;
  if (typeof views !== "number") return null;
  return {
    views,
    likes: v.statistics?.digg_count ?? null,
    comments: v.statistics?.comment_count ?? null,
    posted_at: v.create_time ? jakartaDay(new Date(v.create_time * 1000)) : null,
    owner: v.author?.unique_id?.toLowerCase() ?? null,
  };
}

export async function readPaid(videoId: string, account: string | null): Promise<TikTokStats | null> {
  const token = process.env.TREG_TOKEN;
  if (!token) return null;
  const url = `https://www.tiktok.com/@${account ?? "_"}/video/${videoId}`;
  const res = await fetch(`${ENDPOINT}?url=${encodeURIComponent(url)}`, {
    // no-cache: treg may otherwise answer with yesterday's count
    headers: { "X-Treg-Token": token, "Cache-Control": "no-cache" },
    cache: "no-store",
    signal: AbortSignal.timeout(25_000),
  });
  if (!res.ok) throw new Error(`treg HTTP ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return parsePaidAnswer(await res.json(), videoId);
}
