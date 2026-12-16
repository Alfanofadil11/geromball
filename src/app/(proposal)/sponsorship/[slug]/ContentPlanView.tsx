import type { CSSProperties, ReactNode } from "react";
import type { ContentPlan } from "@/lib/sponsorships/types";
import { inter, interTight } from "../../report/[slug]/fonts";
import ReportNav from "../../report/[slug]/ReportNav";
import PlanCalculator from "./PlanCalculator";
import ScheduleCalendar from "./ScheduleCalendar";

// Content-program proposal in the same article layout as the mini soccer sponsorship:
// content first (last phase's results, episode examples), then everything with a price;
// bottom half: formats, creative series, packages and terms, calendar, add-ons.

const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 1 })} rb`);
const rp = (n: number) => (n >= 1e9 ? `Rp${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M` : `Rp${(n / 1e6).toLocaleString("id-ID")} jt`);

const SECTIONS = [
  { id: "fase-2", label: "Hasil Fase 2" },
  { id: "bukti", label: "Program yang Diajukan" },
  { id: "spesial", label: "Guess The Footballer" },
  { id: "program", label: "Harga Program" },
  { id: "paket", label: "Pilihan Paket" },
  { id: "jadwal", label: "Jadwal Tayang" },
  { id: "addon", label: "Add-On" },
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

      <Sec id="bukti" title="Program yang Diajukan Geromball untuk Campaign 2027">
        <div className="cp-proof">
          {p.formats.map((f) => (
            <div key={f.name} className="cp-proof-row">
              <div className="cp-proof-stat">
                <h3>{f.label ?? f.name}</h3>
                <strong>{views(f.avg)}</strong>
                <span>
                  Rata-rata views per episode
                  <br />
                  {f.avgFrom}
                </span>
              </div>
              <div className="cp-proof-eps">
                {p.references
                  .filter((r) => r.format === f.name)
                  .map((r) => (
                    <a key={r.url} className="sp-ref" href={r.url} target="_blank" rel="noopener noreferrer">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={r.cover} alt={`Thumbnail: ${r.title}`} loading="lazy" />
                      <div>
                        <small>{r.date}</small>
                        <b>{r.title}</b>
                        <em>{views(r.views)} views</em>
                      </div>
                    </a>
                  ))}
              </div>
            </div>
          ))}
        </div>
      </Sec>

      {p.special && (
        <Sec id="spesial" title={p.special.title} lead={p.special.lead}>
          <div className="cp-special">
            <ol className="cp-steps">
              {p.special.points.map((x, i) => (
                <li key={x.name}>
                  <i>{i + 1}</i>
                  <b>{x.name}</b>
                  <span>{x.detail}</span>
                </li>
              ))}
            </ol>
            <a className="sp-ref cp-special-ref" href={p.special.reference.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.special.reference.cover} alt={`Thumbnail: ${p.special.reference.title}`} loading="lazy" />
              <div>
                <small>
                  Referensi format · {p.special.reference.channel} · {p.special.reference.date}
                </small>
                <b>{p.special.reference.title}</b>
                <em>{views(p.special.reference.views)} views</em>
              </div>
            </a>
          </div>
          <p className="sp-note">{p.special.note}</p>
        </Sec>
      )}

      <Sec id="program" title="Harga Program" lead="Harga di bawah berlaku per episode long form. Reels creative dan reels highlight dari setiap long form menjadi bonus kalau Djarum Super mengambil paket.">
        <div className="cp-formats">
          {p.formats.map((f) => (
            <article key={f.name}>
              <small>{f.slot}</small>
              <h3>{f.name}</h3>
              <p>{f.detail}</p>
              <p className="cp-avg">
                <em>Rata-rata {views(f.avg)} views per episode</em>
                <small>{f.avgFrom}</small>
              </p>
              <dl className="cp-kv">
                <div>
                  <dt>Harga per episode</dt>
                  <dd>{rp(f.price)}</dd>
                </div>
                <div>
                  <dt>Jaminan views</dt>
                  <dd>{views(f.guarantee)}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
        <div className="cp-unit">
          {[
            ["Reels creative", p.reelsPrice],
            ["Reels highlight", p.highlightValue],
          ].map(([name, price]) => (
            <p key={name}>
              <b>{name}</b>
              <span>{rp(Number(price))} per reels</span>
              <small>Bonus untuk setiap long form di dalam paket</small>
            </p>
          ))}
        </div>
      </Sec>

      <Sec id="paket" title="Pilihan Paket">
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
        {p.terms && (
          <ul className="cp-terms">
            {p.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </Sec>

      <Sec id="jadwal" title="Jadwal Tayang 2027" lead={p.schedule.note}>
        <ScheduleCalendar s={p.schedule} packages={p.packages} />
      </Sec>

      <Sec id="addon" title="Add-On" lead="Add-on yang diambil bersama paket ikut mendapat diskon paket, kecuali Geromball Rewards.">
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
        {p.creatives && (
          <>
            <h3 className="sp-sub cp-calc-title">Long Form Creative</h3>
            <p className="sp-note">{p.creatives.lead}</p>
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
                <p className="cp-avg">
                  <em>Rata-rata {views(c.avg)} views per episode</em>
                  <small>Dari {c.episodes} episode di 2026</small>
                </p>
                <dl className="cp-kv">
                  <div>
                    <dt>Harga per episode</dt>
                    <dd>{rp(c.price)}</dd>
                  </div>
                  <div>
                    <dt>Jaminan views</dt>
                    <dd>{views(c.guarantee)}</dd>
                  </div>
                </dl>
              </article>
            ))}
          </div>
          <p className="sp-note">{p.creatives.note}</p>
          </>
        )}
        {p.calculator && (
          <>
            <h3 className="sp-sub cp-calc-title">Hitung Paket</h3>
            <p className="sp-note">Pilih paket, lalu tambahkan add-on atau konten lain untuk melihat total biayanya. Angka di kalkulator ini tidak tersimpan.</p>
            <PlanCalculator p={p} />
          </>
        )}
      </Sec>

      {p.rewards && (
        <Sec id="rewards" title="Geromball Rewards" lead={p.rewards.lead}>
          {p.rewards.scale && (
            <>
              <h3 className="sp-sub">{p.rewards.scale.title}</h3>
              <ul className="sp-promises cp-scale">
                {p.rewards.scale.budgets.map((b) => (
                  <li key={b}>
                    <small>Budget {rp(b)}</small>
                    <b>{views((b / p.rewards!.scale!.rate) * 1000)}</b>
                    <span>perkiraan views</span>
                    <ul className="cp-scale-plan">
                      <li>
                        {b / p.rewards!.scale!.campaignBudget} campaign, masing-masing {rp(p.rewards!.scale!.campaignBudget)}
                      </li>
                      <li>Paling sedikit {(b / p.rewards!.scale!.maxPerClip).toLocaleString("id-ID")} klip dari clipper</li>
                    </ul>
                  </li>
                ))}
              </ul>
              <p className="sp-note">{p.rewards.scale.note}</p>
            </>
          )}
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
