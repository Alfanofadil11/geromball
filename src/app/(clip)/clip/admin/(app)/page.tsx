import type { Metadata } from "next";
import Link from "next/link";
import { requireClipAdmin } from "@/lib/clip/admin-auth";
import { db } from "@/lib/dashboard/db";
import { fmt } from "@/lib/dashboard/metrics";
import { STATUS_LABEL, campaignSummaries, recentSourceVideos, videoKind } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { rupiah } from "@/lib/clip/earnings";
import BudgetBar from "@/components/clip/BudgetBar";
import VideoThumb from "@/components/clip/VideoThumb";
import StatusDot from "@/components/clip/StatusDot";
import SubmitButton from "@/app/(dashboard)/dashboard/(app)/SubmitButton";
import { IconPlus } from "@/app/(dashboard)/dashboard/(app)/icons";
import { Card, btnGhost } from "@/app/(dashboard)/dashboard/(app)/ui";
import { createClipCampaign, createFromVideo, syncVideos } from "../actions";
import CampaignForm from "./CampaignForm";

export const metadata: Metadata = { title: "Admin" };
export const dynamic = "force-dynamic";
// "Ambil video terbaru" reads the whole channel, about 35 seconds
export const maxDuration = 300;

const STATUS_TONE: Record<string, "good" | "muted" | "warn"> = {
  active: "good",
  draft: "muted",
  paused: "warn",
  ended: "muted",
};

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ sync?: string }> }) {
  await requireClipAdmin();
  const { sync } = await searchParams;
  const [summaries, videos, { data: sows }] = await Promise.all([
    campaignSummaries(),
    recentSourceVideos(),
    db().from("yt_campaigns").select("id,name").order("created_at", { ascending: false }),
  ]);
  const withCampaign = new Set(summaries.map((s) => s.campaign.source_video_id).filter(Boolean));
  const fresh = videos.filter((v) => !withCampaign.has(v.id)).slice(0, 8);
  const waiting = summaries.reduce((a, s) => a + s.waiting, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl md:text-5xl">Campaign clipper</h1>
          <p className="mt-2 max-w-3xl text-ink-soft">Setiap campaign dibuat dari satu video YouTube Geromball, baik video biasa maupun live reaction. Clipper memotong klip dari video itu.</p>
        </div>
        {waiting > 0 && <span className="mono text-sm text-accent">{waiting} klip menunggu review</span>}
      </div>

      {summaries.length === 0 ? (
        <Card><p className="text-sm text-faint">Belum ada campaign. Pilih video di bawah untuk membuat yang pertama.</p></Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {summaries.map((s) => (
            <Link key={s.campaign.id} href={`/clip/admin/campaign/${s.campaign.id}`} className="clip-card flex flex-col gap-4 rounded-3xl bg-surface p-5 transition-shadow">
              <div className="flex gap-3">
                <VideoThumb video={s.campaign.video} className="h-16 w-28" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-faint">
                    <span>{videoKind(s.campaign.video)}</span>
                    <StatusDot tone={STATUS_TONE[s.campaign.status]}>{STATUS_LABEL[s.campaign.status]}</StatusDot>
                  </div>
                  <div className="mt-1 line-clamp-2 font-semibold leading-snug tracking-tight">{s.campaign.name}</div>
                </div>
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

      <Card title="Video YouTube terbaru tanpa campaign" subtitle="Video baru masuk otomatis tiap pagi. Baru saja upload? Ambil sekarang. Satu klik membuat draft campaign dengan budget dan tarif campaign terakhir. Cek dulu, lalu aktifkan.">
        <form action={syncVideos} className="mb-4 flex flex-wrap items-center gap-3">
          <SubmitButton className={btnGhost} pendingText="Mengambil dari YouTube, sekitar 35 detik…">Ambil video terbaru</SubmitButton>
          {sync === "ok" && <span className="text-sm text-good">Daftar video sudah diperbarui. Live atau premiere baru muncul setelah selesai tayang.</span>}
          {sync === "gagal" && <span className="text-sm text-bad">YouTube gagal dibaca. Coba lagi sebentar lagi.</span>}
        </form>
        {fresh.length === 0 ? (
          <p className="text-sm text-faint">Semua video 60 hari terakhir sudah punya campaign.</p>
        ) : (
          <ul className="divide-y divide-line">
            {fresh.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center gap-3 py-3">
                <VideoThumb video={v} />
                <div className="min-w-0 flex-1 basis-56">
                  <a href={`https://youtu.be/${v.id}`} target="_blank" rel="noreferrer" className="line-clamp-2 text-sm font-medium hover:underline">{v.title}</a>
                  <div className="mt-0.5 text-xs text-faint">{videoKind(v)} · {fmt.d(v.published_at)} · {fmt.n(v.views)} views</div>
                </div>
                <form action={createFromVideo}>
                  <input type="hidden" name="video_id" value={v.id} />
                  <SubmitButton className={`${btnGhost} inline-flex items-center gap-1`} pendingText="Membuat…"><IconPlus /> Buat campaign</SubmitButton>
                </form>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card title="Campaign baru (atur lengkap)">
        <details>
          <summary className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-subtle px-3 py-1.5 text-sm text-ink-soft hover:text-ink"><IconPlus /> Buka form</summary>
          <div className="mt-5"><CampaignForm action={createClipCampaign} videos={videos} sows={sows ?? []} submitLabel="Buat campaign" /></div>
        </details>
      </Card>
    </div>
  );
}
