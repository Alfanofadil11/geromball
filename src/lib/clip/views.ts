import "server-only";
import { db } from "@/lib/dashboard/db";
import { readPaid } from "./paid-reader";
import { readBio } from "./social";
import { jakartaDay, readTikTok, type TikTokStats } from "./tiktok-stats";
import { dueForViews, shouldLock, type LockTerms } from "./views-schedule";

// Runs on Vercel, so no office computer has to stay on: once right after a clip is submitted, and
// a few times a day from the cron in vercel.json, and when the admin asks for it. A clip TikTok does not show to
// this server is read by paid-reader.ts instead (needs TREG_TOKEN, about $0.002 per clip).

const HIDDEN = "Video tidak bisa dilihat publik (dihapus, atau akun/video privat). Ubah ke publik supaya views terbaca.";
// The clip is fine: the clipper has nothing to fix and it must not be rejected for this.
const REGION = "Videonya publik, tapi TikTok menutupnya untuk server di luar Indonesia. Bukan kesalahan clipper. Dicoba lagi pada jadwal berikutnya, atau admin mengisi views lewat Ubah.";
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
  // the table knows two automatic sources: "yt-dlp" is any free reading, "apify" any paid one
  const snap = await db().from("clip_view_snapshots").insert({ submission_id: s.id, views: v.views, likes: v.likes, comments: v.comments, source });
  if (snap.error) throw snap.error;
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
  let failed = 0, nextBlocked = 0;
  await Promise.all(
    Array.from({ length: Math.min(3, blocked.length) }, async () => {
      while (nextBlocked < blocked.length) {
        const { s, message } = blocked[nextBlocked++];
        const v = Date.now() < deadline ? await readPaid(s.video_id, s.account).catch((e) => void console.error("clip views: paid reader failed", s.id, e)) : null;
        if (v) {
          await save(s, terms.get(s.campaign_id)!, v, "apify");
          done++;
        } else {
          await fail(s, message);
          failed++;
        }
      }
    }),
  );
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
