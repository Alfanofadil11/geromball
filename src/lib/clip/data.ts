import "server-only";
import { db } from "@/lib/dashboard/db";
import { campaignEarnings, type CampaignTerms, type Earning } from "./earnings";
import type { Platform } from "./links";

export type CampaignStatus = "draft" | "active" | "paused" | "ended";

export const STATUS_LABEL: Record<CampaignStatus, string> = {
  draft: "Draft",
  active: "Berjalan",
  paused: "Dijeda",
  ended: "Selesai",
};

export interface SourceVideo {
  id: string;
  title: string;
  thumbnail: string | null;
  published_at: string;
  is_live: boolean;
  duration_s: number | null;
  views: number;
}

export const VIDEO_COLUMNS = "id,title,thumbnail,published_at,is_live,duration_s,views";

/** "Live reaction" for a live stream, otherwise "Video YouTube". */
export function videoKind(v: Pick<SourceVideo, "is_live"> | null | undefined): string {
  return v?.is_live ? "Live reaction" : "Video YouTube";
}

export interface ClipCampaign {
  id: number;
  source_video_id: string | null;
  video: SourceVideo | null;
  brand: string;
  name: string;
  yt_campaign_id: number | null;
  brief: string | null;
  rules: string | null;
  budget: number;
  brand_value: number | null;
  min_payout: number;
  max_payout: number | null;
  start_date: string | null;
  end_date: string | null;
  lock_days: number;
  status: CampaignStatus;
  created_at: string;
  rates: Partial<Record<Platform, number>>;
}

export interface Submission {
  id: number;
  campaign_id: number;
  clipper_id: number;
  platform: Platform;
  url: string;
  account: string | null;
  posted_at: string | null;
  status: "pending" | "approved" | "rejected";
  reject_reason: string | null;
  views: number;
  likes: number | null;
  comments: number | null;
  views_checked_at: string | null;
  views_error: string | null;
  locked: boolean;
  created_at: string;
  video_id: string;
  account_id: number | null;
  /** TikTok only: whether the video's real poster matched the clipper's verified account */
  owner_checked: "ok" | "mismatch" | null;
  clipper?: { name: string; kind: string; email_verified_at: string | null } | null;
}

export interface Payout {
  id: number;
  campaign_id: number;
  clipper_id: number;
  amount: number;
  paid_at: string;
  note: string | null;
}

const CAMPAIGN_COLUMNS =
  "id,source_video_id,video:yt_videos(id,title,thumbnail,published_at,is_live,duration_s,views),brand,name,yt_campaign_id,brief,rules,budget,brand_value,min_payout,max_payout,start_date,end_date,lock_days,status,created_at,clip_campaign_rates(platform,rate_per_1k)";

const SUB_COLUMNS =
  "id,campaign_id,clipper_id,platform,url,account,posted_at,status,reject_reason,views,likes,comments,views_checked_at,views_error,locked,created_at,video_id,account_id,owner_checked";

type RawCampaign = Omit<ClipCampaign, "rates" | "video"> & { video: SourceVideo | SourceVideo[] | null; clip_campaign_rates: { platform: Platform; rate_per_1k: number }[] };

function toCampaign(r: RawCampaign): ClipCampaign {
  const { clip_campaign_rates, video, ...rest } = r;
  const rates: Partial<Record<Platform, number>> = {};
  for (const x of clip_campaign_rates ?? []) rates[x.platform] = Number(x.rate_per_1k);
  return { ...rest, video: Array.isArray(video) ? (video[0] ?? null) : video, budget: Number(rest.budget), brand_value: rest.brand_value === null ? null : Number(rest.brand_value), min_payout: Number(rest.min_payout), max_payout: rest.max_payout === null ? null : Number(rest.max_payout), rates };
}

function toSub(r: Submission): Submission {
  return { ...r, views: Number(r.views) };
}

export function terms(c: ClipCampaign): CampaignTerms {
  return { budget: c.budget, min_payout: c.min_payout, max_payout: c.max_payout, rates: c.rates };
}

async function all<T>(build: (from: number, to: number) => PromiseLike<{ data: unknown; error: unknown }>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const res = await build(from, from + 999);
    if (res.error) throw res.error;
    const data = (res.data ?? []) as T[];
    out.push(...data);
    if (!data || data.length < 1000) break;
  }
  return out;
}

export interface CampaignSummary {
  campaign: ClipCampaign;
  used: number;
  pending: number;
  left: number;
  views: number;
  clips: number;
  approved: number;
  waiting: number;
  clippers: number;
}

/** Every campaign with its budget use, for the list pages. */
export async function campaignSummaries(statuses?: CampaignStatus[]): Promise<CampaignSummary[]> {
  let q = db().from("clip_campaigns").select(CAMPAIGN_COLUMNS).order("created_at", { ascending: false });
  if (statuses) q = q.in("status", statuses);
  const { data, error } = await q;
  if (error) throw error;
  const campaigns = (data as unknown as RawCampaign[]).map(toCampaign);
  if (!campaigns.length) return [];
  const subs = (await all<Submission>((a, b) =>
    db().from("clip_submissions").select(SUB_COLUMNS).in("campaign_id", campaigns.map((c) => c.id)).range(a, b),
  )).map(toSub);
  return campaigns.map((c) => {
    const mine = subs.filter((s) => s.campaign_id === c.id);
    const e = campaignEarnings(terms(c), mine);
    const counted = mine.filter((s) => s.status !== "rejected");
    return {
      campaign: c,
      used: e.used,
      pending: e.pending,
      left: e.left,
      views: counted.reduce((a, s) => a + s.views, 0),
      clips: counted.length,
      approved: mine.filter((s) => s.status === "approved").length,
      waiting: mine.filter((s) => s.status === "pending").length,
      clippers: new Set(counted.map((s) => s.clipper_id)).size,
    };
  });
}

export async function campaignById(id: number): Promise<ClipCampaign | null> {
  const { data, error } = await db().from("clip_campaigns").select(CAMPAIGN_COLUMNS).eq("id", id).maybeSingle();
  if (error) throw error;
  return data ? toCampaign(data as unknown as RawCampaign) : null;
}

export interface CampaignDetail {
  campaign: ClipCampaign;
  subs: Submission[];
  payouts: Payout[];
  earnings: Map<number, Earning>;
  used: number;
  pending: number;
  left: number;
}

export async function campaignDetail(id: number): Promise<CampaignDetail | null> {
  const campaign = await campaignById(id);
  if (!campaign) return null;
  const [subs, payouts] = await Promise.all([
    all<Submission>((a, b) =>
      db().from("clip_submissions").select(`${SUB_COLUMNS},clipper:clip_clippers(name,kind,email_verified_at)`).eq("campaign_id", id).order("created_at", { ascending: false }).range(a, b),
    ),
    all<Payout>((a, b) => db().from("clip_payouts").select("id,campaign_id,clipper_id,amount,paid_at,note").eq("campaign_id", id).order("paid_at", { ascending: false }).range(a, b)),
  ]);
  const s = subs.map(toSub);
  const e = campaignEarnings(terms(campaign), s);
  return { campaign, subs: s, payouts: payouts.map((p) => ({ ...p, amount: Number(p.amount) })), earnings: e.byId, used: e.used, pending: e.pending, left: e.left };
}

export interface ClipperRow {
  clipper_id: number;
  name: string;
  kind: string;
  /** only a clipper with a verified email can be paid */
  verified: boolean;
  clips: number;
  views: number;
  earned: number;
  paid: number;
}

/** Per-clipper totals for one campaign: what they earned and what has been paid. */
export function clipperTotals(d: CampaignDetail): ClipperRow[] {
  const rows = new Map<number, ClipperRow>();
  for (const s of d.subs) {
    if (s.status === "rejected") continue;
    const r = rows.get(s.clipper_id) ?? { clipper_id: s.clipper_id, name: s.clipper?.name ?? `Clipper ${s.clipper_id}`, kind: s.clipper?.kind ?? "community", verified: !!s.clipper?.email_verified_at, clips: 0, views: 0, earned: 0, paid: 0 };
    r.clips += 1;
    r.views += s.views;
    r.earned += d.earnings.get(s.id)?.earned ?? 0;
    rows.set(s.clipper_id, r);
  }
  for (const p of d.payouts) {
    const r = rows.get(p.clipper_id);
    if (r) r.paid += p.amount;
  }
  return [...rows.values()].sort((a, b) => b.views - a.views);
}

/** One clipper's submissions across campaigns, with earnings worked out per campaign. */
export async function clipperOverview(clipperId: number) {
  const subs = (await all<Submission>((a, b) =>
    db().from("clip_submissions").select(SUB_COLUMNS).eq("clipper_id", clipperId).order("created_at", { ascending: false }).range(a, b),
  )).map(toSub);
  const ids = [...new Set(subs.map((s) => s.campaign_id))];
  const details = await Promise.all(ids.map((id) => campaignDetail(id)));
  const earnings = new Map<number, Earning>();
  const campaigns = new Map<number, ClipCampaign>();
  let paid = 0;
  for (const d of details) {
    if (!d) continue;
    campaigns.set(d.campaign.id, d.campaign);
    for (const s of subs) if (s.campaign_id === d.campaign.id) earnings.set(s.id, d.earnings.get(s.id)!);
    paid += d.payouts.filter((p) => p.clipper_id === clipperId).reduce((a, p) => a + p.amount, 0);
  }
  const earned = subs.reduce((a, s) => a + (earnings.get(s.id)?.earned ?? 0), 0);
  const potential = subs.filter((s) => s.status === "pending").reduce((a, s) => a + (earnings.get(s.id)?.value ?? 0), 0);
  return { subs, earnings, campaigns, earned, paid, potential };
}

/** Regular uploads and live streams from the last 60 days: the videos a campaign can be built on. */
export async function recentSourceVideos(days = 60): Promise<SourceVideo[]> {
  const since = new Date(Date.now() - days * 86_400_000).toISOString();
  const { data, error } = await db()
    .from("yt_videos")
    .select(VIDEO_COLUMNS)
    .eq("is_short", false)
    .gte("published_at", since)
    .order("published_at", { ascending: false })
    .limit(40);
  if (error) throw error;
  return (data ?? []) as SourceVideo[];
}

/** A social account a clipper posts from; verified once its bio showed the code (or an admin confirmed it). */
export interface ClipAccount {
  id: number;
  clipper_id: number;
  platform: Platform;
  handle: string;
  code: string;
  verified_at: string | null;
  verified_by: "bio" | "admin" | null;
  last_check_at: string | null;
  last_check_error: string | null;
}
export const ACCOUNT_COLUMNS = "id,clipper_id,platform,handle,code,verified_at,verified_by,last_check_at,last_check_error";

export async function clipperAccounts(clipperId: number): Promise<ClipAccount[]> {
  const { data, error } = await db().from("clip_accounts").select(ACCOUNT_COLUMNS).eq("clipper_id", clipperId).order("created_at");
  if (error) throw error;
  return (data ?? []) as ClipAccount[];
}

/** Every account, for the admin's clipper page. */
export async function allAccounts(): Promise<ClipAccount[]> {
  return all<ClipAccount>((from, to) => db().from("clip_accounts").select(ACCOUNT_COLUMNS).order("created_at").range(from, to));
}
