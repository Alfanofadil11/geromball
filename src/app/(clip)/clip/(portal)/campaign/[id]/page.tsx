import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireClipper } from "@/lib/clip/auth";
import { campaignDetail, clipperAccounts, terms, videoKind } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { clipValue, rupiah } from "@/lib/clip/earnings";
import { fmt } from "@/lib/dashboard/metrics";
import BudgetBar from "@/components/clip/BudgetBar";
import { Card } from "@/app/(dashboard)/dashboard/(app)/ui";
import { SubmitClipForm } from "../../../Forms";

export const metadata: Metadata = { title: "Campaign" };
export const dynamic = "force-dynamic";

export default async function ClipperCampaign({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireClipper();
  const d = await campaignDetail(Number((await params).id));
  if (!d || d.campaign.status === "draft") notFound();
  const c = d.campaign;
  const mine = d.subs.filter((s) => s.clipper_id === me.id);
  const platforms = Object.keys(c.rates) as Platform[];
  const verified = (await clipperAccounts(me.id)).filter((a) => a.verified_at && platforms.includes(a.platform));
  const pickable = verified.filter((a) => a.platform !== "tiktok");
  const today = new Date().toISOString().slice(0, 10);
  const closed =
    c.status !== "active" ? "Campaign ini sedang tidak menerima klip." :
    c.end_date && c.end_date < today ? "Campaign ini sudah berakhir." :
    d.left <= 0 ? "Budget campaign ini sudah habis." : undefined;
  const rules = (c.rules ?? "").split("\n").map((r) => r.trim()).filter(Boolean);
  const firstPlatform = (Object.keys(c.rates) as Platform[])[0];
  const example = firstPlatform ? clipValue(terms(c), firstPlatform, 50_000).value : null;

  return (
    <div className="space-y-6">
      <div>
        <Link href="/clip" className="text-sm text-ink-soft hover:text-ink">← Semua campaign</Link>
        <div className="mt-2 text-sm text-faint">{videoKind(c.video)}{c.brand && c.brand !== "Geromball" ? ` · sponsor ${c.brand}` : ""}</div>
        <h1 className="text-3xl leading-tight md:text-4xl">{c.name}</h1>
        {(c.start_date || c.end_date) && <p className="mt-2 text-ink-soft">{c.start_date ? fmt.d(c.start_date) : "…"} – {c.end_date ? fmt.d(c.end_date) : "selesai"}</p>}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="rounded-3xl bg-surface p-5 lg:col-span-2">
          <div className="text-sm text-ink-soft">Budget campaign</div>
          <BudgetBar budget={c.budget} used={d.used} detailed className="mt-3" />
        </section>
        <div className="card-accent rounded-3xl p-5">
          <div className="text-sm text-ink-soft">Bayaran per 1.000 views</div>
          <div className="mt-2 space-y-1">
            {(Object.entries(c.rates) as [Platform, number][]).map(([p, r]) => (
              <div key={p} className="flex justify-between text-lg font-semibold tabular-nums"><span>{PLATFORM_LABEL[p]}</span><span>{rupiah(r)}</span></div>
            ))}
          </div>
          <div className="mt-3 text-xs opacity-80">
            Minimum {rupiah(c.min_payout)} per klip{c.max_payout ? `, maksimum ${rupiah(c.max_payout)}` : ""}. Views dihitung sampai {c.lock_days} hari setelah posting{c.end_date ? " atau sampai campaign selesai, mana yang lebih dulu" : ""}.
            {example !== null && firstPlatform ? ` Contoh: 50.000 views di ${PLATFORM_LABEL[firstPlatform]} = ${rupiah(example)}.` : ""}
          </div>
        </div>
      </div>

      {c.video && (
        <Card title="Video sumber" subtitle="Potong klipmu dari video ini. Klip dari video lain akan ditolak.">
          <div className="aspect-video overflow-hidden rounded-2xl bg-subtle">
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${c.video.id}`}
              title={c.video.title}
              className="h-full w-full"
              allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
          <a href={`https://youtu.be/${c.video.id}`} target="_blank" rel="noreferrer" className="mt-3 inline-flex rounded-full bg-subtle px-4 py-2 text-sm hover:text-ink">Buka di YouTube ↗</a>
        </Card>
      )}

      {(c.brief || rules.length > 0) && (
        <Card title="Brief & aturan">
          {c.brief && <p className="whitespace-pre-line text-sm text-ink-soft">{c.brief}</p>}
          {rules.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
              {rules.map((r) => <li key={r}>{r}</li>)}
            </ul>
          )}
          <p className="mt-3 text-xs text-faint">Klip yang melanggar aturan atau memakai views palsu akan ditolak dan tidak dibayar.</p>
        </Card>
      )}

      <Card title="Submit klip" subtitle="Posting dulu di akun terverifikasimu, lalu tempel link videonya. Satu video hanya bisa disubmit sekali.">
        {!closed && verified.length === 0 ? (
          <p className="rounded-2xl bg-subtle px-4 py-3 text-sm text-ink-soft">
            Kamu belum punya akun {platforms.map((p) => PLATFORM_LABEL[p]).join(" / ")} yang terverifikasi.{" "}
            <Link href="/clip/profil#akun" className="font-medium text-ink underline">Verifikasi akun dulu</Link> (taruh kode di bio), lalu kembali ke sini.
          </p>
        ) : (
          <>
            <SubmitClipForm campaignId={c.id} disabled={closed} accounts={pickable.map(({ id, platform, handle }) => ({ id, platform, handle }))} />
            <p className="mt-2 text-xs text-faint">Akun terverifikasi: {verified.map((a) => `${PLATFORM_LABEL[a.platform]} @${a.handle}`).join(", ") || "-"}. Klip dari akun lain akan ditolak.</p>
          </>
        )}
      </Card>

      <Card title={`Klipmu di campaign ini (${mine.length})`}>
        {mine.length === 0 ? (
          <p className="text-sm text-faint">Belum ada.</p>
        ) : (
          <ul className="divide-y divide-line text-sm">
            {mine.map((s) => {
              const e = d.earnings.get(s.id);
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 py-3">
                  <a href={s.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate hover:underline">{PLATFORM_LABEL[s.platform]}{s.account ? ` @${s.account}` : ""} ↗</a>
                  <span className="tabular-nums text-ink-soft">{s.views.toLocaleString("id-ID")} views</span>
                  <span className="w-32 text-right tabular-nums">{s.status === "approved" ? rupiah(e?.earned ?? 0) : s.status === "rejected" ? "Ditolak" : `± ${rupiah(e?.value ?? 0)}`}</span>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
