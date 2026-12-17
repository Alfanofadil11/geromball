import type { CSSProperties, ReactNode } from "react";
import type { ContentPlan } from "@/lib/sponsorships/types";
import { inter, interTight } from "../../report/[slug]/fonts";
import ReportNav from "../../report/[slug]/ReportNav";
import PlanCalculator from "./PlanCalculator";
import RewardsScreens from "./RewardsScreens";

// Content-program proposal in the same article layout as the mini soccer sponsorship:
// content first (last phase's results, episode examples), then everything with a price;
// then Geromball Rewards; prices at the bottom: formats, packages and terms, add-ons.

const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 1 })} rb`);
const rp = (n: number) => (n >= 1e9 ? `Rp${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 3 })} M` : `Rp${(n / 1e6).toLocaleString("id-ID")} jt`);

const SECTIONS = [
  { id: "fase-2", label: "Hasil Fase 2" },
  { id: "bukti", label: "Program yang Diajukan" },
  { id: "spesial", label: "Guess The Footballer" },
  { id: "rewards", label: "Geromball Rewards" },
  { id: "jersey", label: "Jersey Super Soccer" },
  { id: "program", label: "Harga Program" },
  { id: "paket", label: "Pilihan Paket" },
  { id: "addon", label: "Add-On" },
  { id: "kontak", label: "Kontak" },
];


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
  const gtf = p.gtfFormat;
  const episodes = (q: ContentPlan["packages"][number]["qty"]) => q.review + q.mm + q.piramida + (q.gtf ?? 0);
  const target = (q: ContentPlan["packages"][number]["qty"]) =>
    q.review * review.guarantee + q.mm * mm.guarantee + q.piramida * piramida.guarantee + (q.gtf ?? 0) * (gtf?.guarantee ?? 0);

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

      {p.rewards && (
        <section id="rewards" className="rp-sec cp-rw" aria-labelledby="rewards-t">
          <div className="cp-rw-head">
            <div>
              <p className="cp-rw-mark">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/icon.png" alt="" />
                <span>
                  Geromball <em>Rewards</em>
                </span>
              </p>
              <p className="cp-rw-pill">{p.rewards.pill}</p>
              <h2 id="rewards-t" className="rp-h2">
                {p.rewards.title}
              </h2>
              <p className="cp-rw-sub">{p.rewards.subtitle}</p>
              <p className="cp-rw-intro">{p.rewards.intro}</p>
            </div>
            <div className="cp-rw-hero">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={p.rewards.screens[0].src} alt="Tampilan portal Geromball Rewards: Halaman Utama" loading="lazy" />
            </div>
          </div>

          <div className="cp-rw-proof">
            <p>{p.rewards.proof.opener}</p>
            <ul>
              {p.rewards.proof.stats.map((x) => (
                <li key={x.label}>
                  <b>{x.value}</b>
                  <span>{x.label}</span>
                </li>
              ))}
            </ul>
            <p>{p.rewards.proof.closer}</p>
          </div>

          <h3 className="sp-sub">{p.rewards.stepsTitle}</h3>
          <div className="cp-rw-how">
            <ol className="cp-rw-steps">
              {p.rewards.steps.map((x, n) => (
                <li key={x.name}>
                  <i>{n + 1}</i>
                  <b>{x.name}</b>
                  <span>{x.detail}</span>
                </li>
              ))}
            </ol>
            <RewardsScreens screens={p.rewards.screens} caption={p.rewards.screensCaption} />
          </div>

          <p className="cp-rw-callout">
            {p.rewards.callout.before}
            <b>{p.rewards.callout.cta}</b>
            {p.rewards.callout.after}
          </p>

          <p className="cp-rw-rate">Tarif Rp{p.rewards.scale.rate.toLocaleString("id-ID")} per 1.000 views</p>
          <ul className="sp-promises cp-scale">
            {p.rewards.scale.budgets.map((b) => (
              <li key={b}>
                <small>Budget {rp(b)}</small>
                <b>{views((b / p.rewards!.scale.rate) * 1000)}</b>
                <span>perkiraan views</span>
                <ul className="cp-scale-plan">
                  <li>
                    {b / p.rewards!.scale.campaignBudget} campaign, masing-masing {rp(p.rewards!.scale.campaignBudget)}
                  </li>
                  <li>Paling sedikit {(b / p.rewards!.scale.maxPerClip).toLocaleString("id-ID")} klip dari clipper</li>
                </ul>
              </li>
            ))}
          </ul>
          <p className="cp-rw-big">{p.rewards.scale.highlight}</p>
          <p className="sp-note">{p.rewards.scale.note}</p>

          <details className="cp-rw-example">
            <summary>{p.rewards.example.title}</summary>
            <dl>
              {p.rewards.example.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.value}</dd>
                </div>
              ))}
            </dl>
            <p className="cp-rw-calc">{p.rewards.example.result}</p>
            <p className="sp-note">{p.rewards.example.note}</p>
          </details>
        </section>
      )}

      {p.jersey && (
        <Sec id="jersey" title={p.jersey.title} lead={p.jersey.lead}>
          <div className={p.jersey.reference ? "cp-jersey-wrap" : undefined}>
            <ol className="cp-steps cp-jersey">
              {p.jersey.points.map((x, i) => (
                <li key={x.name}>
                  <i>{i + 1}</i>
                  <b>{x.name}</b>
                  <span>{x.detail}</span>
                </li>
              ))}
            </ol>
            {p.jersey.reference && (
              <figure className="cp-jersey-ref">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.jersey.reference.src} alt={p.jersey.reference.label} loading="lazy" />
                <figcaption>
                  <b>{p.jersey.reference.label}</b>
                  <span>{p.jersey.reference.detail}</span>
                </figcaption>
              </figure>
            )}
          </div>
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
                {(
                  [
                    [k.qty.review, review.name, review.price, k.unit?.review],
                    [k.qty.mm, mm.name, mm.price, k.unit?.mm],
                    [k.qty.piramida, piramida.name, piramida.price, k.unit?.piramida],
                    ...(k.qty.gtf && gtf ? [[k.qty.gtf, gtf.name, gtf.price, k.unit?.gtf]] : []),
                  ] as [number, string, number, number | undefined][]
                ).map(([q, name, normal, unit]) => (
                  <li key={name}>
                    <i>{q}</i>
                    <span>
                      {name}
                      {unit !== undefined && (
                        <small className="cp-unit-price">
                          <s>{rp(normal)}</s> {rp(unit)} per episode
                        </small>
                      )}
                    </span>
                    <em>{rp(q * (unit ?? normal))}</em>
                  </li>
                ))}
                {p.jersey && k.jerseys ? (
                  <li>
                    <i>{k.jerseys}</i>
                    <span>
                      <a href="#jersey">{p.jersey.packageLine}</a> (pcs)
                      <small className="cp-unit-price">Rp{p.jersey.pricePerPcs.toLocaleString("id-ID")} per pcs</small>
                    </span>
                    <em>{rp(k.jerseys * p.jersey.pricePerPcs)}</em>
                  </li>
                ) : null}
                <li className="cp-rincian-h">Bonus karena mengambil paket</li>
                {[
                  [`+${k.bonusReview}`, review.name, k.bonusReview * (k.unit?.review ?? review.price)],
                  [episodes(k.qty), "Reels creative", episodes(k.qty) * p.reelsPrice],
                  [episodes(k.qty), "Reels highlight", episodes(k.qty) * p.highlightValue],
                ].map(([q, name, v]) => (
                  <li key={`b-${name}`} className="is-bonus">
                    <i>{q}</i>
                    <span>{name}</span>
                    <em className="cp-bonus-val">
                      <s>{rp(Number(v))}</s> Bonus
                    </em>
                  </li>
                ))}
                <li className="is-bonus">
                  <i>✓</i>
                  <span>
                    Clipping organik komunitas (<a href="#rewards">9,26 jt views di Fase 2</a>)
                  </span>
                  <em className="cp-bonus-val">Bonus</em>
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
                  Hemat {rp(k.normal - k.price)}
                </small>
              </div>
            </article>
          ))}
        </div>
        <p className="sp-note">Nilai normal adalah jumlah harga satuan semua isi paket, termasuk bonus. Episode Pojok Debat bonus dinilai dengan harga Pojok Debat di paket tersebut. Harga per episode di setiap paket sudah termasuk diskon. Jersey dihitung dengan harga beli putus tanpa diskon. Clipping organik komunitas tidak dihitung karena tidak dijual satuan.</p>
        {p.terms && (
          <ul className="cp-terms">
            {p.terms.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        )}
      </Sec>

      <Sec id="addon" title="Add-On" lead="Kalau diambil bersama paket, Pojok Debat dan Guess The Footballer mengikuti harga per episode di paket, sedangkan add-on lain mendapat diskon 20%. Geromball Rewards tidak didiskon.">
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
