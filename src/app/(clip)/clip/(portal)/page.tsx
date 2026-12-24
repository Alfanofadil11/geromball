import type { Metadata } from "next";
import Link from "next/link";
import { requireClipper } from "@/lib/clip/auth";
import { campaignSummaries, clipperAccounts, clipperOverview } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { rupiah } from "@/lib/clip/earnings";
import { fmt } from "@/lib/dashboard/metrics";
import BudgetBar from "@/components/clip/BudgetBar";
import VideoThumb from "@/components/clip/VideoThumb";
import CountUp from "@/components/clip/CountUp";
import StatusDot from "@/components/clip/StatusDot";
import SubmitGuide from "@/components/clip/SubmitGuide";
import { Card, TableFrame, td, tdR, th, thR, theadRow, tr } from "@/app/(dashboard)/dashboard/(app)/ui";
import { withdrawClip } from "../actions";

export const metadata: Metadata = { title: "Campaign" };
export const dynamic = "force-dynamic";

const STATUS: Record<string, { text: string; tone: "muted" | "good" | "bad" }> = {
  pending: { text: "Menunggu review", tone: "muted" },
  approved: { text: "Disetujui", tone: "good" },
  rejected: { text: "Ditolak", tone: "bad" },
};

export default async function ClipperHome() {
  const me = await requireClipper();
  const [campaigns, mine, accounts] = await Promise.all([campaignSummaries(["active"]), clipperOverview(me.id), clipperAccounts(me.id)]);
  const platforms = [...new Set(campaigns.flatMap((s) => Object.keys(s.campaign.rates) as Platform[]))];
  const handles = accounts.filter((a) => a.verified_at && (platforms.length === 0 || platforms.includes(a.platform))).map((a) => a.handle);
  const ready = handles.length > 0 && !!me.email_verified_at && !!me.payout_account;
  const guide = <SubmitGuide open={!ready} platforms={platforms} handles={handles} emailVerified={!!me.email_verified_at} hasPayout={!!me.payout_account} />;
  const owed = Math.max(0, mine.earned - mine.paid);
  const monthYear = new Date().toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "Asia/Jakarta" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl md:text-5xl">Campaign {monthYear}</h1>
        <p className="mt-2 text-ink-soft">Pilih campaign, potong klip dari video YouTube-nya, posting di akunmu, lalu submit link-nya. Kamu dibayar per 1.000 views setelah klip disetujui.</p>
      </div>

      {/* on top while something is left to set up, folded below the figures after that */}
      {!ready && guide}

      {/* scoreboard: one figure that matters (what we still owe you), the rest beside it */}
      <section className="grid gap-6 border-y border-line py-6 md:grid-cols-[1.4fr_repeat(3,1fr)] md:gap-0 md:divide-x md:divide-line">
        <div className="md:pr-8">
          <div className="text-sm text-ink-soft">Belum dibayar</div>
          <div className="mt-2 text-3xl tabular-nums text-accent"><CountUp value={owed} format="rupiah" /></div>
          {!me.email_verified_at && <Link href="/clip/profil#email" className="mt-2 block text-xs text-warn underline hover:text-ink">Verifikasi email dulu supaya bisa dibayar</Link>}
          {!me.payout_account && <Link href="/clip/profil" className="mt-2 inline-block text-xs text-ink-soft underline hover:text-ink">Isi rekening dulu supaya bisa dibayar</Link>}
        </div>
        {[
          { label: "Penghasilan disetujui", value: mine.earned },
          { label: "Sudah dibayar", value: mine.paid },
          { label: "Potensi (menunggu review)", value: mine.potential },
        ].map((x) => (
          <div key={x.label} className="md:px-8">
            <div className="text-sm text-ink-soft">{x.label}</div>
            <div className="mt-2 text-xl tabular-nums"><CountUp value={x.value} format="rupiah" /></div>
          </div>
        ))}
      </section>

      {ready && guide}

      <Card title="Campaign aktif" subtitle={campaigns.length ? "Budget yang sudah terpakai tidak bisa dipakai lagi, jadi submit lebih awal." : undefined}>
        {campaigns.length === 0 ? (
          <p className="text-sm text-faint">Belum ada campaign aktif. Cek lagi nanti.</p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {campaigns.map((s) => (
              <Link key={s.campaign.id} href={`/clip/campaign/${s.campaign.id}`} className="flex flex-col gap-4 rounded-3xl border border-line p-5 clip-card transition-colors">
                <div className="flex gap-3">
                  <VideoThumb video={s.campaign.video} className="h-20 w-36" />
                  <div className="min-w-0 flex-1">
                    <div className="text-xs text-faint">Video YouTube{s.campaign.brand && s.campaign.brand !== "Geromball" ? ` · ${s.campaign.brand}` : ""}</div>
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
                      {s.views_error && <div className="ml-auto mt-1 max-w-56 text-xs text-bad">{s.views_error}</div>}
                    </td>
                    <td className={tdR}>
                      {s.status === "approved" ? rupiah(e?.earned ?? 0) : s.status === "pending" ? <span className="text-faint">{rupiah(e?.value ?? 0)}</span> : "–"}
                      {e?.belowMin && s.status !== "rejected" && <div className="text-xs text-faint">belum capai minimum</div>}
                    </td>
                    <td className={td}>
                      <StatusDot tone={STATUS[s.status].tone}>{STATUS[s.status].text}</StatusDot>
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
