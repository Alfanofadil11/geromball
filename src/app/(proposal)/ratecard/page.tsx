import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { accessCookie, hasAccess } from "@/lib/proposals/access";
import { ratecard as r } from "@/lib/ratecard";
import Gate from "../proposal/[slug]/Gate";
import { inter, interTight } from "../report/[slug]/fonts";
import ReportNav from "../report/[slug]/ReportNav";
import "../report/[slug]/report.css";
import "../sponsorship/[slug]/sponsorship.css";
import "./ratecard.css";
import { unlockRatecard } from "./actions";

// General rate card in the 2027 proposal style. Behind an access code, not indexed (see the (proposal) layout).
const title = "Rate Card Geromball 2027";
const description = "Profil, program, dan harga kerja sama brand dengan Geromball.";
export const metadata: Metadata = { title, description, openGraph: { title, description, images: [] }, twitter: { card: "summary", title, description } };

const SECTIONS = [
  { id: "tentang", label: "Apa Itu Geromball" },
  { id: "program", label: "Program untuk Brand" },
  { id: "hasil", label: "Hasil Kerja Sama" },
  { id: "harga", label: "Rate Card" },
  { id: "kontak", label: "Kontak" },
];

// Geromball green, darkest to lightest
const vars = { "--rx": "#1c7a43", "--rx-bar": "#52b56f", "--t1": "#12291c", "--t2": "#1c7a43", "--t3": "#52b56f", "--t4": "#a5dab4", "--t5": "#dcf1e2", "--ok": "#12291c" } as CSSProperties;

export default async function RateCardPage() {
  if (!hasAccess("ratecard", (await cookies()).get(accessCookie("ratecard"))?.value)) {
    return (
      <Gate
        agency="Geromball"
        title={title}
        button="Buka rate card"
        unlock={unlockRatecard}
        agencyLogo="/icon.png"
        className={`rp-gate sp-gate ${inter.variable} ${interTight.variable}`}
        style={vars}
      />
    );
  }
  const wa = `https://wa.me/${r.contact.wa}?text=${encodeURIComponent("Halo Alfano, saya sudah melihat rate card Geromball dan ingin membahas kerja sama.")}`;
  return (
    <main className={`rp sp cp rc ${inter.variable} ${interTight.variable}`} style={vars} id="top">
      <ReportNav agency="Geromball" sections={SECTIONS} />

      <header className="rp-hero">
        <h1 className="rp-h1">
          Rate Card <span className="rp-hl">Geromball</span> 2027
        </h1>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="rc-hero" src="/ratecard/hero.webp" width={980} height={432} alt="Talent Geromball: the fastest growing sports media in 3 years" />
      </header>

      <section id="tentang" className="rp-sec" aria-labelledby="tentang-t">
        <h2 id="tentang-t" className="rp-h2">Apa Itu Geromball</h2>
        <div className="rc-about" lang="en">
          {r.about.map((t) => (
            <p key={t} className="rp-lead">{t}</p>
          ))}
        </div>
        <ul className="sp-promises">
          {r.stats.map((s) => (
            <li key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
              <em>{s.note}</em>
            </li>
          ))}
        </ul>
        <p className="sp-note">Geromball mendapat 3 nominasi di Jebreeet Santini Awards 2024 dan nominasi Sports Creator of the Year di TikTok Awards 2024.</p>
      </section>

      <section id="program" className="rp-sec" aria-labelledby="program-t">
        <h2 id="program-t" className="rp-h2">Program untuk Brand</h2>
        <p className="rp-lead">Long form dan Live Reaction memberi brand waktu untuk menjelaskan produknya. Short form dan klip menjangkau penonton baru.</p>
        <div className="cp-proof">
          {r.products.map((p) => (
            <article key={p.name} className="cp-proof-row">
              <div className="cp-proof-stat">
                <h3>{p.name}</h3>
                <strong>{p.stat}</strong>
                <span>
                  {p.statNote[0]}
                  <br />
                  {p.statNote[1]}
                </span>
              </div>
              <div className="rc-prod">
                <p>{p.detail}</p>
                {p.media.length > 0 && (
                  <div className={`rc-media ${p.media.length === 1 ? "is-one" : ""}`}>
                    {p.media.map((m) => {
                      const body = (
                        <>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={m.src} alt="" loading="lazy" />
                          <b>{m.title}</b>
                          <small>{m.note}</small>
                        </>
                      );
                      return m.url ? (
                        <a key={m.src} href={m.url} target="_blank" rel="noopener noreferrer">{body}</a>
                      ) : (
                        <div key={m.src}>{body}</div>
                      );
                    })}
                  </div>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section id="hasil" className="rp-sec" aria-labelledby="hasil-t">
        <h2 id="hasil-t" className="rp-h2">Hasil Kerja Sama</h2>
        <p className="rp-lead">Contoh konten brand dari September sampai Desember 2026.</p>
        {[
          { name: "Short Form", note: "Total views di TikTok, IG Reels, dan YouTube Shorts", items: r.shorts, tall: true },
          { name: "Long Form YouTube", note: "", items: r.longs, tall: false },
        ].map((g) => (
          <div key={g.name} className="rc-ex">
            <h3 className="sp-sub">{g.name}</h3>
            {g.note && <p>{g.note}</p>}
            <ul className={g.tall ? "is-tall" : ""}>
              {g.items.map((c) => (
                <li key={c.url}>
                  <a href={c.url} target="_blank" rel="noopener noreferrer">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.src} alt="" loading="lazy" />
                    <strong>{c.views}</strong>
                    <b>{c.brand}</b>
                    <span>{c.title}</span>
                    <small>{c.note}</small>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <h3 className="sp-sub">45+ Brand Sudah Bekerja Sama</h3>
        <ul className="rc-brands">
          {r.brands.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      </section>

      <section id="harga" className="rp-sec" aria-labelledby="harga-t">
        <h2 id="harga-t" className="rp-h2">Rate Card</h2>
        <p className="rp-lead">Harga di bawah berlaku satuan. Untuk campaign dengan beberapa konten, Geromball menyusun harga paket sesuai kebutuhan brand.</p>
        {r.prices.map((g) => (
          <div key={g.title} className="rc-group">
            <h3>{g.title}</h3>
            <ul>
              {g.rows.map((x) => (
                <li key={x.name}>
                  <div>
                    <b>{x.name}</b>
                    <span>{x.detail}</span>
                    {x.guarantee && <em>Jaminan {x.guarantee}</em>}
                  </div>
                  <p>
                    <strong>{x.price}</strong>
                    <small>{x.unit}</small>
                  </p>
                </li>
              ))}
            </ul>
            {g.note && <p className="rc-note">{g.note}</p>}
          </div>
        ))}
        <ul className="cp-terms">
          {r.terms.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </section>

      <section id="kontak" className="rp-sec" aria-labelledby="kontak-t">
        <h2 id="kontak-t" className="rp-h2">Kontak</h2>
        <p className="rp-lead">Kirim produk, periode, dan budget campaign, lalu Geromball menyiapkan usulan program dan harganya.</p>
        <div className="rc-contact">
          <div className="sp-contact">
            <p>
              <b>{r.contact.name}</b>
              <span>{r.contact.role}</span>
              <a href={`mailto:${r.contact.email}`}>{r.contact.email}</a>
              <span>{r.contact.phone}</span>
            </p>
          </div>
          <a className="rc-wa" href={wa} target="_blank" rel="noopener noreferrer">Hubungi lewat WhatsApp</a>
        </div>
      </section>
    </main>
  );
}
