import type { Metadata } from "next";
import Link from "next/link";
import { requireSession } from "@/lib/dashboard/auth";
import { db } from "@/lib/dashboard/db";
import { fmt } from "@/lib/dashboard/metrics";
import { CLIPPER_COLUMNS, type Clipper } from "@/lib/clip/auth";
import { STATUS_LABEL, campaignSummaries } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { rupiah } from "@/lib/clip/earnings";
import BudgetBar from "@/components/clip/BudgetBar";
import { createClipCampaign, updateClipper } from "../../clip-actions";
import { IconPlus } from "../icons";
import SubmitButton from "../SubmitButton";
import { Card, TableFrame, btnGhost, td, tdR, th, thR, theadRow, tr } from "../ui";
import CampaignForm from "./CampaignForm";

export const metadata: Metadata = { title: "Clip Rewards" };
export const dynamic = "force-dynamic";

const STATUS_STYLE: Record<string, string> = {
  active: "bg-good-soft text-good",
  draft: "bg-subtle text-faint",
  paused: "bg-subtle text-warn",
  ended: "bg-subtle text-ink-soft",
};

export default async function ClipPage() {
  await requireSession();
  const [summaries, { data: sows }, { data: clippers }, { data: subs }] = await Promise.all([
    campaignSummaries(),
    db().from("yt_campaigns").select("id,name").order("created_at", { ascending: false }),
    db().from("clip_clippers").select(CLIPPER_COLUMNS).order("created_at", { ascending: false }),
    db().from("clip_submissions").select("clipper_id,views,status").neq("status", "rejected"),
  ]);
  const perClipper = new Map<number, { clips: number; views: number }>();
  for (const s of subs ?? []) {
    const r = perClipper.get(s.clipper_id) ?? { clips: 0, views: 0 };
    r.clips += 1;
    r.views += Number(s.views);
    perClipper.set(s.clipper_id, r);
  }
  const waiting = summaries.reduce((a, s) => a + s.waiting, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Clip Rewards</h1>
          <p className="mt-2 text-ink-soft">
            Campaign clipper dengan budget dan tarif per 1.000 views. Clipper mendaftar dan submit klip di{" "}
            <Link href="/clipper" className="underline" target="_blank">/clipper</Link>.
          </p>
        </div>
        {waiting > 0 && <span className="rounded-full bg-invert px-3 py-1.5 text-sm font-medium text-on-invert">{waiting} klip menunggu review</span>}
      </div>

      {summaries.length === 0 ? (
        <Card><p className="text-sm text-faint">Belum ada campaign. Buat yang pertama di bawah.</p></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {summaries.map((s) => (
            <Link key={s.campaign.id} href={`/dashboard/clip/${s.campaign.id}`} className="flex flex-col gap-4 rounded-3xl bg-surface p-5 transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="text-xs text-faint">{s.campaign.brand}</div>
                  <div className="text-lg font-semibold tracking-tight">{s.campaign.name}</div>
                </div>
                <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-medium ${STATUS_STYLE[s.campaign.status]}`}>{STATUS_LABEL[s.campaign.status]}</span>
              </div>
              <BudgetBar budget={s.campaign.budget} used={s.used} pending={s.pending} />
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
                <span>{fmt.n(s.views)} views</span>
                <span>{s.clips} klip · {s.clippers} clipper</span>
                {s.waiting > 0 && <span className="font-medium text-ink">{s.waiting} menunggu review</span>}
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.entries(s.campaign.rates) as [Platform, number][]).map(([p, r]) => (
                  <span key={p} className="rounded-full bg-subtle px-2.5 py-1 text-xs text-ink-soft">{PLATFORM_LABEL[p]} {rupiah(r)}/1K</span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      )}

      <Card title="Campaign baru">
        <details>
          <summary className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-subtle px-3 py-1.5 text-sm text-ink-soft hover:text-ink"><IconPlus /> Buat campaign</summary>
          <div className="mt-5"><CampaignForm action={createClipCampaign} sows={sows ?? []} submitLabel="Buat campaign" /></div>
        </details>
      </Card>

      <Card title="Clipper" subtitle={`${clippers?.length ?? 0} terdaftar. Internal = akun farm Geromball.`}>
        {(clippers?.length ?? 0) === 0 ? (
          <p className="text-sm text-faint">Belum ada clipper. Bagikan link /clipper/daftar ke clipper.</p>
        ) : (
          <TableFrame minWidth={820}>
            <thead>
              <tr className={theadRow}>
                <th className={th}>Nama</th>
                <th className={th}>Kontak</th>
                <th className={th}>Rekening / e-wallet</th>
                <th className={thR}>Klip</th>
                <th className={thR}>Views</th>
                <th className={th}>Tipe & status</th>
              </tr>
            </thead>
            <tbody>
              {(clippers as Clipper[]).map((c) => {
                const t = perClipper.get(c.id);
                return (
                  <tr key={c.id} className={tr}>
                    <td className={td}><div className="font-medium">{c.name}</div><div className="text-xs text-faint">sejak {fmt.d(c.created_at)}</div></td>
                    <td className={td}><div>{c.email}</div><div className="text-xs text-faint">{c.phone ?? "–"}</div></td>
                    <td className={td}>{c.payout_method ? `${c.payout_method} · ${c.payout_account ?? ""}` : <span className="text-faint">Belum diisi</span>}</td>
                    <td className={tdR}>{t?.clips ?? 0}</td>
                    <td className={tdR}>{fmt.n(t?.views ?? 0)}</td>
                    <td className={td}>
                      <form action={updateClipper} className="flex items-center gap-2">
                        <input type="hidden" name="id" value={c.id} />
                        <select name="kind" defaultValue={c.kind} aria-label="Tipe" className="rounded-full border border-line bg-surface px-2 py-1 text-xs">
                          <option value="community">Komunitas</option>
                          <option value="internal">Internal</option>
                        </select>
                        <select name="status" defaultValue={c.status} aria-label="Status" className="rounded-full border border-line bg-surface px-2 py-1 text-xs">
                          <option value="active">Aktif</option>
                          <option value="blocked">Diblokir</option>
                        </select>
                        <SubmitButton className={`${btnGhost} px-3 py-1 text-xs`}>Simpan</SubmitButton>
                      </form>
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
