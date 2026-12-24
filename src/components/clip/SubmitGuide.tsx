import Link from "next/link";
import { PLATFORM_LABEL, type Platform } from "@/lib/clip/links";

const link = "font-medium text-ink underline";

function Step({ n, title, done, children }: { n: number; title: string; done?: boolean; children: React.ReactNode }) {
  return (
    <li className="flex gap-4 py-3">
      <span className={`w-5 flex-none text-right tabular-nums ${done ? "text-good" : "text-faint"}`} aria-hidden>{done ? "✓" : n}</span>
      <div className="min-w-0">
        <div className="font-medium">{title}</div>
        <div className="mt-0.5 text-sm text-ink-soft">{children}</div>
      </div>
    </li>
  );
}

/**
 * How a clip gets accepted and paid, with this clipper's own progress. Every line mirrors a check in
 * submitClip or addPayout, so change them together.
 */
export default function SubmitGuide({
  open,
  platforms,
  handles,
  emailVerified,
  hasPayout,
}: {
  open: boolean;
  /** platforms the running campaigns accept */
  platforms: Platform[];
  /** the clipper's verified accounts on those platforms */
  handles: string[];
  emailVerified: boolean;
  hasPayout: boolean;
}) {
  const label = platforms.map((p) => PLATFORM_LABEL[p]).join(" atau ") || "media sosial";
  const verified = handles.length > 0;
  return (
    <details open={open} className="group rounded-[28px] bg-surface p-5 md:p-6">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 [&::-webkit-details-marker]:hidden">
        <h2 className="text-lg font-semibold tracking-tight">Cara submit klip sampai dibayar</h2>
        <span className="text-sm text-ink-soft underline">
          <span className="group-open:hidden">Buka</span>
          <span className="hidden group-open:inline">Tutup</span>
        </span>
      </summary>

      <ol className="mt-3 divide-y divide-line">
        <Step n={1} title={`Verifikasi akun ${label}`} done={verified}>
          {verified ? (
            <>{handles.map((h) => `@${h}`).join(", ")} sudah terverifikasi.</>
          ) : (
            <>Buka <Link href="/clip/profil#akun" className={link}>Profil</Link>, tambah username-mu, tempel kode GRB di bio, lalu klik Cek bio.</>
          )}
        </Step>
        <Step n={2} title="Potong klip dari video campaign">Pilih campaign di bawah. Klip dari video lain akan ditolak.</Step>
        <Step n={3} title={`Posting di ${label}`}>Pakai akun yang sudah terverifikasi. Akun dan videonya harus publik.</Step>
        <Step n={4} title="Submit link videonya">Buka campaign, lalu tempel link di bagian Submit klip. Boleh submit banyak klip, asal videonya berbeda.</Step>
        <Step n={5} title="Tunggu review admin">Setelah disetujui, klipmu dibayar kalau mencapai minimum views campaign. Jangan hapus atau privat videonya.</Step>
        <Step n={6} title="Lengkapi data pembayaran" done={emailVerified && hasPayout}>
          {emailVerified && hasPayout ? (
            <>Email terverifikasi dan rekening sudah diisi.</>
          ) : (
            <>
              {!emailVerified && <><Link href="/clip/profil#email" className={link}>Verifikasi email</Link>{hasPayout ? " " : " dan "}</>}
              {!hasPayout && <><Link href="/clip/profil#rekening" className={link}>{emailVerified ? "Isi rekening" : "isi rekening"}</Link> </>}
              di Profil sebelum campaign selesai.
            </>
          )}
        </Step>
      </ol>
    </details>
  );
}
