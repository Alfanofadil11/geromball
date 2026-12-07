"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/lib/dashboard/auth";
import { db } from "@/lib/dashboard/db";
import { campaignDetail } from "@/lib/clip/data";
import { PLATFORMS } from "@/lib/clip/links";

// Admin side of Clip Rewards. Every function checks the dashboard session first.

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
  revalidatePath("/dashboard/clip", "layout");
  revalidatePath("/clipper", "layout");
}

function campaignFields(form: FormData) {
  return {
    brand: text(form, "brand") ?? "",
    name: text(form, "name") ?? `${text(form, "brand")} Clip Campaign`,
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
  await requireSession();
  const fields = campaignFields(form);
  if (!fields.brand) return;
  const { data, error } = await db().from("clip_campaigns").insert(fields).select("id").single();
  if (error) throw error;
  await saveRates(data.id, form);
  done();
  redirect(`/dashboard/clip/${data.id}`);
}

export async function updateClipCampaign(form: FormData) {
  await requireSession();
  const cid = id(form);
  const fields = campaignFields(form);
  const { error } = await db().from("clip_campaigns").update(fields).eq("id", cid);
  if (error) throw error;
  await saveRates(cid, form);
  done();
}

/** Approve or reject one clip. */
export async function reviewClip(form: FormData) {
  await requireSession();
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
  await requireSession();
  const d = await campaignDetail(id(form, "campaign_id"));
  if (!d) return;
  const ids = d.subs.filter((s) => s.status === "pending" && (d.earnings.get(s.id)?.value ?? 0) > 0).map((s) => s.id);
  if (!ids.length) return;
  const { error } = await db().from("clip_submissions").update({ status: "approved", reject_reason: null }).in("id", ids);
  if (error) throw error;
  done();
}

/** Views typed in by an admin (Instagram, X, or a correction). Recorded as a manual snapshot. */
export async function setClipViews(form: FormData) {
  await requireSession();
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

export async function removeClip(form: FormData) {
  await requireSession();
  const { error } = await db().from("clip_submissions").delete().eq("id", id(form));
  if (error) throw error;
  done();
}

export async function addPayout(form: FormData) {
  await requireSession();
  const amount = num(form, "amount");
  if (!amount) return;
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
  await requireSession();
  const { error } = await db().from("clip_payouts").delete().eq("id", id(form));
  if (error) throw error;
  done();
}

export async function updateClipper(form: FormData) {
  await requireSession();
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
