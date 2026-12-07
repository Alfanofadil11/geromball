import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireClipper } from "@/lib/clip/auth";
import { campaignDetail } from "@/lib/clip/data";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";
import { rupiah } from "@/lib/clip/earnings";
import { fmt } from "@/lib/dashboard/metrics";
import BudgetBar from "@/components/clip/BudgetBar";
import { Card } from "@/app/(dashboard)/dashboard/(app)/ui";
import { SubmitClipForm } from "../../../AuthForms";

export const metadata: Metadata = { title: "Campaign" };
export const dynamic = "force-dynamic";

export default async function ClipperCampaign({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireClipper();
  const d = await campaignDetail(Number((await params).id));
  if (!d || d.campaign.status === "draft") notFound();
  const c = d.campaign;
  const mine = d.subs.filter((s) => s.clipper_id === me.id);
  const today = new Date().toISOString().slice(0, 10);
  const closed =
    c.status !== "active" ? "Campaign ini sedang tidak menerima klip." :
    c.end_date && c.end_date < today ? "Campaign ini sudah berakhir." :
    d.left <= 0 ? "Budget campaign ini sudah habis." : undefined;
  const rules = (c.rules ?? "").split("\n").map((r) => r.trim()).filter(Boolean);
  const exampleRate = Object.values(c.rates)[0];

  return (
    <div className="space-y-6">
      <div>
        <Link href="/clipper" className="text-sm text-ink-soft hover:text-ink">← Semua campaign</Link>
        <div className="mt-2 text-sm text-faint">{c.brand}</div>
        <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">{c.name}</h1>
        {(c.start_date || c.end_date) && <p className="mt-2 text-ink-soft">{c.start_date ? fmt.d(c.start_date) : "…"} – {c.end_date ? fmt.d(c.end_date) : "selesai"}</p>}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="rounded-3xl bg-surface p-5 lg:col-span-2">
          <div className="text-sm text-ink-soft">Budget campaign</div>
          <BudgetBar budget={c.budget} used={d.used} detailed className="mt-3" />
        </div>
        <div className="rounded-3xl bg-invert p-5 text-on-invert">
          <div className="text-sm opacity-80">Bayaran per 1.000 views</div>
          <div className="mt-2 space-y-1">
            {(Object.entries(c.rates) as [Platform, number][]).map(([p, r]) => (
              <div key={p} className="flex justify-between text-lg font-semibold tabular-nums"><span>{PLATFORM_LABEL[p]}</span><span>{rupiah(r)}</span></div>
            ))}
          </div>
          <div className="mt-3 text-xs opacity-80">
            Minimum {rupiah(c.min_payout)} per klip{c.max_payout ? `, maksimum ${rupiah(c.max_payout)}` : ""}. Views dihitung sampai {c.lock_days} hari setelah posting.
            {exampleRate ? ` Contoh: 50.000 views = ${rupiah(Math.floor(50 * exampleRate))}.` : ""}
          </div>
        </div>
      </div>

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

      <Card title="Submit klip" subtitle="Posting dulu di akunmu, lalu tempel link videonya. Satu link untuk satu klip.">
        <SubmitClipForm campaignId={c.id} disabled={closed} />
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
