import type { Metadata } from "next";
import GoogleSignIn from "@/components/clip/GoogleSignIn";
import { requireClipper } from "@/lib/clip/auth";
import { clipperAccounts } from "@/lib/clip/data";
import { PLATFORM_LABEL } from "@/lib/clip/links";
import { Card } from "@/app/(dashboard)/dashboard/(app)/ui";
import SubmitButton from "@/app/(dashboard)/dashboard/(app)/SubmitButton";
import { AddAccountForm, ProfileForm } from "../../Forms";
import { checkAccount, removeAccount } from "../../actions";

export const metadata: Metadata = { title: "Profil" };
export const dynamic = "force-dynamic";

export default async function ClipperProfile() {
  const me = await requireClipper();
  const accounts = await clipperAccounts(me.id);
  return (
    <div className="space-y-6">
      <h1 className="text-4xl md:text-5xl">Profil & pembayaran</h1>

      <div id="email">
        {me.email_verified_at ? (
          <Card title="Email">
            <p className="break-words text-sm text-good">✓ {me.email} terverifikasi</p>
          </Card>
        ) : (
          <Card title="Verifikasi email" subtitle="Wajib sebelum penghasilanmu bisa dibayar. Kamu tetap bisa submit klip sebelum verifikasi.">
            <p className="break-words text-sm text-ink-soft">
              {me.email.endsWith("@gmail.com")
                ? `Klik tombol di bawah, lalu pilih ${me.email}.`
                : `Klik tombol di bawah, lalu pilih Gmail aktifmu. Gmail itu akan menggantikan ${me.email} sebagai email akunmu.`}
            </p>
            <div className="max-w-sm"><GoogleSignIn verify /></div>
          </Card>
        )}
      </div>

      <Card
        title="Akun media sosial"
        subtitle="Klip hanya diterima dari akun yang sudah terverifikasi milikmu. Caranya: tambah akun, tempel kodenya di bio, lalu klik Cek bio. Setelah terverifikasi, kodenya boleh dihapus dari bio."
      >
        <div id="akun" className="space-y-3">
          {accounts.map((a) => (
            <div key={a.id} className="flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-subtle px-4 py-3">
              <div className="min-w-0 flex-1">
                <div className="font-medium">
                  <span className="text-faint">{PLATFORM_LABEL[a.platform]}</span> @{a.handle}
                </div>
                {a.verified_at ? (
                  <div className="mt-0.5 text-xs text-good">Terverifikasi{a.verified_by === "admin" ? " oleh admin" : " lewat bio"}</div>
                ) : (
                  <div className="mt-1 text-sm text-ink-soft">
                    Tempel kode ini di bio: <code className="rounded-md bg-subtle px-1.5 py-0.5 font-semibold tracking-wider text-ink">{a.code}</code>
                    {a.last_check_error && <div className="mt-1 text-xs text-bad">{a.last_check_error}</div>}
                  </div>
                )}
              </div>
              {a.verified_at ? (
                <span className="rounded-full bg-good-soft px-3 py-1 text-xs font-medium text-good">✓ Terverifikasi</span>
              ) : (
                <form action={checkAccount}>
                  <input type="hidden" name="id" value={a.id} />
                  <SubmitButton className="rounded-full bg-invert px-4 py-2 text-sm font-medium text-on-invert" pendingText="Mengecek…">Cek bio</SubmitButton>
                </form>
              )}
              <form action={removeAccount}>
                <input type="hidden" name="id" value={a.id} />
                <button className="rounded-full px-3 py-2 text-sm text-faint hover:text-bad">Hapus</button>
              </form>
            </div>
          ))}
          {accounts.length === 0 && <p className="text-sm text-faint">Belum ada akun. Tambahkan akun TikTok atau Instagram yang kamu pakai untuk posting klip.</p>}
          <AddAccountForm />
        </div>
      </Card>

      <div id="rekening">
        <Card title="Data diri dan rekening" subtitle={`Akun: ${me.email}. Penghasilan ditransfer ke rekening atau e-wallet ini.`}>
          <ProfileForm defaults={me} />
        </Card>
      </div>
    </div>
  );
}
