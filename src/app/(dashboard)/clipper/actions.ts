"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/dashboard/db";
import { checkPassword, clearClipSession, hashPassword, requireClipper, setClipSession } from "@/lib/clip/auth";
import { campaignDetail } from "@/lib/clip/data";
import { PLATFORM_LABEL, parseClipLink, resolveShortLink } from "@/lib/clip/links";

function text(form: FormData, name: string): string {
  return String(form.get(name) ?? "").trim();
}

export async function signUp(_: string | null, form: FormData): Promise<string | null> {
  const name = text(form, "name");
  const email = text(form, "email").toLowerCase();
  const phone = text(form, "phone");
  const password = String(form.get("password") ?? "");
  if (!name || !email || !phone) return "Nama, email, dan nomor WhatsApp wajib diisi.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return "Format email tidak valid.";
  if (password.length < 8) return "Password minimal 8 karakter.";
  const { data, error } = await db()
    .from("clip_clippers")
    .insert({ name, email, phone, password_hash: hashPassword(password) })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") return "Email ini sudah terdaftar. Silakan masuk.";
    throw error;
  }
  await setClipSession(data.id);
  redirect("/clipper");
}

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const { data } = await db().from("clip_clippers").select("id,password_hash,status").eq("email", email).maybeSingle();
  if (!data || !checkPassword(password, data.password_hash)) return "Email atau password salah.";
  if (data.status !== "active") return "Akun ini dinonaktifkan. Hubungi admin Geromball.";
  await setClipSession(data.id);
  redirect("/clipper");
}

export async function signOut() {
  await clearClipSession();
  redirect("/clipper/masuk");
}

export interface SubmitResult {
  ok: boolean;
  message: string;
  /** changes on every success, so the form can clear itself */
  at?: number;
}

/** A clipper submits a link to a clip they posted for a campaign. */
export async function submitClip(_: SubmitResult | null, form: FormData): Promise<SubmitResult> {
  const me = await requireClipper();
  const campaignId = Number(form.get("campaign_id"));
  const d = await campaignDetail(campaignId);
  if (!d || d.campaign.status !== "active") return { ok: false, message: "Campaign ini tidak sedang menerima klip." };
  const today = new Date().toISOString().slice(0, 10);
  if (d.campaign.end_date && d.campaign.end_date < today) return { ok: false, message: "Campaign ini sudah berakhir." };
  if (d.left <= 0) return { ok: false, message: "Budget campaign ini sudah habis." };

  const parsed = parseClipLink(text(form, "url"));
  if (!parsed) return { ok: false, message: "Link tidak dikenali. Tempel link langsung ke satu video TikTok, Reels Instagram, post X, atau YouTube Shorts." };
  const link = await resolveShortLink(parsed);
  if (!link) return { ok: false, message: "Link pendek TikTok tidak bisa dibuka. Tempel link lengkapnya (tiktok.com/@akun/video/…)." };
  if (d.campaign.rates[link.platform] === undefined) {
    const allowed = Object.keys(d.campaign.rates).map((p) => PLATFORM_LABEL[p as keyof typeof PLATFORM_LABEL]).join(", ");
    return { ok: false, message: `Campaign ini hanya menerima klip ${allowed}.` };
  }

  const { error } = await db().from("clip_submissions").insert({
    campaign_id: campaignId,
    clipper_id: me.id,
    platform: link.platform,
    url: link.url,
    account: link.account,
  });
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Klip ini sudah pernah disubmit." };
    throw error;
  }
  revalidatePath("/clipper", "layout");
  revalidatePath("/dashboard/clip", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: link.platform === "tiktok"
      ? "Klip tersimpan. Views dicek otomatis pada penarikan berikutnya, lalu admin mereview."
      : "Klip tersimpan. Admin akan mengisi views dan mereview klipmu.",
  };
}

/** A clipper removes a clip that has not been approved yet (a wrong link, for example). */
export async function withdrawClip(form: FormData) {
  const me = await requireClipper();
  const { error } = await db()
    .from("clip_submissions")
    .delete()
    .eq("id", Number(form.get("id")))
    .eq("clipper_id", me.id)
    .eq("status", "pending");
  if (error) throw error;
  revalidatePath("/clipper", "layout");
  revalidatePath("/dashboard/clip", "layout");
}

export async function saveProfile(_: string | null, form: FormData): Promise<string | null> {
  const me = await requireClipper();
  const name = text(form, "name");
  if (!name) return "Nama wajib diisi.";
  const { error } = await db()
    .from("clip_clippers")
    .update({
      name,
      phone: text(form, "phone") || null,
      payout_method: text(form, "payout_method") || null,
      payout_account: text(form, "payout_account") || null,
    })
    .eq("id", me.id);
  if (error) throw error;
  revalidatePath("/clipper", "layout");
  return "Tersimpan.";
}
