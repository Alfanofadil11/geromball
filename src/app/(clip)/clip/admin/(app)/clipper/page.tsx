import type { Metadata } from "next";
import { requireClipAdmin } from "@/lib/clip/admin-auth";
import { CLIPPER_COLUMNS, type Clipper } from "@/lib/clip/auth";
import { db } from "@/lib/dashboard/db";
import { fmt } from "@/lib/dashboard/metrics";
import SubmitButton from "@/app/(dashboard)/dashboard/(app)/SubmitButton";
import { Card, TableFrame, btnGhost, td, tdR, th, thR, theadRow, tr } from "@/app/(dashboard)/dashboard/(app)/ui";
import { updateClipper, verifyAccount } from "../../actions";
import { allAccounts, type ClipAccount } from "@/lib/clip/data";
import { PLATFORM_LABEL } from "@/lib/clip/links";

export const metadata: Metadata = { title: "Clipper" };
export const dynamic = "force-dynamic";

export default async function AdminClippers() {
  await requireClipAdmin();
  const [{ data: clippers, error }, { data: subs }, accounts] = await Promise.all([
    db().from("clip_clippers").select(CLIPPER_COLUMNS).order("created_at", { ascending: false }),
    db().from("clip_submissions").select("clipper_id,views,status").neq("status", "rejected"),
    allAccounts(),
  ]);
  const accountsOf = new Map<number, ClipAccount[]>();
  for (const a of accounts) accountsOf.set(a.clipper_id, [...(accountsOf.get(a.clipper_id) ?? []), a]);
  if (error) throw error;
  const perClipper = new Map<number, { clips: number; views: number }>();
  for (const s of subs ?? []) {
    const r = perClipper.get(s.clipper_id) ?? { clips: 0, views: 0 };
    r.clips += 1;
    r.views += Number(s.views);
    perClipper.set(s.clipper_id, r);
  }
  const list = (clippers ?? []) as Clipper[];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-4xl md:text-5xl">Clipper terdaftar</h1>
        <p className="mt-2 text-ink-soft">Clipper mendaftar sendiri di /clip/daftar. Tandai akun farm Geromball sebagai Internal, dan blokir akun yang curang.</p>
      </div>
      <Card title={`${list.length} terdaftar`}>
        {list.length === 0 ? (
          <p className="text-sm text-faint">Belum ada clipper. Bagikan link /clip/daftar ke clipper.</p>
        ) : (
          <TableFrame minWidth={1040}>
            <thead>
              <tr className={theadRow}>
                <th className={th}>Nama</th>
                <th className={th}>Kontak</th>
                <th className={th}>Akun sosial</th>
                <th className={th}>Rekening / e-wallet</th>
                <th className={thR}>Klip</th>
                <th className={thR}>Views</th>
                <th className={th}>Tipe & status</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => {
                const t = perClipper.get(c.id);
                return (
                  <tr key={c.id} className={tr}>
                    <td className={td}><div className="font-medium">{c.name}</div><div className="text-xs text-faint">sejak {fmt.d(c.created_at)}</div></td>
                    <td className={td}><div>{c.email}</div><div className={`text-xs ${c.email_verified_at ? "text-good" : "text-faint"}`}>{c.email_verified_at ? "✓ Gmail terverifikasi" : "Gmail belum diverifikasi"}</div><div className="text-xs text-faint">{c.phone ?? "–"}</div></td>
                    <td className={td}>
                      <div className="space-y-1">
                        {(accountsOf.get(c.id) ?? []).map((a) => (
                          <form key={a.id} action={verifyAccount} className="flex items-center gap-2 text-xs">
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="verify" value={a.verified_at ? "0" : "1"} />
                            <span className={a.verified_at ? "text-good" : "text-faint"}>{a.verified_at ? "✓" : "○"}</span>
                            <span>{PLATFORM_LABEL[a.platform]} @{a.handle}</span>
                            <SubmitButton
                              className="rounded-full px-2 py-0.5 text-faint underline hover:text-ink"
                              title={a.verified_at ? `Diverifikasi ${a.verified_by === "admin" ? "admin" : "lewat bio"}. Klik untuk batalkan.` : `Kode ${a.code} belum terbaca di bio. Klik untuk verifikasi manual.`}
                            >
                              {a.verified_at ? "batalkan" : "verifikasi"}
                            </SubmitButton>
                          </form>
                        ))}
                        {!accountsOf.get(c.id)?.length && <span className="text-xs text-faint">Belum ada</span>}
                      </div>
                    </td>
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
