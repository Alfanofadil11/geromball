"use client";

import { useActionState } from "react";
import { addAccount, finishSignUp, saveProfile, signIn, signUp, submitClip } from "./actions";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";

const field = "mt-1.5 w-full rounded-full border border-line bg-subtle px-4 py-2.5 text-ink outline-none focus:border-ink/40";
const button = "w-full rounded-full bg-invert px-3 py-2.5 font-medium text-on-invert disabled:opacity-50";

export function SignInForm() {
  const [error, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} className="mt-6 space-y-3">
      <label className="block text-sm text-ink-soft">Email<input type="email" name="email" required autoFocus autoComplete="email" className={field} /></label>
      <label className="block text-sm text-ink-soft">Password<input type="password" name="password" required autoComplete="current-password" className={field} /></label>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      <button disabled={pending} className={button}>{pending ? "Memeriksa…" : "Masuk"}</button>
    </form>
  );
}

export function SignUpForm() {
  const [error, action, pending] = useActionState(signUp, null);
  return (
    <form action={action} className="mt-6 space-y-3">
      <label className="block text-sm text-ink-soft">Nama<input name="name" required autoFocus autoComplete="name" className={field} /></label>
      <label className="block text-sm text-ink-soft">Email<input type="email" name="email" required autoComplete="email" className={field} /></label>
      <label className="block text-sm text-ink-soft">Nomor WhatsApp<input name="phone" required inputMode="tel" autoComplete="tel" placeholder="08…" className={field} /></label>
      <label className="block text-sm text-ink-soft">Password (min. 8 karakter)<input type="password" name="password" required minLength={8} autoComplete="new-password" className={field} /></label>
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      <button disabled={pending} className={button}>{pending ? "Mendaftarkan…" : "Daftar"}</button>
    </form>
  );
}

export function FinishSignUpForm({ name }: { name: string }) {
  const [error, action, pending] = useActionState(finishSignUp, null);
  return (
    <form action={action} className="mt-6 space-y-3">
      <label className="block text-sm text-ink-soft">Nama<input name="name" required defaultValue={name} autoComplete="name" className={field} /></label>
      <label className="block text-sm text-ink-soft">Nomor WhatsApp<input name="phone" required autoFocus inputMode="tel" autoComplete="tel" placeholder="08…" className={field} /></label>
      {error && <p className="text-sm text-bad">{error}</p>}
      <button disabled={pending} className={button}>{pending ? "Mendaftarkan…" : "Selesai daftar"}</button>
    </form>
  );
}

export function SubmitClipForm({
  campaignId,
  disabled,
  accounts = [],
}: {
  campaignId: number;
  disabled?: string;
  /** verified accounts whose links do not name the poster (Instagram, YouTube): the clipper picks one */
  accounts?: { id: number; platform: Platform; handle: string }[];
}) {
  const [result, action, pending] = useActionState(submitClip, null);
  return (
    <form action={action} key={result?.ok ? result.at : "form"} className="space-y-2">
      <input type="hidden" name="campaign_id" value={campaignId} />
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="url"
          required
          disabled={!!disabled}
          placeholder="https://www.tiktok.com/@akunmu/video/…"
          aria-label="Link klip"
          className="min-w-0 flex-1 rounded-full border border-line bg-subtle px-4 py-2.5 text-sm text-ink outline-none focus:border-ink/40 disabled:opacity-50"
        />
        {accounts.length > 0 && (
          <select name="account_id" aria-label="Akun yang memposting" disabled={!!disabled} className="rounded-full border border-line bg-subtle px-4 py-2.5 text-sm text-ink outline-none">
            <option value="">Akun: otomatis</option>
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{PLATFORM_LABEL[a.platform]} @{a.handle}</option>
            ))}
          </select>
        )}
        <button disabled={pending || !!disabled} className="rounded-full bg-invert px-5 py-2.5 text-sm font-medium text-on-invert disabled:opacity-50">
          {pending ? "Mengirim…" : "Submit klip"}
        </button>
      </div>
      {disabled && <p className="text-sm text-faint">{disabled}</p>}
      {result && <p className={`text-sm ${result.ok ? "text-good" : "text-bad"}`}>{result.message}</p>}
    </form>
  );
}

export function ProfileForm({ defaults }: { defaults: { name: string; phone: string | null; payout_method: string | null; payout_account: string | null } }) {
  const [msg, action, pending] = useActionState(saveProfile, null);
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      <label className="block text-sm text-ink-soft">Nama<input name="name" required defaultValue={defaults.name} className={field} /></label>
      <label className="block text-sm text-ink-soft">Nomor WhatsApp<input name="phone" defaultValue={defaults.phone ?? ""} className={field} /></label>
      <label className="block text-sm text-ink-soft">
        Metode pembayaran
        <select name="payout_method" defaultValue={defaults.payout_method ?? ""} className={field}>
          <option value="">Pilih…</option>
          <option>BCA</option>
          <option>Mandiri</option>
          <option>BRI</option>
          <option>BNI</option>
          <option>Bank lain</option>
          <option>DANA</option>
          <option>GoPay</option>
          <option>OVO</option>
          <option>ShopeePay</option>
        </select>
      </label>
      <label className="block text-sm text-ink-soft">No. rekening / e-wallet + atas nama<input name="payout_account" defaultValue={defaults.payout_account ?? ""} placeholder="1234567890 a.n. Nama" className={field} /></label>
      <div className="md:col-span-2 flex items-center gap-3">
        <button disabled={pending} className="rounded-full bg-invert px-5 py-2.5 text-sm font-medium text-on-invert disabled:opacity-50">{pending ? "Menyimpan…" : "Simpan"}</button>
        {msg && <span className={`text-sm ${msg === "Tersimpan." ? "text-good" : "text-bad"}`}>{msg}</span>}
      </div>
    </form>
  );
}

export function AddAccountForm() {
  const [error, action, pending] = useActionState(addAccount, null);
  return (
    <form action={action} className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <select name="platform" aria-label="Platform" defaultValue="tiktok" className="rounded-full border border-line bg-subtle px-4 py-2.5 text-sm text-ink outline-none">
          <option value="tiktok">TikTok</option>
          <option value="instagram">Instagram</option>
        </select>
        <input name="handle" required placeholder="@namaakun" aria-label="Username" className="min-w-0 flex-1 rounded-full border border-line bg-subtle px-4 py-2.5 text-sm text-ink outline-none focus:border-ink/40" />
        <button disabled={pending} className="rounded-full bg-invert px-5 py-2.5 text-sm font-medium text-on-invert disabled:opacity-50">{pending ? "Menambah…" : "Tambah akun"}</button>
      </div>
      {error && <p className="text-sm text-bad">{error}</p>}
    </form>
  );
}
