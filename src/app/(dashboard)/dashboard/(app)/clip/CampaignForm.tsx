import type { ClipCampaign } from "@/lib/clip/data";
import { PLATFORMS, PLATFORM_LABEL } from "@/lib/clip/links";
import SubmitButton from "../SubmitButton";
import { btnPrimary, input } from "../ui";

const label = "text-xs text-faint";
const field = `${input} mt-1 w-full`;

function rp(x: number | null | undefined): string {
  return x === null || x === undefined ? "" : x.toLocaleString("id-ID");
}

/** Create or edit a clip campaign: budget, rate per 1K views per platform, minimum, cap, rules. */
export default function CampaignForm({
  action,
  campaign,
  sows,
  submitLabel,
}: {
  action: (form: FormData) => Promise<void>;
  campaign?: ClipCampaign;
  sows: { id: number; name: string }[];
  submitLabel: string;
}) {
  const c = campaign;
  return (
    <form action={action} className="grid gap-3 md:grid-cols-2">
      {c && <input type="hidden" name="id" value={c.id} />}
      <label className={label}>Brand<input name="brand" required defaultValue={c?.brand} placeholder="Rexona" className={field} /></label>
      <label className={label}>Nama campaign<input name="name" defaultValue={c?.name} placeholder="Rexona Clip Desember" className={field} /></label>
      <label className={label}>Budget untuk clipper (Rp)<input name="budget" required inputMode="numeric" defaultValue={rp(c?.budget)} placeholder="10.000.000" className={field} /></label>
      <label className={label}>Nilai paket dari brand (Rp, opsional, untuk margin)<input name="brand_value" inputMode="numeric" defaultValue={rp(c?.brand_value)} placeholder="25.000.000" className={field} /></label>

      <div className="md:col-span-2">
        <div className={label}>Tarif per 1.000 views (Rp). Kosongkan platform yang tidak diterima.</div>
        <div className="mt-1 grid grid-cols-2 gap-2 md:grid-cols-4">
          {PLATFORMS.map((p) => (
            <label key={p} className={label}>
              {PLATFORM_LABEL[p]}
              <input name={`rate_${p}`} inputMode="numeric" defaultValue={rp(c?.rates[p])} placeholder={p === "tiktok" ? "15.000" : ""} className={field} />
            </label>
          ))}
        </div>
      </div>

      <label className={label}>Minimum payout per klip (Rp)<input name="min_payout" inputMode="numeric" defaultValue={rp(c?.min_payout ?? 0)} className={field} /></label>
      <label className={label}>Maksimum payout per klip (Rp, opsional)<input name="max_payout" inputMode="numeric" defaultValue={rp(c?.max_payout)} className={field} /></label>
      <label className={label}>Mulai<input type="date" name="start_date" defaultValue={c?.start_date ?? ""} className={field} /></label>
      <label className={label}>Selesai<input type="date" name="end_date" defaultValue={c?.end_date ?? ""} className={field} /></label>
      <label className={label}>Views dikunci setelah (hari sejak posting)<input name="lock_days" inputMode="numeric" defaultValue={c?.lock_days ?? 14} className={field} /></label>
      <label className={label}>
        Status
        <select name="status" defaultValue={c?.status ?? "active"} className={field}>
          <option value="draft">Draft (belum terlihat clipper)</option>
          <option value="active">Berjalan</option>
          <option value="paused">Dijeda (tidak terima klip baru)</option>
          <option value="ended">Selesai</option>
        </select>
      </label>
      <label className={`${label} md:col-span-2`}>
        Terhubung ke SOW brand (opsional)
        <select name="yt_campaign_id" defaultValue={c?.yt_campaign_id ?? ""} className={field}>
          <option value="">Tidak terhubung</option>
          {sows.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </label>
      <label className={`${label} md:col-span-2`}>
        Brief untuk clipper
        <textarea name="brief" rows={3} defaultValue={c?.brief ?? ""} placeholder="Potong momen terbaik episode 1v6, sebut Rexona di caption…" className="mt-1 w-full rounded-2xl border border-line bg-surface px-4 py-2 text-sm outline-none focus:border-ink/40" />
      </label>
      <label className={`${label} md:col-span-2`}>
        Aturan (satu per baris)
        <textarea name="rules" rows={3} defaultValue={c?.rules ?? ""} placeholder={"Wajib #RexonaxGeromball\nDurasi 15–60 detik\nTidak boleh reupload utuh"} className="mt-1 w-full rounded-2xl border border-line bg-surface px-4 py-2 text-sm outline-none focus:border-ink/40" />
      </label>
      <div className="md:col-span-2 md:text-right"><SubmitButton className={btnPrimary}>{submitLabel}</SubmitButton></div>
    </form>
  );
}
