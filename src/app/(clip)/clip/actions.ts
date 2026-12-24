"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { db } from "@/lib/dashboard/db";
import { checkPassword, clearClipSession, clearPendingSignUp, hashPassword, pendingSignUp, requireClipper, setClipSession, setPendingSignUp } from "@/lib/clip/auth";
import { googleClientId, verifyGoogleToken, type GoogleUser } from "@/lib/clip/google";
import { campaignDetail, clipperAccounts } from "@/lib/clip/data";
import { PLATFORM_LABEL, PLATFORMS, parseClipLink, resolveShortLink, tiktokPostedAt, type Platform } from "@/lib/clip/links";
import { readNewClip } from "@/lib/clip/views";
import { BIO_CHECK, newVerifyCode, normalizeHandle, readBio, tiktokOwner } from "@/lib/clip/social";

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
  redirect("/clip");
}

export async function signIn(_: string | null, form: FormData): Promise<string | null> {
  const email = text(form, "email").toLowerCase();
  const password = String(form.get("password") ?? "");
  const { data, error } = await db().from("clip_clippers").select("id,password_hash,status").eq("email", email).maybeSingle();
  if (error) throw error;
  if (!data || !checkPassword(password, data.password_hash)) return "Email atau password salah. Kalau daftar lewat Google, pakai tombol Google di bawah.";
  if (data.status !== "active") return "Akun ini dinonaktifkan. Hubungi admin Geromball.";
  await setClipSession(data.id);
  redirect("/clip");
}

/** The Google user behind a token, or an error message. */
async function googleUser(credential: string): Promise<GoogleUser | string> {
  const clientId = googleClientId();
  if (!clientId) return "Login Google belum aktif. Hubungi admin Geromball.";
  try {
    const user = typeof credential === "string" ? await verifyGoogleToken(credential, clientId) : null;
    return user ?? "Akun Google tidak bisa diverifikasi. Pakai akun @gmail.com, lalu coba lagi.";
  } catch {
    return "Google sedang tidak bisa dihubungi. Coba lagi sebentar lagi.";
  }
}

/** Sign in or start signing up with a Google ID token. Returns an error message, or redirects. */
export async function continueWithGoogle(credential: string): Promise<string | null> {
  const user = await googleUser(credential);
  if (typeof user === "string") return user;

  const columns = "id,status,google_sub";
  const bySub = await db().from("clip_clippers").select(columns).eq("google_sub", user.sub).maybeSingle();
  if (bySub.error) throw bySub.error;
  let found = bySub.data;
  if (!found) {
    const byEmail = await db().from("clip_clippers").select(columns).eq("email", user.email).maybeSingle();
    if (byEmail.error) throw byEmail.error;
    found = byEmail.data;
    if (found?.google_sub) return "Email ini sudah terhubung ke akun Google lain. Hubungi admin Geromball.";
  }
  if (!found) {
    await setPendingSignUp(user);
    redirect("/clip/daftar");
  }
  if (found.status !== "active") return "Akun ini dinonaktifkan. Hubungi admin Geromball.";
  if (!found.google_sub) {
    // Whoever signed up with this address never proved it, so their password and bank details go;
    // their open sessions end too (see currentClipper).
    const { error } = await db()
      .from("clip_clippers")
      .update({ google_sub: user.sub, email_verified_at: new Date().toISOString(), password_hash: null, payout_method: null, payout_account: null })
      .eq("id", found.id);
    if (error) throw error;
  }
  await setClipSession(found.id);
  redirect("/clip");
}

/** A signed-in clipper proves their address with Google. The Gmail they pick becomes the account's email. */
export async function verifyEmailWithGoogle(credential: string): Promise<string | null> {
  const me = await requireClipper();
  if (me.email_verified_at) return null;
  const user = await googleUser(credential);
  if (typeof user === "string") return user;
  const { error } = await db()
    .from("clip_clippers")
    .update({ email: user.email, google_sub: user.sub, email_verified_at: new Date().toISOString() })
    .eq("id", me.id)
    .is("google_sub", null);
  if (error) {
    if (error.code === "23505") return `${user.email} sudah dipakai akun clipper lain. Pilih Gmail lain.`;
    throw error;
  }
  await setClipSession(me.id);
  revalidatePath("/clip", "layout");
  revalidatePath("/clip/admin", "layout");
  return null;
}

/** Second step for a new clipper who came through Google: the Gmail address is already verified, the rest is typed in. */
export async function finishSignUp(_: string | null, form: FormData): Promise<string | null> {
  const user = await pendingSignUp();
  if (!user) return "Waktu pendaftaran habis. Muat ulang halaman, lalu lanjut dengan Google lagi.";
  const name = text(form, "name");
  const phone = text(form, "phone");
  if (!name || !phone) return "Nama dan nomor WhatsApp wajib diisi.";
  const { data, error } = await db()
    .from("clip_clippers")
    .insert({ name, phone, email: user.email, google_sub: user.sub, email_verified_at: new Date().toISOString() })
    .select("id")
    .single();
  if (error) {
    if (error.code === "23505") return "Gmail ini sudah terdaftar. Silakan masuk.";
    throw error;
  }
  await clearPendingSignUp();
  await setClipSession(data.id);
  redirect("/clip");
}

/** Start over with another Google account. */
export async function cancelSignUp() {
  await clearPendingSignUp();
  redirect("/clip/daftar");
}

export async function signOut() {
  await clearClipSession();
  redirect("/clip/masuk");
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

  if (!link.videoId) return { ok: false, message: "Link ini tidak menunjuk ke satu video." };

  // Rule 0: a clip cannot be older than the video it was cut from (a day of slack for teasers).
  const posted = tiktokPostedAt(link);
  const source = d.campaign.video?.published_at;
  if (posted && source && posted.getTime() < new Date(source).getTime() - 86_400_000) {
    return { ok: false, message: "Video ini diposting sebelum video campaign tayang, jadi tidak bisa ikut. Submit klip baru dari video campaign." };
  }

  // Rule 1: one video, one submission, by the platform's own video id (not the link text).
  const { data: dupe } = await db()
    .from("clip_submissions")
    .select("clipper_id")
    .eq("platform", link.platform)
    .eq("video_id", link.videoId)
    .maybeSingle();
  if (dupe) {
    return {
      ok: false,
      message: dupe.clipper_id === me.id ? "Kamu sudah pernah submit video ini." : "Video ini sudah disubmit oleh clipper lain.",
    };
  }

  // Rule 2: only from an account this clipper verified.
  const label = PLATFORM_LABEL[link.platform];
  const verified = (await clipperAccounts(me.id)).filter((a) => a.platform === link.platform && a.verified_at);
  if (verified.length === 0) {
    return { ok: false, message: `Verifikasi akun ${label}-mu dulu di halaman Profil (taruh kode di bio), baru bisa submit klip ${label}.` };
  }
  let owner: string | null = null;
  let ownerChecked: "ok" | null = null;
  if (link.platform === "tiktok") {
    owner = await tiktokOwner(link.videoId);
    if (owner) ownerChecked = "ok";
  }
  const claimed = owner ?? link.account;
  let account = claimed ? verified.find((a) => a.handle === claimed) : undefined;
  if (claimed && !account) {
    const list = verified.map((a) => "@" + a.handle).join(", ");
    return {
      ok: false,
      message: owner
        ? `Video ini diposting oleh @${owner}, bukan dari akun terverifikasimu (${list}).`
        : `Link ini dari @${claimed}, bukan dari akun terverifikasimu (${list}).`,
    };
  }
  if (!account) {
    // the link does not say who posted it (Instagram reels, YouTube): the clipper picks, the admin checks
    const picked = Number(form.get("account_id"));
    account = verified.find((a) => a.id === picked) ?? (verified.length === 1 ? verified[0] : undefined);
    if (!account) return { ok: false, message: `Pilih akun ${label} yang memposting klip ini.` };
  }

  const { data: saved, error } = await db().from("clip_submissions").insert({
    campaign_id: campaignId,
    clipper_id: me.id,
    platform: link.platform,
    url: link.url,
    video_id: link.videoId,
    account: account.handle,
    account_id: account.id,
    owner_checked: ownerChecked,
  }).select("id").single();
  if (error) {
    if (error.code === "23505") return { ok: false, message: "Video ini sudah pernah disubmit." };
    throw error;
  }
  if (link.platform === "tiktok") {
    // first views reading, after the clipper has their answer
    after(async () => {
      try {
        await readNewClip(saved.id);
      } catch (e) {
        console.error("first views reading failed", e);
      }
    });
  }
  revalidatePath("/clip", "layout");
  revalidatePath("/clip/admin", "layout");
  return {
    ok: true,
    at: Date.now(),
    message: link.platform === "tiktok"
      ? "Klip tersimpan. Views pertama dibaca dalam beberapa menit, lalu admin mereview."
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
  revalidatePath("/clip", "layout");
  revalidatePath("/clip/admin", "layout");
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
  revalidatePath("/clip", "layout");
  return "Tersimpan.";
}

// ---- social accounts: a clipper proves an account is theirs by putting a code in its bio ----

export async function addAccount(_: string | null, form: FormData): Promise<string | null> {
  const me = await requireClipper();
  const platform = text(form, "platform") as Platform;
  if (!PLATFORMS.includes(platform)) return "Pilih platform.";
  const handle = normalizeHandle(text(form, "handle"));
  if (!handle) return "Username tidak valid. Tulis seperti @namaakun.";
  const { data: taken } = await db()
    .from("clip_accounts")
    .select("clipper_id")
    .eq("platform", platform)
    .eq("handle", handle)
    .not("verified_at", "is", null)
    .maybeSingle();
  if (taken && taken.clipper_id !== me.id) return `@${handle} sudah diverifikasi oleh clipper lain. Hubungi admin kalau ini akunmu.`;
  const { error } = await db().from("clip_accounts").insert({ clipper_id: me.id, platform, handle, code: newVerifyCode() });
  if (error) {
    if (error.code === "23505") return `@${handle} sudah ada di daftarmu.`;
    throw error;
  }
  revalidatePath("/clip", "layout");
  return null;
}

/** Reads the account's bio and marks it verified if the code is there. */
export async function checkAccount(form: FormData) {
  const me = await requireClipper();
  const id = Number(form.get("id"));
  const acc = (await clipperAccounts(me.id)).find((a) => a.id === id);
  if (!acc || acc.verified_at) return;
  let error: string | null = null;
  let ok = false;
  if (!BIO_CHECK.includes(acc.platform)) {
    error = "Platform ini belum bisa dicek otomatis. Admin akan memverifikasi.";
  } else {
    const bio = await readBio(acc.platform, acc.handle);
    if (bio === null) error = `Bio @${acc.handle} belum bisa dibaca (akun privat atau ${PLATFORM_LABEL[acc.platform]} sedang membatasi). Coba lagi nanti, atau minta admin memverifikasi.`;
    else if (!bio.toUpperCase().includes(acc.code)) error = `Kode ${acc.code} belum ada di bio @${acc.handle}. Bio bisa butuh beberapa menit untuk berubah.`;
    else ok = true;
  }
  const now = new Date().toISOString();
  const { error: dbError } = await db()
    .from("clip_accounts")
    .update(ok ? { verified_at: now, verified_by: "bio", last_check_at: now, last_check_error: null } : { last_check_at: now, last_check_error: error })
    .eq("id", acc.id);
  if (dbError) {
    if (dbError.code === "23505") {
      await db().from("clip_accounts").update({ last_check_at: now, last_check_error: "Akun ini sudah diverifikasi oleh clipper lain." }).eq("id", acc.id);
    } else throw dbError;
  }
  revalidatePath("/clip", "layout");
  revalidatePath("/clip/admin", "layout");
}

export async function removeAccount(form: FormData) {
  const me = await requireClipper();
  const { error } = await db().from("clip_accounts").delete().eq("id", Number(form.get("id"))).eq("clipper_id", me.id);
  if (error) throw error;
  revalidatePath("/clip", "layout");
}
