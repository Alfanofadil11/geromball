import type { CSSProperties, ReactNode } from "react";
import type { Sponsorship } from "@/lib/sponsorships/types";
import { inter, interTight } from "../../report/[slug]/fonts";
import ReportNav from "../../report/[slug]/ReportNav";

// Compact version of the report's Growgami article layout: guarantees first, then the one
// bundled match item, its creative video concepts, proof from Geromball's own content, and packages.

const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 1 })} rb`);
const rp = (n: number) => (n >= 1e9 ? `Rp ${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 2 })} M` : `Rp ${(n / 1e6).toLocaleString("id-ID")} jt`);

const SECTIONS = [
  { id: "jaminan", label: "Jaminan dan target" },
  { id: "match", label: "Satu match" },
  { id: "rundown", label: "Rundown" },
  { id: "placement", label: "Placement Rexona" },
  { id: "creative", label: "Creative Video" },
  { id: "bukti", label: "Konten mini soccer kami" },
  { id: "paket", label: "Price" },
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

export default function SponsorshipView({ s }: { s: Sponsorship }) {
  const vars = { "--rx": s.clientColor.fill, "--rx-bar": s.clientColor.onDark } as CSSProperties;

  return (
    <main className={`rp sp ${inter.variable} ${interTight.variable}`} style={vars} id="top">
      <ReportNav agency={s.agency} client={s.client} sections={SECTIONS} />

      <header className="rp-hero">
        <p className="rp-lockup-line">
          {s.agency} × <span className="rp-hl">{s.client} Men</span>
        </p>
        <h1 className="rp-h1">
          <span className="rp-hl">{s.client} Men</span> × Geromboys: mini soccer, live di YouTube
        </h1>
        <p className="rp-lead">{s.lede}</p>
        <p className="rp-byline">
          Oleh {s.agency} · {s.dated}
        </p>
        <div className="sp-strip">
          {s.photos.map((p) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={p.src} src={p.src} alt={p.label} />
          ))}
        </div>
      </header>

      <Sec id="jaminan" title="Yang Rexona dapat dari setiap match.">
        <ul className="sp-promises">
          {s.promises.map((p) => (
            <li key={p.label} className={p.kind === "Target" ? "is-target" : ""}>
              <small>{p.kind}</small>
              <b>{p.value}</b>
              <span>{p.label}</span>
              <em>{p.note}</em>
            </li>
          ))}
        </ul>
        <p className="sp-callout">
          <b>Make-good.</b> {s.makeGood}
        </p>
      </Sec>

      <Sec id="match" title={`${s.match.name}.`}>
        <div className="sp-match">
          <div className="sp-match-head">
            <span>Harga per {s.match.unit}</span>
            <b>{rp(s.match.price)}</b>
          </div>
          <div className="sp-blocks">
            {s.match.blocks.map((b) => (
              <div key={b.title}>
                <h3>{b.title}</h3>
                <ul className="sp-sow">
                  {b.items.map((x) => (
                    <li key={x.text} className={x.highlight ? "is-hl" : undefined}>
                      {x.qty && <i>{x.qty}</i>}
                      <span>
                        {x.text}
                        {x.where && <small>{x.where}</small>}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </Sec>

      <Sec id="rundown" title="Rundown satu match." lead={s.rundown.note}>
        <div className="sp-rundown">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Waktu</th>
                <th>Durasi</th>
                <th>Aktivitas</th>
                <th>PIC</th>
              </tr>
            </thead>
            <tbody>
              {s.rundown.rows.map((r, i) => (
                <tr key={`${r.start}-${r.activity}`} className={r.live ? "is-live" : undefined}>
                  <td>{i + 1}</td>
                  <td className="sp-rd-time">{r.end ? `${r.start}–${r.end}` : r.start}</td>
                  <td>{r.dur}</td>
                  <td>
                    <b>{r.activity}</b>
                    {r.detail && <small>{r.detail}</small>}
                  </td>
                  <td>{r.pic}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="sp-rd-legend">
          <i /> Tayang di YouTube Live Geromball
        </p>
      </Sec>

      <Sec id="placement" title="Di mana Rexona muncul." lead="Ilustrasi placement di foto mini soccer Geromball, dibuat dengan AI. Posisi detail disepakati bersama sebelum match.">
        {s.placements.map((g) => (
          <div key={g.title} className="sp-place-group">
            <h3 className="sp-sub">{g.title}</h3>
            <div className={`sp-place ${g.items.some((x) => x.tall) ? "is-tall" : ""} ${g.items.length % 2 === 1 ? "has-hero" : ""}`}>
              {g.items.map((x) => (
                <figure key={x.src}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.src} alt={`Ilustrasi placement: ${x.label}`} loading="lazy" />
                  <figcaption>
                    <b>{x.label}</b>
                    <span>{x.detail}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        ))}
      </Sec>

      <Sec id="creative" title="Creative Video di setiap match." lead={s.creative.lead}>
        <h3 className="sp-sub">Contoh challenge</h3>
        <div className="sp-ideas">
          {s.creative.ideas.map((i) => (
            <div key={i.name}>
              <b>{i.name}</b>
              <span>{i.detail}</span>
            </div>
          ))}
        </div>
        <p className="sp-more">Dan masih banyak konsep challenge lain yang bisa dibuat bersama Rexona.</p>
      </Sec>

      <Sec id="bukti" title="Konten mini soccer Geromball." lead="Geromball sudah pernah menyiarkan fun football live di YouTube dengan sponsor brand.">
        <div className="sp-refs">
          {s.references.map((r) => (
            <a key={r.url} className={`sp-ref ${r.wide ? "is-wide" : ""}`} href={r.url} target="_blank" rel="noopener noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.cover} alt={`Cover: ${r.title}`} loading="lazy" />
              <div>
                <small>
                  {r.platform} · {r.date}
                </small>
                <b>{r.title}</b>
                {r.views && <strong>{views(r.views)} views</strong>}
                <span>{r.note}</span>
                <em>Tonton →</em>
              </div>
            </a>
          ))}
        </div>
      </Sec>

      <Sec id="paket" title="Price.">
        <div className="sp-single">
          <div>
            <p className="sp-tag">Satuan</p>
            <h3>{s.singleName}</h3>
            <p>Satu match lengkap dengan semua SOW di atas.</p>
          </div>
          <b>{rp(s.match.price)}</b>
        </div>
        <h3 className="sp-sub">Paket</h3>
        <div className="sp-pkgs">
          {s.packages.map((p) => (
            <article key={p.name} className={`sp-pkg ${p.recommended ? "is-rec" : ""}`}>
              {p.recommended && <p className="sp-tag">Paling hemat</p>}
              <h3>{p.name}</h3>
              <p className="sp-pkg-sched">
                {p.matches} match {p.schedule}
              </p>
              <ul>
                {s.packageSow.map((x) => (
                  <li key={x.text} className={x.highlight ? "is-hl" : undefined}>
                    <i>{x.times ? `${x.per * p.matches}x` : (x.per * p.matches).toLocaleString("id-ID")}</i>
                    <span>{x.text}</span>
                  </li>
                ))}
                <li>
                  <i>✓</i>
                  <span>Branding Rexona di semua match dan live (jersey, banner, backdrop, overlay)</span>
                </li>
                <li>
                  <i>✓</i>
                  <span>Opsi match melawan komunitas partner Geromball, tanpa biaya tambahan</span>
                </li>
              </ul>
              <div className="sp-pkg-total">
                <span>
                  Normal <s>{rp(p.normal)}</s>
                </span>
                <b>{rp(p.price)}</b>
                <small>Hemat {rp(p.normal - p.price)}</small>
              </div>
            </article>
          ))}
        </div>
        {s.extend && (
          <p className="sp-callout">
            <b>Bisa diperluas.</b> {s.extend}
          </p>
        )}
        <p className="sp-note">Masih kita sepakati bersama: {s.tbc.join(", ").toLowerCase()}.</p>
        <div className="sp-contact">
          {s.contacts.map((c) => (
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
