import type { Metadata } from "next";
import Link from "next/link";
import { requireClipper } from "@/lib/clip/auth";
import { campaignSummaries, clipperOverview, videoKind } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { rupiah } from "@/lib/clip/earnings";
import { fmt } from "@/lib/dashboard/metrics";
import BudgetBar from "@/components/clip/BudgetBar";
import VideoThumb from "@/components/clip/VideoThumb";
import { Card, Stat, TableFrame, td, tdR, th, thR, theadRow, tr } from "@/app/(dashboard)/dashboard/(app)/ui";
import { withdrawClip } from "../actions";

export const metadata: Metadata = { title: "Campaign" };
export const dynamic = "force-dynamic";

const STATUS: Record<string, { text: string; cls: string }> = {
  pending: { text: "Menunggu review", cls: "bg-subtle text-ink-soft" },
  approved: { text: "Disetujui", cls: "bg-good-soft text-good" },
  rejected: { text: "Ditolak", cls: "bg-bad-soft text-bad" },
};

export default async function ClipperHome() {
  const me = await requireClipper();
  const [campaigns, mine] = await Promise.all([campaignSummaries(["active"]), clipperOverview(me.id)]);
  const owed = Math.max(0, mine.earned - mine.paid);
  const monthYear = new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl md:text-5xl">Campaign <span className="hl">{monthYear}</span></h1>
        <p className="mt-2 text-ink-soft">Pilih campaign, potong klip dari video YouTube-nya, posting di akunmu, lalu submit link-nya. Kamu dibayar per 1.000 views setelah klip disetujui.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Penghasilan disetujui" value={rupiah(mine.earned)} />
        <Stat label="Sudah dibayar" value={rupiah(mine.paid)} />
        <Stat label="Belum dibayar" value={rupiah(owed)} hint={!me.payout_account ? <Link href="/clip/profil" className="underline">Isi rekening dulu</Link> : undefined} />
        <Stat label="Potensi (menunggu review)" value={rupiah(mine.potential)} />
      </div>

      <Card title="Campaign aktif" subtitle={campaigns.length ? "Budget yang sudah terpakai tidak bisa dipakai lagi, jadi submit lebih awal." : undefined}>
        {campaigns.length === 0 ? (
          <p className="text-sm text-faint">Belum ada campaign aktif. Cek lagi nanti.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((s) => (
              <Link key={s.campaign.id} href={`/clip/campaign/${s.campaign.id}`} className="flex flex-col gap-4 rounded-3xl border border-line p-5 transition-colors transition-colors hover:bg-subtle">
                <div className="flex gap-3">
                  <VideoThumb video={s.campaign.video} className="h-20 w-36" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-faint">{videoKind(s.campaign.video)}{s.campaign.brand && s.campaign.brand !== "Geromball" ? ` · ${s.campaign.brand}` : ""}</div>
                    <div className="mt-1 line-clamp-3 font-semibold leading-snug tracking-tight">{s.campaign.name}</div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {(Object.entries(s.campaign.rates) as [Platform, number][]).map(([p, r]) => (
                    <span key={p} className="rate-pill rounded-full px-2.5 py-1 text-xs font-medium">{PLATFORM_LABEL[p]} {rupiah(r)} / 1K views</span>
                  ))}
                </div>
                <BudgetBar budget={s.campaign.budget} used={s.used} />
                <div className="text-xs text-ink-soft">
                  {s.clippers} clipper · {fmt.n(s.views)} views{s.campaign.end_date ? ` · sampai ${fmt.d(s.campaign.end_date)}` : ""}
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>

      <Card title="Klip saya">
        {mine.subs.length === 0 ? (
          <p className="text-sm text-faint">Belum ada klip. Buka campaign di atas untuk submit.</p>
        ) : (
          <TableFrame minWidth={760}>
            <thead>
              <tr className={theadRow}>
                <th className={th}>Klip</th>
                <th className={th}>Campaign</th>
                <th className={thR}>Views</th>
                <th className={thR}>Penghasilan</th>
                <th className={th}>Status</th>
                <th className={th}></th>
              </tr>
            </thead>
            <tbody>
              {mine.subs.map((s) => {
                const e = mine.earnings.get(s.id);
                const c = mine.campaigns.get(s.campaign_id);
                return (
                  <tr key={s.id} className={tr}>
                    <td className={td}>
                      <a href={s.url} target="_blank" rel="noreferrer" className="hover:underline">{PLATFORM_LABEL[s.platform]}{s.account ? ` @${s.account}` : ""} ↗</a>
                      <div className="text-xs text-faint">submit {fmt.d(s.created_at)}</div>
                    </td>
                    <td className={td}>{c?.name ?? "–"}</td>
                    <td className={tdR}>
                      {s.views.toLocaleString("id-ID")}
                      <div className="text-xs text-faint">{s.views_checked_at ? `cek ${fmt.d(s.views_checked_at)}` : "belum dicek"}{s.locked ? " · final" : ""}</div>
                    </td>
                    <td className={tdR}>
                      {s.status === "approved" ? rupiah(e?.earned ?? 0) : s.status === "pending" ? <span className="text-faint">{rupiah(e?.value ?? 0)}</span> : "–"}
                      {e?.belowMin && s.status !== "rejected" && <div className="text-xs text-faint">belum capai minimum</div>}
                    </td>
                    <td className={td}>
                      <span className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${STATUS[s.status].cls}`}>{STATUS[s.status].text}</span>
                      {s.reject_reason && <div className="mt-1 max-w-48 text-xs text-faint">{s.reject_reason}</div>}
                    </td>
                    <td className={td}>
                      {s.status === "pending" && (
                        <form action={withdrawClip}>
                          <input type="hidden" name="id" value={s.id} />
                          <button className="rounded-full px-2 py-1 text-xs text-faint hover:bg-bad-soft hover:text-bad">Tarik</button>
                        </form>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </TableFrame>
        )}
      </Card>
    </div>
  );
}
