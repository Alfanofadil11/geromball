import "server-only";
import { db } from "@/lib/dashboard/db";
import { readBio } from "./social";
import { jakartaDay, readTikTok, type TikTokStats } from "./tiktok-stats";
import { dueForViews, shouldLock, type LockTerms } from "./views-schedule";

// Runs on Vercel, so no office computer has to stay on: once right after a clip is submitted, and
// a few times a day from the cron in vercel.json, and when the admin asks for it. When TikTok blocks the server and APIFY_TOKEN is
// set, Apify reads the clip instead (about $0.003 per clip).

const HIDDEN = "Video tidak bisa dilihat publik (dihapus, atau akun/video privat). Ubah ke publik supaya views terbaca.";
// The clip is fine: the clipper has nothing to fix and it must not be rejected for this.
const REGION = "Videonya publik, tapi TikTok menutupnya untuk server di luar Indonesia. Bukan kesalahan clipper: admin mengisi views lewat Ubah.";
const APIFY_ACTOR = "clockworks~tiktok-video-scraper";
const BUDGET_MS = 200_000;

interface Row {
  id: number;
  campaign_id: number;
  video_id: string;
  account: string | null;
  status: "pending" | "approved" | "rejected";
  posted_at: string | null;
  created_at: string;
  views_checked_at: string | null;
}
const COLUMNS = "id,campaign_id,video_id,account,status,posted_at,created_at,views_checked_at";

async function save(s: Row, terms: LockTerms, v: TikTokStats, source: "yt-dlp" | "apify") {
  const posted = s.posted_at ?? v.posted_at;
  const wrongOwner = v.owner !== null && s.account !== null && v.owner !== s.account.toLowerCase();
  const { error } = await db()
    .from("clip_submissions")
    .update({
      views: v.views,
      likes: v.likes,
      comments: v.comments,
      posted_at: posted,
      views_checked_at: new Date().toISOString(),
      views_error: null,
      locked: shouldLock(posted, terms, jakartaDay(new Date())),
      ...(v.owner && s.account ? { owner_checked: wrongOwner ? "mismatch" : "ok" } : {}),
      ...(wrongOwner && s.status === "pending"
        ? { status: "rejected", reject_reason: `Video diposting oleh @${v.owner}, bukan dari akun terverifikasi @${s.account}` }
        : {}),
    })
    .eq("id", s.id)
    .eq("locked", false);
  if (error) throw error;
  // the table names free automatic reads "yt-dlp", whichever way the page was read
  const snap = await db().from("clip_view_snapshots").insert({ submission_id: s.id, views: v.views, likes: v.likes, comments: v.comments, source });
  if (snap.error) throw snap.error;
}

async function apify(ids: string[]): Promise<Map<string, TikTokStats>> {
  const out = new Map<string, TikTokStats>();
  const token = process.env.APIFY_TOKEN;
  if (!token || !ids.length) return out;
  const res = await fetch(`https://api.apify.com/v2/acts/${APIFY_ACTOR}/run-sync-get-dataset-items`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${token}` },
    body: JSON.stringify({ postURLs: ids.map((id) => `https://www.tiktok.com/@_/video/${id}`), shouldDownloadVideos: false }),
    signal: AbortSignal.timeout(80_000),
  });
  if (!res.ok) throw new Error(`Apify HTTP ${res.status}`);
  for (const it of await res.json()) {
    if (!it?.id || typeof it.playCount !== "number") continue;
    out.set(String(it.id), {
      views: it.playCount,
      likes: it.diggCount ?? null,
      comments: it.commentCount ?? null,
      posted_at: it.createTimeISO ? jakartaDay(new Date(it.createTimeISO)) : null,
      owner: it.authorMeta?.name?.toLowerCase() ?? null,
    });
  }
  return out;
}

async function pull(rows: Row[], terms: Map<number, LockTerms>, deadline: number) {
  const blocked: { s: Row; message: string }[] = [];
  const fail = (s: Row, message: string) => db().from("clip_submissions").update({ views_error: message.slice(0, 300) }).eq("id", s.id);
  let done = 0, hidden = 0, next = 0;
  await Promise.all(
    Array.from({ length: Math.min(3, rows.length) }, async () => {
      while (next < rows.length && Date.now() < deadline) {
        const s = rows[next++];
        const r = await readTikTok(s.video_id);
        if (r.ok) {
          await save(s, terms.get(s.campaign_id)!, r.stats, "yt-dlp");
          done++;
        } else if (r.reason === "hidden") {
          await fail(s, HIDDEN);
          hidden++;
        } else blocked.push({ s, message: r.reason === "region" ? REGION : `TikTok belum bisa dibaca otomatis (${r.detail}). Dicoba lagi pada jadwal berikutnya.` });
      }
    }),
  );
  let paid = new Map<string, TikTokStats>();
  try {
    paid = await apify(blocked.map((b) => b.s.video_id));
  } catch (e) {
    console.error("clip views: apify failed", e);
  }
  let failed = 0;
  for (const { s, message } of blocked) {
    const v = paid.get(s.video_id);
    if (v) {
      await save(s, terms.get(s.campaign_id)!, v, "apify");
      done++;
    } else {
      await fail(s, message);
      failed++;
    }
  }
  return { due: rows.length, done, hidden, failed };
}

/** TikTok accounts still waiting for verification: the code in the bio verifies them, as the profile button does. */
async function verifyAccounts(deadline: number) {
  const { data, error } = await db()
    .from("clip_accounts")
    .select("id,handle,code")
    .eq("platform", "tiktok")
    .is("verified_at", null)
    .gte("created_at", new Date(Date.now() - 14 * 86_400_000).toISOString())
    .order("last_check_at", { ascending: true, nullsFirst: true })
    .limit(60);
  if (error) throw error;
  let verified = 0, checked = 0;
  for (const a of data ?? []) {
    if (Date.now() > deadline) break;
    const bio = await readBio("tiktok", a.handle);
    const now = new Date().toISOString();
    const ok = bio !== null && bio.toUpperCase().includes(a.code);
    const res = await db()
      .from("clip_accounts")
      .update(
        ok
          ? { verified_at: now, verified_by: "bio", last_check_at: now, last_check_error: null }
          : { last_check_at: now, last_check_error: bio === null ? `Profil @${a.handle} belum bisa dibaca. Pastikan akun TikTok publik.` : `Kode ${a.code} belum ada di bio @${a.handle}.` },
      )
      .eq("id", a.id);
    if (res.error && res.error.code !== "23505") throw res.error; // 23505: verified by another clipper first
    checked++;
    if (ok && !res.error) verified++;
  }
  return { checked, verified };
}

/** TikTok clips whose views are not final yet, of one campaign or of all. */
async function openClips(campaignId?: number): Promise<Row[]> {
  const rows: Row[] = [];
  for (let from = 0; ; from += 1000) {
    let q = db().from("clip_submissions").select(COLUMNS).eq("platform", "tiktok").eq("locked", false).neq("status", "rejected");
    if (campaignId !== undefined) q = q.eq("campaign_id", campaignId);
    const res = await q.order("id").range(from, from + 999);
    if (res.error) throw res.error;
    rows.push(...((res.data ?? []) as Row[]));
    if ((res.data ?? []).length < 1000) return rows;
  }
}

// longest unread first, so a long queue still gets through
const oldestFirst = (a: Row, b: Row) => (a.views_checked_at ?? "").localeCompare(b.views_checked_at ?? "");

export async function runClipViews() {
  const start = Date.now();
  const accounts = await verifyAccounts(start + 60_000);
  const { data: campaigns, error } = await db().from("clip_campaigns").select("id,lock_days,end_date,status");
  if (error) throw error;
  const terms = new Map((campaigns ?? []).map((c) => [c.id as number, c as LockTerms]));
  const rows = await openClips();
  const today = jakartaDay(new Date());
  const due = rows
    .filter((s) => terms.has(s.campaign_id) && dueForViews(s.views_checked_at, today))
    .sort(oldestFirst);
  return { accounts, clips: await pull(due, terms, start + BUDGET_MS) };
}

/** The admin's "Perbarui views": one campaign now, whatever was read today. Clips read in the last minute are left alone. */
export async function refreshCampaignViews(campaignId: number) {
  const start = Date.now();
  const { data: c, error } = await db().from("clip_campaigns").select("lock_days,end_date,status").eq("id", campaignId).maybeSingle();
  if (error) throw error;
  if (!c) throw new Error(`campaign ${campaignId} not found`);
  const rows = (await openClips(campaignId)).filter((s) => !s.views_checked_at || start - Date.parse(s.views_checked_at) > 60_000).sort(oldestFirst);
  return pull(rows, new Map([[campaignId, c as LockTerms]]), start + BUDGET_MS);
}

/** First reading, right after a clip is submitted. */
export async function readNewClip(submissionId: number) {
  const { data } = await db().from("clip_submissions").select(COLUMNS).eq("id", submissionId).maybeSingle();
  if (!data) return;
  const s = data as Row;
  const { data: c } = await db().from("clip_campaigns").select("lock_days,end_date,status").eq("id", s.campaign_id).maybeSingle();
  if (!c) return;
  await pull([s], new Map([[s.campaign_id, c as LockTerms]]), Date.now() + 30_000);
}
