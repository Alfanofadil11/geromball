import type { CSSProperties, ReactNode } from "react";
import type { ContentPlan } from "@/lib/sponsorships/types";
import { inter, interTight } from "../../report/[slug]/fonts";
import ReportNav from "../../report/[slug]/ReportNav";
import PlanCalculator from "./PlanCalculator";

// Content-program proposal in the same article layout as the mini soccer sponsorship:
// content first (last phase's results, episode, new programs, schedule, examples), then every price at the
// bottom: formats, creative series, packages, package bonuses, add-ons.

const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 1 })} rb`);
const rp = (n: number) => (n >= 1e9 ? `Rp${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M` : `Rp${(n / 1e6).toLocaleString("id-ID")} jt`);

const SECTIONS = [
  { id: "fase-2", label: "Hasil Fase 2" },
  { id: "episode", label: "Isi episode" },
  { id: "jadwal", label: "Jadwal" },
  { id: "bukti", label: "Contoh episode" },
  { id: "program", label: "Harga program" },
  { id: "creative", label: "Long form creative" },
  { id: "paket", label: "Pilihan paket" },
  { id: "bonus", label: "Bonus paket" },
  { id: "addon", label: "Add-on" },
  { id: "rewards", label: "Geromball Rewards" },
  { id: "kontak", label: "Kontak" },
];

const discountPct = (k: { price: number; normal: number }) => `${(Math.round((1 - k.price / k.normal) * 1000) / 10).toLocaleString("id-ID")}%`;

function Sec({ id, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} className="rp-sec" aria-labelledby={`${id}-t`}>
      <h2 id={`${id}-t`} className="rp-h2">
        {title}
      </h2>
      {lead && <p className="rp-lead">{lead}</p>}
      {children}
    </section>
  );
}

export default function ContentPlanView({ p }: { p: ContentPlan }) {
  const pal = p.palette;
  const vars = {
    "--rx": p.clientColor.fill,
    "--rx-bar": p.clientColor.onDark,
    ...(pal ? { "--t1": pal[0], "--t2": pal[1], "--t3": pal[2], "--t4": pal[3], "--t5": pal[4], "--ok": pal[0] } : {}),
  } as CSSProperties;
  const [review, mm, piramida] = p.formats;
  const episodes = (q: ContentPlan["packages"][number]["qty"]) => q.review + q.mm + q.piramida;
  const target = (q: ContentPlan["packages"][number]["qty"]) => q.review * review.guarantee + q.mm * mm.guarantee + q.piramida * piramida.guarantee;

  return (
    <main className={`rp sp cp ${inter.variable} ${interTight.variable}`} style={vars} id="top">
      <ReportNav agency={p.agency} client={p.client} sections={SECTIONS} />

      <header className="rp-hero">
        <h1 className="rp-h1">
          <span className="rp-hl">{p.client}</span> × Geromball 2027
        </h1>
        <p className="rp-lead">{p.lede}</p>
        <p className="rp-byline">
          Oleh {p.agency} · {p.dated}
        </p>
        <div className="sp-strip">
          {p.photos.map((x) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={x.src} src={x.src} alt={x.label} />
          ))}
        </div>
      </header>

      <Sec id="fase-2" title={p.recap.title} lead={p.recap.lead}>
        <ul className="sp-promises">
          {p.recap.stats.map((s) => (
            <li key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
              <em>{s.note}</em>
            </li>
          ))}
        </ul>
      </Sec>

      <Sec id="episode" title="Isi setiap episode" lead={p.episode.line}>
        <div className="cp-tree">
          {p.episode.parts
            .filter((x) => !x.free)
            .map((x) => (
              <div key={x.name} className="cp-tree-root">
                <b>
                  {x.qty} {x.name}
                </b>
                <span>{x.detail}</span>
              </div>
            ))}
          <div className="cp-tree-kids">
            {p.episode.parts
              .filter((x) => x.free)
              .map((x) => (
                <div key={x.name}>
                  <small>Bonus paket</small>
                  <b>
                    {x.qty} {x.name}
                  </b>
                  <span>{x.detail}</span>
                </div>
              ))}
          </div>
        </div>
      </Sec>

      <Sec id="jadwal" title="Jadwal tayang" lead={p.schedule.note}>
        <div className="sp-rundown cp-sched">
          <table>
            <thead>
              <tr>
                <th>Bulan</th>
                <th>Pojok Debat Review</th>
                <th>Menjadi Manajer</th>
                <th>Piramida Sepakbola</th>
              </tr>
            </thead>
            <tbody>
              {p.schedule.rows.map((r) => (
                <tr key={r.month}>
                  <td>
                    <b>{r.month}</b>
                  </td>
                  <td>{r.review}</td>
                  <td>{r.mm}</td>
                  <td>{r.piramida}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sp-note">Tabel di atas adalah perkiraan untuk paket Setengah Musim. Di paket 1 Tahun, Menjadi Manajer dan Piramida Sepakbola tetap 1 episode per bulan sampai Desember.</p>
      </Sec>

      <Sec id="bukti" title="Contoh episode" lead="Episode di bawah ini tayang di YouTube Geromball tahun ini, masing-masing dari Menjadi Manajer, Piramida Sepakbola, dan Pojok Debat Review.">
        <div className="sp-refs cp-refs">
          {p.references.map((r) => (
            <a key={r.url} className="sp-ref" href={r.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.cover} alt={`Thumbnail: ${r.title}`} loading="lazy" />
              <div>
                <small>
                  {r.format} · {r.date}
                </small>
                <b>{r.title}</b>
                <strong>
                  {r.approx ? "±" : ""}
                  {views(r.views)} views
                </strong>
                <em>Tonton →</em>
              </div>
            </a>
          ))}
        </div>
      </Sec>

      <Sec id="program" title="Harga program" lead="Harga di bawah berlaku per episode long form. Reels creative dan reels highlight dari setiap long form menjadi bonus kalau Djarum Super mengambil paket.">
        <div className="cp-formats">
          {p.formats.map((f) => (
            <article key={f.name}>
              <small>{f.slot}</small>
              <h3>{f.name}</h3>
              <p>{f.detail}</p>
              <dl>
                <div>
                  <dt>Harga</dt>
                  <dd>{rp(f.price)}</dd>
                </div>
                <div>
                  <dt>Jaminan views</dt>
                  <dd>{views(f.guarantee)}</dd>
                </div>
              </dl>
              <em>{f.proof}</em>
            </article>
          ))}
        </div>
        <div className="cp-unit">
          <p>
            <b>Reels creative</b>
            <span>{rp(p.reelsPrice)} per reels, bonus untuk paket</span>
          </p>
          <p>
            <b>Reels highlight</b>
            <span>
              {rp(p.highlightValue)} per reels, bonus untuk paket
            </span>
          </p>
        </div>
      </Sec>

      {p.creatives && (
        <Sec id="creative" title="Long form creative lainnya" lead={p.creatives.lead}>
          <div className="cp-creatives">
            {p.creatives.items.map((c) => (
              <article key={c.name}>
                <a href={c.top.url} target="_blank" rel="noopener noreferrer" className="cp-creative-top">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.top.cover} alt={`Thumbnail: ${c.top.title}`} loading="lazy" />
                  <small>
                    Tertinggi di 2026: {views(c.top.views)} views
                  </small>
                </a>
                <h3>{c.name}</h3>
                <p>{c.detail}</p>
                <dl>
                  <div>
                    <dt>Harga</dt>
                    <dd>{rp(c.price)}</dd>
                  </div>
                  <div>
                    <dt>Jaminan views</dt>
                    <dd>{views(c.guarantee)}</dd>
                  </div>
                </dl>
                <em>
                  Rata-rata {views(c.avg)} views dari {c.episodes} episode di 2026.
                </em>
              </article>
            ))}
          </div>
          <p className="sp-note">{p.creatives.note}</p>
        </Sec>
      )}

      <Sec id="paket" title="Pilihan paket">
        <div className="sp-pkgs">
          {p.packages.map((k) => (
            <article key={k.name} className={`sp-pkg ${k.recommended ? "is-rec" : ""}`}>
              {k.recommended && <p className="sp-tag">Rekomendasi</p>}
              <h3>{k.name}</h3>
              <p className="sp-pkg-sched">
                {k.period} · {episodes(k.qty)} episode
              </p>
              <ul className="cp-rincian">
                {[
                  [k.qty.review, review.name, k.qty.review * review.price],
                  [k.qty.mm, mm.name, k.qty.mm * mm.price],
                  [k.qty.piramida, piramida.name, k.qty.piramida * piramida.price],
                ].map(([q, name, v]) => (
                  <li key={name}>
                    <i>{q}</i>
                    <span>{name}</span>
                    <em>{rp(Number(v))}</em>
                  </li>
                ))}
                <li className="cp-rincian-h">Bonus karena mengambil paket</li>
                {[
                  [`+${k.bonusReview}`, review.name, k.bonusReview * review.price],
                  [episodes(k.qty), "Reels creative", episodes(k.qty) * p.reelsPrice],
                  [episodes(k.qty), "Reels highlight", episodes(k.qty) * p.highlightValue],
                ].map(([q, name, v]) => (
                  <li key={`b-${name}`} className="is-bonus">
                    <i>{q}</i>
                    <span>{name}</span>
                    <em>{rp(Number(v))}</em>
                  </li>
                ))}
                <li className="is-bonus">
                  <i>✓</i>
                  <span>Clipping organik komunitas</span>
                  <em>–</em>
                </li>
              </ul>
              <p className="cp-target">
                Jaminan <b>{views(target(k.qty))} views</b> untuk long form
              </p>
              <div className="sp-pkg-total">
                <span>
                  Nilai normal <s>{rp(k.normal)}</s>
                </span>
                <b>{rp(k.price)}</b>
                <small>
                  Hemat {rp(k.normal - k.price)} (diskon {discountPct(k)})
                </small>
              </div>
            </article>
          ))}
        </div>
        <p className="sp-note">Nilai normal adalah jumlah harga satuan semua isi paket, termasuk bonus. Clipping organik komunitas tidak dihitung karena tidak dijual satuan.</p>
      </Sec>

      <Sec id="bonus" title="Bonus karena mengambil paket" lead="Djarum Super mendapat isi berikut tanpa biaya tambahan karena mengambil paket Setengah Musim atau 1 Tahun. Konten yang dibeli satuan tidak mendapatkannya.">
        <div className="sp-ideas">
          {p.free.map((x) => (
            <div key={x.name}>
              <b>{x.name}</b>
              <span>{x.detail}</span>
            </div>
          ))}
        </div>
      </Sec>

      <Sec id="addon" title="Add-on" lead={`Add-on bisa ditambahkan ke kedua paket dengan biaya terpisah. Live Reaction dan long form creative yang diambil bersama paket mendapat diskon yang sama dengan paketnya, yaitu ${p.packages.map((k) => `${discountPct(k)} untuk ${k.name}`).join(" dan ")}. Geromball Rewards tidak didiskon karena seluruh budget-nya dibayarkan ke clipper.`}>
        <div className="cp-addons">
          {p.addons.map((a) => (
            <article key={a.name}>
              <h3>{a.name}</h3>
              <b>{a.price}</b>
              <p>{a.detail}</p>
              {a.proof && <em>{a.proof}</em>}
            </article>
          ))}
        </div>
        {p.calculator && (
          <>
            <h3 className="sp-sub cp-calc-title">Hitung paket</h3>
            <p className="sp-note">Pilih paket, lalu tambahkan add-on atau long form creative untuk melihat total biayanya. Angka di kalkulator ini tidak tersimpan.</p>
            <PlanCalculator p={p} />
          </>
        )}
      </Sec>

      {p.rewards && (
        <Sec id="rewards" title="Contoh Geromball Rewards" lead={p.rewards.lead}>
          <ol className="cp-steps">
            {p.rewards.steps.map((s, i) => (
              <li key={s.name}>
                <i>{i + 1}</i>
                <b>{s.name}</b>
                <span>{s.detail}</span>
              </li>
            ))}
          </ol>
          <div className="cp-screens">
            {p.rewards.screens.map((x) => (
              <figure key={x.src}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={x.src} alt={`Tampilan portal Geromball Rewards: ${x.label}`} loading="lazy" />
                <figcaption>
                  <b>{x.label}</b>
                  <span>{x.detail}</span>
                </figcaption>
              </figure>
            ))}
          </div>
          <p className="sp-note">{p.rewards.screensNote}</p>
          <div className="cp-example">
            <h3>{p.rewards.example.title}</h3>
            <dl>
              {p.rewards.example.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
            <p>{p.rewards.example.result}</p>
          </div>
          <p className="sp-note">{p.rewards.example.note}</p>
        </Sec>
      )}

      <Sec id="kontak" title="Kontak">
        <p className="sp-note">Beberapa hal masih perlu disepakati bersama, yaitu {p.tbc.slice(0, -1).join(", ")}, serta {p.tbc[p.tbc.length - 1]}.</p>
        <div className="sp-contact">
          {p.contacts.map((c) => (
            <p key={c.name}>
              <b>{c.name}</b>
              {c.role && <span>{c.role}</span>}
              {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
            </p>
          ))}
        </div>
      </Sec>
    </main>
  );
}
