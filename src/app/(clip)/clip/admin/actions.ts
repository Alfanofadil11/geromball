"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import {
  MIN_PASSWORD,
  adminPasswordMatches,
  changeAdminPassword,
  clearAdminSession,
  requireClipAdmin,
  setAdminSession,
} from "@/lib/clip/admin-auth";
import { db } from "@/lib/dashboard/db";
import { runSync } from "@/lib/dashboard/sync";
import { campaignDetail } from "@/lib/clip/data";
import { PLATFORMS } from "@/lib/clip/links";
import { refreshCampaignViews } from "@/lib/clip/views";

// Admin side of Geromball Rewards. Every function checks the Geromball Rewards admin session first.

export async function adminLogin(_: string | null, form: FormData): Promise<string | null> {
  if (!(await adminPasswordMatches(String(form.get("password") ?? "")))) return "Password salah.";
  await setAdminSession();
  redirect("/clip/admin");
}

export type PasswordResult = { ok: boolean; message: string } | null;

/** Change the admin password from the app. Every other device is signed out; this one stays in. */
export async function adminChangePassword(_: PasswordResult, form: FormData): Promise<PasswordResult> {
  await requireClipAdmin();
  const current = String(form.get("current") ?? "");
  const next = String(form.get("next") ?? "");
  const again = String(form.get("again") ?? "");
  if (!(await adminPasswordMatches(current))) return { ok: false, message: "Password lama salah." };
  if (next.length < MIN_PASSWORD) return { ok: false, message: `Password baru minimal ${MIN_PASSWORD} karakter.` };
  if (next !== again) return { ok: false, message: "Ulangi password baru: belum sama." };
  if (next === current) return { ok: false, message: "Password baru sama dengan yang lama." };
  await changeAdminPassword(next);
  await setAdminSession();
  return { ok: true, message: "Password diganti. Perangkat lain otomatis keluar dan harus masuk dengan password baru." };
}

export async function adminLogout() {
  await clearAdminSession();
  redirect("/clip/admin/masuk");
}

function text(form: FormData, name: string): string | null {
  return String(form.get(name) ?? "").trim() || null;
}

/** "1.500.000", "1,500,000" and "1500000" all mean one and a half million. */
function num(form: FormData, name: string): number | null {
  const raw = String(form.get(name) ?? "").replace(/[^\d]/g, "");
  return raw ? Number(raw) : null;
}

function id(form: FormData, name = "id"): number {
  const v = Number(form.get(name));
  if (!Number.isInteger(v) || v <= 0) throw new Error(`invalid ${name}`);
  return v;
}

function done() {
  revalidatePath("/clip/admin", "layout");
  revalidatePath("/clip", "layout");
}

async function videoTitle(videoId: string | null): Promise<string | null> {
  if (!videoId) return null;
  const { data } = await db().from("yt_videos").select("title").eq("id", videoId).maybeSingle();
  return data?.title ?? null;
}

async function campaignFields(form: FormData) {
  const source = text(form, "source_video_id");
  return {
    source_video_id: source,
    brand: text(form, "brand") ?? "Geromball",
    name: text(form, "name") ?? (await videoTitle(source)) ?? "Clip campaign",
    yt_campaign_id: text(form, "yt_campaign_id") ? Number(form.get("yt_campaign_id")) : null,
    brief: text(form, "brief"),
    rules: text(form, "rules"),
    budget: num(form, "budget") ?? 0,
    brand_value: num(form, "brand_value"),
    min_payout: num(form, "min_payout") ?? 0,
    max_payout: num(form, "max_payout") || null,
    start_date: text(form, "start_date"),
    end_date: text(form, "end_date"),
    lock_days: num(form, "lock_days") ?? 14,
    status: text(form, "status") ?? "active",
  };
}

/** A campaign only goes live with a budget and at least one rate; otherwise clippers see it but cannot submit. */
function readyToRun(form: FormData): boolean {
  return (num(form, "budget") ?? 0) > 0 && PLATFORMS.some((p) => (num(form, `rate_${p}`) ?? 0) > 0);
}

async function saveRates(campaignId: number, form: FormData) {
  const rows = PLATFORMS.flatMap((p) => {
    const rate = num(form, `rate_${p}`);
    return rate === null ? [] : [{ campaign_id: campaignId, platform: p, rate_per_1k: rate }];
  });
  const { error: del } = await db().from("clip_campaign_rates").delete().eq("campaign_id", campaignId);
  if (del) throw del;
  if (rows.length) {
    const { error } = await db().from("clip_campaign_rates").insert(rows);
    if (error) throw error;
  }
}

export async function createClipCampaign(form: FormData) {
  await requireClipAdmin();
  const fields = await campaignFields(form);
  if (!fields.source_video_id) return;
  const held = fields.status === "active" && !readyToRun(form);
  if (held) fields.status = "draft";
  const { data, error } = await db().from("clip_campaigns").insert(fields).select("id").single();
  if (error) throw error;
  await saveRates(data.id, form);
  done();
  redirect(`/clip/admin/campaign/${data.id}${held ? "?ubah=1&kurang=1" : ""}`);
}

/** Fetch the channel's latest videos now, instead of waiting for the daily sync at 05.00 WIB. */
export async function syncVideos() {
  await requireClipAdmin();
  let ok = true;
  try {
    await runSync();
  } catch (e) {
    console.error("clip admin sync failed", e);
    ok = false;
  }
  done();
  redirect(`/clip/admin?sync=${ok ? "ok" : "gagal"}`);
}

/**
 * One click from a new YouTube video: a draft campaign named after the video, with the budget and
 * rates of the most recent campaign as a starting point. The admin then checks and activates it.
 */
export async function createFromVideo(form: FormData) {
  await requireClipAdmin();
  const videoId = text(form, "video_id");
  const title = await videoTitle(videoId);
  if (!videoId || !title) return;
  const { data: last } = await db()
    .from("clip_campaigns")
    .select("budget,min_payout,max_payout,lock_days,rules,clip_campaign_rates(platform,rate_per_1k)")
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await db()
    .from("clip_campaigns")
    .insert({
      source_video_id: videoId,
      brand: "Geromball",
      name: title,
      budget: last?.budget ?? 0,
      min_payout: last?.min_payout ?? 0,
      max_payout: last?.max_payout ?? null,
      lock_days: last?.lock_days ?? 14,
      rules: last?.rules ?? null,
      status: "draft",
    })
    .select("id")
    .single();
  if (error) throw error;
  const rates = (last?.clip_campaign_rates ?? []) as { platform: string; rate_per_1k: number }[];
  if (rates.length) {
    const { error: e } = await db().from("clip_campaign_rates").insert(rates.map((r) => ({ ...r, campaign_id: data.id })));
    if (e) throw e;
  }
  done();
  redirect(`/clip/admin/campaign/${data.id}?ubah=1`);
}

export async function updateClipCampaign(form: FormData) {
  await requireClipAdmin();
  const cid = id(form);
  const fields = await campaignFields(form);
  const held = fields.status === "active" && !readyToRun(form);
  if (held) fields.status = "draft";
  const { error } = await db().from("clip_campaigns").update(fields).eq("id", cid);
  if (error) throw error;
  await saveRates(cid, form);
  done();
  redirect(`/clip/admin/campaign/${cid}${held ? "?ubah=1&kurang=1" : ""}`);
}

/** Approve or reject one clip. */
export async function reviewClip(form: FormData) {
  await requireClipAdmin();
  const decision = text(form, "decision");
  if (decision !== "approved" && decision !== "rejected" && decision !== "pending") return;
  const { error } = await db()
    .from("clip_submissions")
    .update({ status: decision, reject_reason: decision === "rejected" ? text(form, "reason") ?? "Tidak sesuai aturan campaign" : null })
    .eq("id", id(form));
  if (error) throw error;
  done();
}

/** Approve every waiting clip whose views already reach the campaign minimum. */
export async function approveEligible(form: FormData) {
  await requireClipAdmin();
  const d = await campaignDetail(id(form, "campaign_id"));
  if (!d) return;
  const ids = d.subs.filter((s) => s.status === "pending" && s.owner_checked !== "mismatch" && (d.earnings.get(s.id)?.value ?? 0) > 0).map((s) => s.id);
  if (!ids.length) return;
  const { error } = await db().from("clip_submissions").update({ status: "approved", reject_reason: null }).in("id", ids);
  if (error) throw error;
  done();
}

/** Views typed in by an admin (Instagram, X, or a correction). Recorded as a manual snapshot. */
export async function setClipViews(form: FormData) {
  await requireClipAdmin();
  const sid = id(form);
  const views = num(form, "views");
  if (views === null) return;
  const lock = form.get("locked") === "on";
  const { error } = await db()
    .from("clip_submissions")
    .update({ views, views_checked_at: new Date().toISOString(), views_error: null, locked: lock })
    .eq("id", sid);
  if (error) throw error;
  await db().from("clip_view_snapshots").insert({ submission_id: sid, views, source: "manual" });
  done();
}

/** Read the TikTok views of one campaign now, then say on the page how it went. */
export async function refreshViews(form: FormData) {
  await requireClipAdmin();
  const cid = id(form, "campaign_id");
  let outcome: string;
  try {
    const r = await refreshCampaignViews(cid);
    outcome = `${r.done}-${r.due}`;
  } catch (e) {
    console.error("refresh views failed", e);
    outcome = "gagal";
  }
  done();
  redirect(`/clip/admin/campaign/${cid}?${new URLSearchParams({ status: text(form, "status") ?? "all", views: outcome })}`);
}

export async function removeClip(form: FormData) {
  await requireClipAdmin();
  const { error } = await db().from("clip_submissions").delete().eq("id", id(form));
  if (error) throw error;
  done();
}

export async function addPayout(form: FormData) {
  await requireClipAdmin();
  const amount = num(form, "amount");
  if (!amount) return;
  // No payout before the clipper has verified their email; the page shows why the form is missing.
  const { data: clipper, error: readError } = await db().from("clip_clippers").select("email_verified_at").eq("id", id(form, "clipper_id")).maybeSingle();
  if (readError) throw readError;
  if (!clipper?.email_verified_at) return done();
  const { error } = await db().from("clip_payouts").insert({
    campaign_id: id(form, "campaign_id"),
    clipper_id: id(form, "clipper_id"),
    amount,
    paid_at: text(form, "paid_at") ?? new Date().toISOString().slice(0, 10),
    note: text(form, "note"),
  });
  if (error) throw error;
  done();
}

export async function removePayout(form: FormData) {
  await requireClipAdmin();
  const { error } = await db().from("clip_payouts").delete().eq("id", id(form));
  if (error) throw error;
  done();
}

export async function updateClipper(form: FormData) {
  await requireClipAdmin();
  const kind = text(form, "kind");
  const status = text(form, "status");
  const { error } = await db()
    .from("clip_clippers")
    .update({
      ...(kind === "community" || kind === "internal" ? { kind } : {}),
      ...(status === "active" || status === "blocked" ? { status } : {}),
    })
    .eq("id", id(form));
  if (error) throw error;
  done();
}

/** Admin confirms (or withdraws) a clipper's social account, e.g. when the bio cannot be read automatically. */
export async function verifyAccount(form: FormData) {
  await requireClipAdmin();
  const on = text(form, "verify") === "1";
  const { error } = await db()
    .from("clip_accounts")
    .update(on ? { verified_at: new Date().toISOString(), verified_by: "admin", last_check_error: null } : { verified_at: null, verified_by: null })
    .eq("id", id(form));
  if (error) {
    if (error.code === "23505") return; // already verified for another clipper
    throw error;
  }
  done();
}
