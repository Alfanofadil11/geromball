import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireClipAdmin } from "@/lib/clip/admin-auth";
import { db } from "@/lib/dashboard/db";
import { fmt } from "@/lib/dashboard/metrics";
import { STATUS_LABEL, campaignDetail, clipperTotals, recentSourceVideos, type Submission } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { rupiah, type Earning } from "@/lib/clip/earnings";
import StatusDot from "@/components/clip/StatusDot";
import CountUp from "@/components/clip/CountUp";
import BudgetBar from "@/components/clip/BudgetBar";
import VideoThumb from "@/components/clip/VideoThumb";
import { addPayout, approveEligible, refreshViews, removeClip, removePayout, reviewClip, setClipViews, updateClipCampaign } from "../../../actions";
import { IconCheck, IconChevronLeft, IconTrash } from "@/app/(dashboard)/dashboard/(app)/icons";
import SubmitButton from "@/app/(dashboard)/dashboard/(app)/SubmitButton";
import { Card, Stat, TableFrame, btnGhost, btnPrimary, td, tdR, th, thR, theadRow, tr } from "@/app/(dashboard)/dashboard/(app)/ui";
import CampaignForm from "../../CampaignForm";

export const metadata: Metadata = { title: "Clip campaign" };
export const dynamic = "force-dynamic";
// "Perbarui views" opens every clip on TikTok
export const maxDuration = 300;

const FILTERS = [
  { key: "pending", label: "Menunggu review" },
  { key: "approved", label: "Disetujui" },
  { key: "rejected", label: "Ditolak" },
  { key: "all", label: "Semua" },
] as const;

const small = "rounded-full border border-line bg-surface px-3 py-1.5 text-sm outline-none placeholder:text-faint focus:border-ink/40";

export default async function ClipCampaignPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ status?: string; ubah?: string; kurang?: string; views?: string }>;
}) {
  await requireClipAdmin();
  const cid = Number((await params).id);
  const d = await campaignDetail(cid);
  if (!d) notFound();
  const { campaign: c, subs, payouts, earnings } = d;
  const query = await searchParams;
  const wanted = query.status;
  const filter = FILTERS.find((f) => f.key === wanted)?.key ?? (subs.some((s) => s.status === "pending") ? "pending" : "all");
  const shown = filter === "all" ? subs : subs.filter((s) => s.status === filter);
  const counts = Object.fromEntries(FILTERS.map((f) => [f.key, f.key === "all" ? subs.length : subs.filter((s) => s.status === f.key).length]));
  const counted = subs.filter((s) => s.status !== "rejected");
  const views = counted.reduce((a, s) => a + s.views, 0);
  const eligible = subs.filter((s) => s.status === "pending" && (earnings.get(s.id)?.value ?? 0) > 0).length;
  const clippers = clipperTotals(d);
  const paid = payouts.reduce((a, p) => a + p.amount, 0);
  const [{ data: sows }, videos] = await Promise.all([
    db().from("yt_campaigns").select("id,name").order("created_at", { ascending: false }),
    recentSourceVideos(),
  ]);
  const names = new Map(clippers.map((r) => [r.clipper_id, r.name]));
  const lastRead = subs.reduce((a, s) => (s.platform === "tiktok" && s.views_checked_at && s.views_checked_at > a ? s.views_checked_at : a), "");
  const refreshable = subs.some((s) => s.platform === "tiktok" && s.status !== "rejected" && !s.locked);
  const [readOk, readDue] = (query.views ?? "").split("-").map(Number);
  const cpm = views > 0 ? (d.used / views) * 1000 : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link href="/clip/admin" className="inline-flex items-center gap-1 text-sm text-ink-soft hover:text-ink"><IconChevronLeft /> Semua campaign</Link>
          <div className="mt-3 flex flex-wrap items-center gap-4">
            <VideoThumb video={c.video} className="h-20 w-36" />
            <div className="min-w-0">
              <div className="text-sm text-faint">
                Video YouTube
                {c.video && <> · <a href={`https://youtu.be/${c.video.id}`} target="_blank" rel="noreferrer" className="hover:underline">buka di YouTube ↗</a></>}
                {c.brand && c.brand !== "Geromball" ? ` · sponsor ${c.brand}` : ""}
              </div>
              <h1 className="text-3xl leading-tight md:text-4xl">{c.name}</h1>
            </div>
          </div>
          <p className="mt-2 text-ink-soft">
            {(Object.entries(c.rates) as [Platform, number][]).map(([p, r]) => `${PLATFORM_LABEL[p]} ${rupiah(r)}/1K`).join(" · ") || "Tarif belum diisi"}
            {` · min ${rupiah(c.min_payout)}`}
            {c.max_payout ? ` · maks ${rupiah(c.max_payout)} per klip` : ""}
            {` · views dikunci H+${c.lock_days}${c.end_date ? ` atau setelah ${fmt.d(c.end_date)}` : ""}`}
          </p>
        </div>
        <StatusDot tone={c.status === "active" ? "good" : c.status === "paused" ? "warn" : "muted"}>{STATUS_LABEL[c.status]}</StatusDot>
      </div>

      {query.kurang && c.status === "draft" && (
        <p role="alert" className="rounded-2xl bg-subtle px-4 py-3 text-sm text-warn">Belum bisa berjalan: isi budget dan minimal satu tarif dulu. Campaign disimpan sebagai Draft.</p>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl bg-surface p-5 lg:col-span-2">
          <div className="text-sm text-ink-soft">Budget clipper</div>
          <div className="mt-2 text-3xl font-semibold tracking-tight tabular-nums"><CountUp value={d.left} format="rupiah" /> <span className="text-base font-normal text-faint">tersisa dari {rupiah(c.budget)}</span></div>
          <BudgetBar budget={c.budget} used={d.used} pending={d.pending} detailed className="mt-4" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
          <Stat label="Total views (klip tidak ditolak)" value={fmt.n(views)} hint={`${counted.length} klip dari ${clippers.length} clipper${cpm !== null ? ` · biaya ${rupiah(cpm)}/1K views` : ""}`} />
          <Stat
            label={c.brand_value ? "Margin (nilai paket − biaya clipper)" : "Sudah dibayar"}
            value={c.brand_value ? rupiah(c.brand_value - d.used) : rupiah(paid)}
            hint={c.brand_value ? `Paket ${rupiah(c.brand_value)} · dibayar ${rupiah(paid)}` : `Terutang ${rupiah(Math.max(0, d.used - paid))}`}
          />
        </div>
      </div>

      <Card
        title="Klip"
        subtitle="Views TikTok ditarik otomatis tiap hari sampai dikunci atau campaign selesai. Instagram, X, dan YouTube diisi manual lewat Ubah."
        action={
          eligible > 0 && (
            <form action={approveEligible}>
              <input type="hidden" name="campaign_id" value={c.id} />
              <SubmitButton className={btnPrimary}>Setujui {eligible} klip yang lolos minimum</SubmitButton>
            </form>
          )
        }
      >
        <div className="mb-4 inline-flex flex-wrap rounded-full bg-subtle p-1 text-sm">
          {FILTERS.map((f) => (
            <Link key={f.key} href={`?status=${f.key}`} className={`whitespace-nowrap rounded-full px-4 py-1.5 ${f.key === filter ? "bg-invert text-on-invert" : "text-ink-soft hover:text-ink"}`}>
              {f.label} <span className="opacity-60">{counts[f.key]}</span>
            </Link>
          ))}
        </div>
        {refreshable && (
          <form action={refreshViews} className="mb-4 flex flex-wrap items-center gap-3 text-sm">
            <input type="hidden" name="campaign_id" value={c.id} />
            <input type="hidden" name="status" value={filter} />
            <SubmitButton className={btnGhost} pendingText="Membaca dari TikTok…">Perbarui views</SubmitButton>
            {query.views === "gagal" ? (
              <span role="alert" className="text-bad">Views gagal diperbarui. Coba lagi sebentar lagi.</span>
            ) : readDue === 0 ? (
              <span className="text-ink-soft">Views baru saja dibaca. Coba lagi setelah satu menit.</span>
            ) : readDue > 0 && readOk === readDue ? (
              <span className="text-good">{readOk} klip diperbarui.</span>
            ) : readDue > 0 ? (
              <span className="text-warn">{readOk} dari {readDue} klip diperbarui. Alasannya ada di klip yang belum terbaca.</span>
            ) : null}
            {lastRead && <span className="text-faint">Terakhir dibaca {new Date(lastRead).toLocaleString("id-ID", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })} WIB</span>}
          </form>
        )}
        {shown.length === 0 ? (
          <p className="text-sm text-faint">Tidak ada klip di sini.</p>
        ) : (
          <TableFrame minWidth={980}>
            <thead>
              <tr className={theadRow}>
                <th className={th}>Clipper & klip</th>
                <th className={th}>Diposting</th>
                <th className={thR}>Views</th>
                <th className={thR}>Nilai / dibayar dari budget</th>
                <th className={th}>Status</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {shown.map((s) => <ClipRow key={s.id} s={s} e={earnings.get(s.id)} />)}
            </tbody>
          </TableFrame>
        )}
      </Card>

      <Card title="Clipper & pembayaran" subtitle="Earnings dihitung dari klip yang disetujui. Catat transfer di sini setelah dibayar. Clipper yang emailnya belum terverifikasi belum bisa dibayar.">
        {clippers.length === 0 ? (
          <p className="text-sm text-faint">Belum ada clipper di campaign ini.</p>
        ) : (
          <TableFrame minWidth={860}>
            <thead>
              <tr className={theadRow}>
                <th className={th}>#</th>
                <th className={th}>Clipper</th>
                <th className={thR}>Klip</th>
                <th className={thR}>Views</th>
                <th className={thR}>Earnings</th>
                <th className={thR}>Dibayar</th>
                <th className={thR}>Terutang</th>
                <th className={th}>Catat transfer</th>
              </tr>
            </thead>
            <tbody>
              {clippers.map((r, i) => {
                const owed = Math.max(0, r.earned - r.paid);
                return (
                  <tr key={r.clipper_id} className={tr}>
                    <td className={`${td} text-faint`}>{i + 1}</td>
                    <td className={td}>{r.name}{r.kind === "internal" && <span className="ml-2 rounded-full bg-subtle px-2 py-0.5 text-xs text-faint">internal</span>}</td>
                    <td className={tdR}>{r.clips}</td>
                    <td className={tdR}>{fmt.n(r.views)}</td>
                    <td className={tdR}>{rupiah(r.earned)}</td>
                    <td className={tdR}>{rupiah(r.paid)}</td>
                    <td className={`${tdR} ${owed > 0 ? "font-semibold" : "text-faint"}`}>{rupiah(owed)}</td>
                    <td className={td}>
                      {!r.verified ? <span className="text-sm text-warn">Email belum diverifikasi</span> : <form action={addPayout} className="flex items-center gap-2">
                        <input type="hidden" name="campaign_id" value={c.id} />
                        <input type="hidden" name="clipper_id" value={r.clipper_id} />
                        <input name="amount" inputMode="numeric" defaultValue={owed > 0 ? owed.toLocaleString("id-ID") : ""} placeholder="Jumlah" aria-label="Jumlah transfer" className={`${small} w-32`} />
                        <SubmitButton className={`${btnGhost} px-3 py-1.5`}>Dibayar</SubmitButton>
                      </form>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableFrame>
        )}
        {payouts.length > 0 && (
          <div className="mt-5">
            <h3 className="mb-2 text-sm font-semibold">Riwayat transfer</h3>
            <ul className="divide-y divide-line text-sm">
              {payouts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2">
                  <span className="w-24 text-faint">{fmt.d(p.paid_at)}</span>
                  <span className="flex-1">{names.get(p.clipper_id) ?? `Clipper ${p.clipper_id}`}{p.note ? ` · ${p.note}` : ""}</span>
                  <span className="tabular-nums">{rupiah(p.amount)}</span>
                  <form action={removePayout}>
                    <input type="hidden" name="id" value={p.id} />
                    <SubmitButton title="Hapus catatan transfer" className="grid h-8 w-8 place-items-center rounded-full text-faint hover:bg-bad-soft hover:text-bad"><IconTrash /></SubmitButton>
                  </form>
                </li>
              ))}
            </ul>
          </div>
        )}
      </Card>

      <Card title="Pengaturan campaign">
        <details open={query.ubah === "1" || c.status === "draft"}>
          <summary className="cursor-pointer text-sm text-ink-soft hover:text-ink">Ubah video, budget, tarif, aturan, dan status</summary>
          <div className="mt-5"><CampaignForm action={updateClipCampaign} campaign={c} videos={videos} sows={sows ?? []} submitLabel="Simpan campaign" /></div>
        </details>
      </Card>
    </div>
  );
}

const STATUS_TONE: Record<Submission["status"], "muted" | "good" | "bad"> = {
  pending: "muted",
  approved: "good",
  rejected: "bad",
};
const STATUS_TEXT: Record<Submission["status"], string> = { pending: "Menunggu", approved: "Disetujui", rejected: "Ditolak" };

function ClipRow({ s, e }: { s: Submission; e?: Earning }) {
  return (
    <tr className={tr}>
      <td className={td}>
        <div className="font-medium">{s.clipper?.name ?? `Clipper ${s.clipper_id}`}</div>
        <a href={s.url} target="_blank" rel="noreferrer" className="text-xs text-ink-soft hover:underline">
          {PLATFORM_LABEL[s.platform]}{s.account ? ` @${s.account}` : ""} ↗
        </a>
        <div className="mt-0.5 text-[11px]">
          {s.owner_checked === "ok" ? (
            <span className="text-good">✓ pemilik video cocok</span>
          ) : s.owner_checked === "mismatch" ? (
            <span className="font-medium text-bad">⚠ diposting akun lain</span>
          ) : (
            <span className="text-faint" title={s.platform === "tiktok" ? "Dicek saat penarikan views berikutnya" : "Buka link dan pastikan diposting dari akun ini"}>
              {s.platform === "tiktok" ? "pemilik dicek saat tarik views" : "cek pemilik manual"}
            </span>
          )}
        </div>
      </td>
      <td className={td}>
        <div>{s.posted_at ? fmt.d(s.posted_at) : <span className="text-faint">–</span>}</div>
        <div className="text-xs text-faint">submit {fmt.d(s.created_at)}</div>
      </td>
      <td className={tdR}>
        <div className="font-semibold">{s.views.toLocaleString("id-ID")}</div>
        <div className="text-xs text-faint" title={s.views_error ?? undefined}>
          {s.views_error ? <span className="text-bad">{s.views_error.startsWith("Video tidak bisa dilihat publik") ? "privat / dihapus" : s.views_error.startsWith("Videonya publik") ? "isi manual (publik)" : "gagal tarik"}</span> : s.views_checked_at ? `cek ${fmt.d(s.views_checked_at)}` : "belum dicek"}
          {s.locked && " · terkunci"}
        </div>
      </td>
      <td className={tdR}>
        <div>{e ? rupiah(e.value) : "–"}</div>
        <div className="text-xs text-faint">
          {e?.belowMin ? "di bawah minimum" : e?.capped ? "kena batas maks" : s.status === "approved" ? `dibayar ${rupiah(e?.earned ?? 0)}` : ""}
        </div>
      </td>
      <td className={td}>
        <StatusDot tone={STATUS_TONE[s.status]}>{STATUS_TEXT[s.status]}</StatusDot>
        {s.reject_reason && <div className="mt-1 max-w-48 text-xs text-faint">{s.reject_reason}</div>}
      </td>
      <td className={td}>
        <div className="flex items-center justify-end gap-1">
          {s.status !== "approved" && (
            <form action={reviewClip}>
              <input type="hidden" name="id" value={s.id} />
              <input type="hidden" name="decision" value="approved" />
              <SubmitButton title="Setujui" className="grid h-8 w-8 place-items-center rounded-full bg-good-soft text-good hover:opacity-80"><IconCheck /></SubmitButton>
            </form>
          )}
          <details className="relative">
            <summary className="cursor-pointer list-none rounded-full px-2 py-1 text-xs text-faint hover:bg-subtle hover:text-ink">Ubah</summary>
            <div className="absolute right-0 z-10 mt-2 w-72 space-y-3 rounded-2xl border border-line bg-surface p-3 shadow-lg">
              {s.status !== "rejected" && (
                <form action={reviewClip} className="space-y-2">
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="decision" value="rejected" />
                  <input name="reason" placeholder="Alasan ditolak" className={`${small} w-full`} />
                  <SubmitButton className="w-full rounded-full bg-bad-soft px-3 py-1.5 text-sm text-bad">Tolak klip</SubmitButton>
                </form>
              )}
              {s.status !== "pending" && (
                <form action={reviewClip}>
                  <input type="hidden" name="id" value={s.id} />
                  <input type="hidden" name="decision" value="pending" />
                  <SubmitButton className={`${btnGhost} w-full py-1.5`}>Kembalikan ke menunggu</SubmitButton>
                </form>
              )}
              <form action={setClipViews} className="space-y-2 border-t border-line pt-3">
                <input type="hidden" name="id" value={s.id} />
                <label className="block text-xs text-faint">Views (isi manual)<input name="views" inputMode="numeric" defaultValue={s.views || ""} className={`${small} mt-1 w-full`} /></label>
                <label className="flex items-center gap-2 text-xs text-ink-soft"><input type="checkbox" name="locked" defaultChecked={s.locked} /> Kunci views (final)</label>
                <SubmitButton className={`${btnPrimary} w-full py-1.5`}>Simpan views</SubmitButton>
              </form>
              <form action={removeClip} className="border-t border-line pt-3">
                <input type="hidden" name="id" value={s.id} />
                <SubmitButton className="w-full rounded-full px-3 py-1.5 text-sm text-bad hover:bg-bad-soft">Hapus klip</SubmitButton>
              </form>
            </div>
          </details>
        </div>
      </td>
    </tr>
  );
}
