import type { CSSProperties, ReactNode } from "react";
import type { Platform, Report } from "@/lib/reports/types";
import { DailyColumns, Donut, Ext, Funnel, KpiColumns, PairBars, RankBars, StackedBars, TargetBars, short } from "./charts";
import { inter, interTight } from "./fonts";
import ReportNav from "./ReportNav";
import "./report.css";

// Growgami article layout (StableJack × Growgami): Inter for text, Inter Tight for display,
// one reading column, numbered figures with captions, the client's name under a highlighter.

const id = (n: number) => n.toLocaleString("id-ID");
const pct = (a: number, b: number) => Math.round((a / b) * 100);
const PLATFORMS: Platform[] = ["TikTok", "IG Reels", "YT Shorts"];
// all chart colours are shades of the Rexona tosca (tokens --t1 darkest … --t5 lightest)
const PLATFORM_COLOR: Record<Platform, string> = { TikTok: "var(--t1)", "IG Reels": "var(--t3)", "YT Shorts": "var(--t5)" };
// long form at the top of the funnel in the darkest tosca, each stage below a shade lighter
const FUNNEL_COLOR = ["var(--t1)", "var(--t2)", "var(--t3)"];
const GROUP_COLOR = ["var(--t2)", "var(--t4)", "var(--t5)"];

const ALL_SECTIONS = [
  { id: "ringkasan", label: "Ringkasan" },
  { id: "long-form", label: "Long form YouTube" },
  { id: "short-form", label: "Short form" },
  { id: "clippers", label: "Community clippers" },
  { id: "keranjang", label: "Keranjang kuning" },
  { id: "penjualan", label: "Penjualan keranjang" },
  { id: "nobar", label: "Nobar" },
  { id: "sow", label: "Progress SOW" },
  { id: "jadwal", label: "Jadwal berikutnya" },
  { id: "referensi", label: "Referensi link" },
];

/** A numbered figure: grey panel, caption "Gambar N: Title. Description." below. */
function Fig({ title, children, desc, plain }: { title: string; children: ReactNode; desc?: string; plain?: boolean }) {
  return (
    <figure className="rp-fig">
      <div className={plain ? "rp-fig-plain" : "rp-fig-panel"}>{children}</div>
      <figcaption>
        <b>{title}.</b>
        {desc && ` ${desc}`}
      </figcaption>
    </figure>
  );
}

function Sec({ id: sid, title, lead, children }: { id: string; title: string; lead?: ReactNode; children: ReactNode }) {
  return (
    <section id={sid} className="rp-sec" aria-labelledby={`${sid}-t`}>
      <h2 id={`${sid}-t`} className="rp-h2">
        {title}
      </h2>
      {lead && <p className="rp-lead">{lead}</p>}
      {children}
    </section>
  );
}

export default function ReportView({ r }: { r: Report }) {
  const pal = r.palette;
  const vars = {
    "--rx": r.clientColor.fill,
    "--rx-bar": r.clientColor.onDark,
    ...(pal ? { "--t1": pal[0], "--t2": pal[1], "--t3": pal[2], "--t4": pal[3], "--t5": pal[4], "--ok": pal[0] } : {}),
  } as CSSProperties;
  const cl = r.clippers;
  const bk = r.basket;
  const hasKpi = r.longForm.every((x) => x.kpi);
  const lfKpi = r.longForm.reduce((s, x) => s + (x.kpi ?? 0), 0);
  const lfViews = r.longForm.reduce((s, x) => s + x.views, 0);
  const lfMax = Math.max(...r.longForm.map((x) => x.views));
  const lfTop = r.longForm.reduce((a, b) => (b.views > a.views ? b : a));
  const sections = ALL_SECTIONS.filter(
    (x) =>
      (x.id !== "clippers" || cl) &&
      (x.id !== "keranjang" || bk) &&
      (x.id !== "penjualan" || bk?.sales) &&
      (x.id !== "nobar" || r.nobar?.length) &&
      (x.id !== "jadwal" || r.next.length),
  );
  const allViews = r.channels.reduce((s, c) => s + c.views, 0);
  const platformViews = PLATFORMS.map((pl) => r.shortForm.reduce((s, k) => s + (k.posts.find((p) => p.platform === pl)?.views ?? 0), 0));
  const sfTotal = platformViews.reduce((s, v) => s + v, 0);
  const lfOver = r.longForm.filter((x) => x.views >= (x.kpi ?? 0)).length;
  const lives = r.longForm.filter((x) => x.ccu);

  return (
    <main className={`rp ${inter.variable} ${interTight.variable}`} style={vars} id="top">
      <ReportNav agency={r.agency} client={r.client} sections={sections} />

      {/* Cover */}
      <header className="rp-hero">
        <p className="rp-lockup-line">
          {r.agency} × <span className="rp-hl">{r.client}</span>
        </p>
        <h1 className="rp-h1">
          Report campaign <span className="rp-hl">{r.client}</span> bersama {r.agency}
        </h1>
        <p className="rp-byline">
          Oleh {r.agency} · {r.period} · data per {r.updated} · diperbarui setiap Senin
        </p>
        <ul className="rp-stats">
          {r.summary.map((s) => (
            <li key={s.label}>
              <b>{s.value}</b>
              <span>{s.label}</span>
              {s.note && <small>{s.note}</small>}
            </li>
          ))}
        </ul>
      </header>

      {cl ? (
        <Sec
          id="ringkasan"
          title={`${short(allViews)} views dari long form dan turunannya.`}
          lead={`Highlight short form dan clip community clippers dibuat dari ${r.longForm.length} episode long form YouTube, ditambah short form creative yang dibuat terpisah. Clip dari episode ${cl.episodes.reduce((a, b) => (b.views > a.views ? b : a)).name} mendapat ${short(cl.episodes.reduce((a, b) => (b.views > a.views ? b : a)).views)} views.`}
        >
          <Fig title="Alur views dari long form" desc="Highlight short form dan clip community clippers dibuat dari episode long form YouTube. Short form creative dibuat terpisah, bukan potongan long form. Lebar lapisan menunjukkan urutan, bukan besar views.">
            <Funnel
              total={`Total ${short(allViews)} views dari semua kanal`}
              stages={[
                { label: r.channels[0].name, role: "Sumber video", value: r.channels[0].views, sub: `${r.longForm.length} episode`, color: FUNNEL_COLOR[0] },
                { label: r.channels[1].name, role: "Highlight dari long form dan konten creative", value: r.channels[1].views, sub: `${r.shortForm.length} konten`, color: FUNNEL_COLOR[1] },
                { label: r.channels[2].name, role: "Clip dari episode long form", value: r.channels[2].views, sub: `${id(cl.clips)} clip`, color: FUNNEL_COLOR[2] },
              ]}
            />
          </Fig>
        </Sec>
      ) : (
        <Sec
          id="ringkasan"
          title={`${short(allViews)} views dari long form dan short form.`}
          lead={`${r.longForm.length} episode long form YouTube dan ${r.shortForm.length} short form sudah tayang. Episode dengan views tertinggi: ${lfTop.title} (${short(lfTop.views)}).`}
        >
          <Fig title="Views per kanal" desc="Total views long form YouTube dan short form di semua platform.">
            <Donut data={r.channels.map((c, i) => ({ label: c.name, value: c.views, color: FUNNEL_COLOR[i] }))} center={short(allViews)} caption="views" />
          </Fig>
        </Sec>
      )}

      <Sec
        id="long-form"
        title={hasKpi ? `Long form: ${id(lfViews)} views dari KPI ${id(lfKpi)}.` : `Long form: ${r.longForm.length} episode, ${id(lfViews)} views.`}
        lead={hasKpi ? `${lfOver} dari ${r.longForm.length} episode sudah melewati KPI views. Klik judul untuk membuka videonya.` : `Rata-rata ${id(Math.round(lfViews / r.longForm.length))} views per episode. Klik judul untuk membuka videonya.`}
      >
        {hasKpi ? (
          <Fig title="Views per episode dibanding KPI" desc="Kolom abu-abu adalah KPI tiap episode. Batang warna tua sudah melewati KPI, warna muda belum.">
            <KpiColumns rows={r.longForm.map((x) => ({ label: `${x.date}\n${x.format.replace("Creative · ", "")}`, views: x.views, kpi: x.kpi ?? 0, href: `https://youtu.be/${x.ytId}` }))} />
          </Fig>
        ) : (
          <Fig title="Views per episode" desc="Diurutkan dari tanggal tayang. Klik judul untuk membuka videonya.">
            <RankBars rows={r.longForm.map((x) => ({ label: `${x.date} · ${x.format}`, value: x.views, sub: x.title, href: `https://youtu.be/${x.ytId}` }))} />
          </Fig>
        )}
        <div className="rp-lf">
          {r.longForm.map((x) => {
            const a = x.kpi ? pct(x.views, x.kpi) : Math.round((x.views / lfMax) * 100);
            return (
              <a key={x.ytId} className="rp-lf-row" href={`https://youtu.be/${x.ytId}`} target="_blank" rel="noopener noreferrer">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`https://i.ytimg.com/vi/${x.ytId}/mqdefault.jpg`} alt="" loading="lazy" />
                <div className="rp-lf-txt">
                  <small>
                    {x.format} · {x.date}
                  </small>
                  <b className="rp-lf-title">{x.title}</b>
                  <div className="rp-bar" aria-hidden>
                    <i className={!x.kpi || a >= 100 ? "is-ok" : "is-low"} style={{ width: `${Math.min(a, 100)}%` }} />
                  </div>
                  <span className="rp-lf-meta">
                    {x.ccu ? `CCU peak ${id(x.ccu.peak)} · rata-rata ${id(x.ccu.avg)} · ` : ""}
                    {id(x.likes)} likes · {x.comments} komentar
                  </span>
                </div>
                <div className="rp-lf-num">
                  <b>{id(x.views)}</b>
                  {x.kpi ? (
                    <>
                      <span>KPI {id(x.kpi)}</span>
                      <em className={a >= 100 ? "is-ok" : "is-low"}>{a}%</em>
                    </>
                  ) : (
                    <span>views</span>
                  )}
                </div>
              </a>
            );
          })}
        </div>
        {lives.length > 0 && (
        <Fig title="CCU live reaction" desc="Penonton yang menonton bersamaan saat siaran live (concurrent users): angka tertinggi (peak) dan rata-rata selama live, dari tracker konten.">
          <PairBars
            rows={lives.map((x) => ({ label: x.title.replace("Live Reaction ", ""), sub: `${x.date} · ${id(x.views)} views`, href: `https://youtu.be/${x.ytId}`, values: [x.ccu?.peak ?? 0, x.ccu?.avg ?? 0] }))}
            parts={[
              { label: "Peak CCU", color: "var(--t2)" },
              { label: "Rata-rata CCU", color: "var(--t4)" },
            ]}
            unit="penonton"
          />
        </Fig>
        )}
      </Sec>

      <Sec id="short-form" title={`Short form: ${r.shortForm.length} konten, ${short(sfTotal)} views.`} lead="Setiap konten tayang di TikTok, IG Reels, dan YT Shorts. Klik thumbnail atau judul untuk membuka videonya.">
        <div className="rp-sf">
          {r.shortForm.map((k) => {
            const tt = k.posts.find((p) => p.platform === "TikTok" && p.url) ?? k.posts.find((p) => p.url);
            const sum = k.posts.reduce((s, p) => s + (p.views ?? 0), 0);
            return (
              <article key={k.title} className="rp-sf-card">
                <a className="rp-sf-thumb" href={tt?.url} target="_blank" rel="noopener noreferrer" aria-label={`Buka ${k.title} di ${tt?.platform ?? "TikTok"}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {k.thumb && <img src={k.thumb} alt="" loading="lazy" />}
                  <em>{short(sum)}</em>
                </a>
                <div className="rp-sf-body">
                  <small>
                    {k.sow} · {k.date}
                  </small>
                  <Ext href={tt?.url} className="rp-sf-title">
                    {k.title}
                  </Ext>
                  <ul>
                    {PLATFORMS.map((pl) => {
                      const p = k.posts.find((x) => x.platform === pl);
                      return (
                        <li key={pl}>
                          <span>
                            <i style={{ background: PLATFORM_COLOR[pl] }} />
                            {pl}
                          </span>
                          {p?.url ? <Ext href={p.url}>{p.views !== undefined ? id(p.views) : "Tayang"}</Ext> : p?.pending ? <em>Data menyusul</em> : <em>Belum diunggah</em>}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </article>
            );
          })}
        </div>
        <Fig title="Views per konten" desc="Dipecah per platform. Klik judul untuk membuka videonya.">
          <StackedBars
            rows={r.shortForm.map((k) => ({
              label: k.title,
              href: (k.posts.find((p) => p.platform === "TikTok" && p.url) ?? k.posts.find((p) => p.url))?.url,
              values: PLATFORMS.map((pl) => k.posts.find((p) => p.platform === pl)?.views ?? 0),
            }))}
            parts={PLATFORMS.map((pl) => ({ label: pl, color: PLATFORM_COLOR[pl] }))}
          />
        </Fig>
        <Fig title="Views per platform" desc="Total views short form di setiap platform.">
          <Donut data={PLATFORMS.map((pl, i) => ({ label: pl, value: platformViews[i], color: PLATFORM_COLOR[pl] }))} center={short(sfTotal)} caption="short form" />
        </Fig>
      </Sec>

      {cl && (
      <Sec
        id="clippers"
        title={`Clippers: ${cl.clips} clip, ${short(cl.views)} views.`}
        lead={`${cl.perEpisode ? `Target ${cl.perEpisode} clip per episode. ` : ""}${cl.accounts} akun ikut meng-clip episode ${r.client} di TikTok.${cl.engagement ? ` Total ${id(cl.engagement.likes)} likes, ${id(cl.engagement.comments)} komentar, dan ${id(cl.engagement.shares)} share.` : ""}`}
      >
        <Fig
          title={cl.dailyUnit === "week" ? "Views clip per minggu posting" : "Views clip per tanggal posting"}
          desc={cl.dailyUnit === "week" ? "Views yang dimiliki clip-clip yang diposting pada minggu itu (Senin sampai Minggu, label tanggal Senin). Angka kecil di bawah adalah jumlah clip." : "Views yang dimiliki clip-clip yang diposting pada hari itu. Angka kecil di bawah adalah jumlah clip."}
        >
          <DailyColumns rows={cl.daily} />
        </Fig>
        <Fig title="Views clip per episode" desc="Klik nama episode untuk membuka video YouTube-nya.">
          <div className="rp-ep">
            {cl.episodes.map((e) => (
              <div key={e.name} className="rp-ep-row">
                <div className="rp-ep-name">
                  <Ext href={`https://youtu.be/${e.ytId}`}>{e.name}</Ext>
                  <span>
                    {e.clips} clip
                    {e.basket > 0 ? ` · ${e.basket} keranjang kuning` : ""}
                  </span>
                </div>
                <div className="rp-ep-bar">
                  <i style={{ width: `${Math.max((e.views / Math.max(...cl.episodes.map((x) => x.views))) * 100, 1)}%` }} />
                  <em>{short(e.views)}</em>
                </div>
              </div>
            ))}
          </div>
        </Fig>
        {cl.perEpisode ? (
          <Fig title="Jumlah clip per episode" desc={`Batang abu-abu adalah target ${cl.perEpisode} clip per episode.`}>
            <TargetBars rows={cl.episodes.map((e) => ({ label: e.name, value: e.clips, href: `https://youtu.be/${e.ytId}` }))} target={cl.perEpisode} unit="clip" />
          </Fig>
        ) : null}
        {cl.groups && cl.groups.length > 1 && (
          <Fig title="Siapa yang meng-clip" desc="Clipper Geromball, clipper lain yang ikut, dan akun organik yang ditemukan lewat pencarian TikTok.">
            <Donut data={cl.groups.map((g, i) => ({ label: g.name, sub: `${g.clips} clip`, value: g.views, color: GROUP_COLOR[i] }))} center={String(cl.accounts)} caption="akun" />
          </Fig>
        )}
        <Fig title="Akun clipper dengan views terbanyak" desc="Klik nama akun untuk membuka profil TikTok-nya.">
          <RankBars rows={cl.accountsTop.slice(0, 8).map((a) => ({ label: `@${a.account}`, value: a.views, sub: `${a.clips} clip`, href: `https://www.tiktok.com/@${a.account}` }))} />
        </Fig>
        <Fig plain title={`${cl.top.length} clip dengan views tertinggi`} desc="Maksimal 2 clip per akun, supaya terlihat ragam clipper-nya. Klik untuk membuka clip.">
          <div className="rp-top">
            {cl.top.map((c, i) => (
              <a key={c.url} className="rp-top-card" href={c.url} target="_blank" rel="noopener noreferrer">
                <div className="rp-top-img">
                  {c.thumb ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={c.thumb} alt={`Clip @${c.account}`} loading="lazy" />
                  ) : (
                    <span>TikTok</span>
                  )}
                  <em>{i + 1}</em>
                </div>
                <b>{short(c.views)}</b>
                <span className="rp-link-like">@{c.account}</span>
                <small>{c.episode}</small>
              </a>
            ))}
          </div>
        </Fig>
      </Sec>
      )}

      {bk && (
      <Sec
        id="keranjang"
        title={`Keranjang kuning: ${bk.clips} clip, ${short(bk.views)} views.`}
      >
        <ul className="rp-stats rp-stats-sm">
          <li>
            <b>{bk.clips}</b>
            <span>clip berkeranjang</span>
            <small>dari {cl!.clips} clip</small>
          </li>
          <li>
            <b>{short(bk.views)}</b>
            <span>views clip berkeranjang</span>
          </li>
          <li>
            <b>{bk.accounts.length}</b>
            <span>akun clipper</span>
            <small>{bk.accounts.map((a) => `@${a.account}`).join(", ")}</small>
          </li>
        </ul>
        <Fig title="Clip berkeranjang per akun" desc="Jumlah clip dan views clip yang memasang keranjang kuning Rexona.">
          <RankBars rows={bk.accounts.map((a) => ({ label: `@${a.account}`, value: a.views, sub: `${a.clips} clip`, href: `https://www.tiktok.com/@${a.account}` }))} />
        </Fig>
        <Fig plain title="Semua clip berkeranjang kuning" desc="Diurutkan dari views terbesar. Klik untuk membuka clip.">
          <div className="rp-bk">
            {bk.list.map((c) => (
              <a key={c.url} className="rp-bk-card" href={c.url} target="_blank" rel="noopener noreferrer">
                <div className="rp-bk-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={c.thumb} alt={`Clip @${c.account}`} loading="lazy" />
                  <em>{short(c.views)}</em>
                </div>
                <span>@{c.account}</span>
                <small>{c.episode}</small>
              </a>
            ))}
          </div>
        </Fig>
      </Sec>
      )}

      {bk?.sales && (() => {
        const sl = bk?.sales;
        const imp = sl.rows.reduce((t, x) => t + (x.impressions ?? 0), 0);
        const clk = sl.rows.reduce((t, x) => t + (x.clicks ?? 0), 0);
        const sold = sl.rows.reduce((t, x) => t + x.sold, 0);
        const gmv = sl.rows.reduce((t, x) => t + x.gmv, 0);
        const withImp = sl.rows.filter((x) => x.impressions !== undefined).length;
        const dash = (n?: number) => (n === undefined ? "–" : id(n));
        return (
          <Sec
            id="penjualan"
            title={sold === 0 ? "Penjualan dari keranjang kuning: belum ada transaksi." : `Penjualan dari keranjang kuning: ${id(sold)} produk terjual.`}
            lead={`Data dari dashboard TikTok Shop affiliate ${sl.rows.length} clipper yang memasang keranjang kuning Rexona. Produk sudah dilihat ${short(imp)} kali dan diklik ${id(clk)} kali, tapi belum ada produk yang terjual.`}
          >
            <ul className="rp-stats rp-stats-sm">
              <li>
                <b>{short(imp)}</b>
                <span>impresi produk</span>
                <small>dari {withImp} clipper</small>
              </li>
              <li>
                <b>{id(clk)}</b>
                <span>klik produk</span>
                <small>{imp > 0 ? `${((clk / imp) * 100).toFixed(2).replace(".", ",")}% dari impresi` : ""}</small>
              </li>
              <li>
                <b>{id(sold)}</b>
                <span>produk terjual</span>
                <small>GMV teratribusi Rp{id(gmv)}</small>
              </li>
            </ul>
            <Fig title="Data affiliate per clipper" desc={sl.source}>
              <div className="rp-tbl-wrap">
                <table className="rp-tbl">
                  <thead>
                    <tr>
                      <th>Clipper</th>
                      <th>Periode</th>
                      <th>Impresi produk</th>
                      <th>Klik produk</th>
                      <th>Tayangan video</th>
                      <th>Terjual</th>
                      <th>GMV</th>
                    </tr>
                  </thead>
                  <tbody>
                    {sl.rows.map((x) => (
                      <tr key={x.label}>
                        <td>{x.label}</td>
                        <td>{x.period}</td>
                        <td>{dash(x.impressions)}</td>
                        <td>{dash(x.clicks)}</td>
                        <td>{x.videoViews === undefined ? "–" : `${id(x.videoViews)}${x.videos ? ` (${x.videos} video)` : ""}`}</td>
                        <td>{id(x.sold)}</td>
                        <td>Rp{id(x.gmv)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Fig>
          </Sec>
        );
      })()}

      {r.nobar && r.nobar.length > 0 && (
        <Sec id="nobar" title={r.nobar.length > 1 ? "Nobar dan live reaction di Geromball Grounds." : r.nobar[0].title} lead={r.nobar.length > 1 ? undefined : r.nobar[0].lead}>
          {r.nobar.map((n) => (
            <div key={n.title} className="rp-nobar">
              {r.nobar!.length > 1 && (
                <>
                  <h3 className="rp-h3">{n.title}</h3>
                  <p className="rp-lead">{n.lead}</p>
                </>
              )}
              <ul className="rp-stats rp-stats-sm">
                {n.stats.map((st) => (
                  <li key={st.label}>
                    <b>{st.value}</b>
                    <span>{st.label}</span>
                    {st.note && <small>{st.note}</small>}
                  </li>
                ))}
              </ul>
              {n.content && (
                <Fig title={n.content.title} desc={n.content.desc}>
                  <RankBars rows={n.content.rows.map((c) => ({ label: c.label, value: c.views, sub: c.sub, href: c.href }))} />
                </Fig>
              )}
              {n.clips && (
                <Fig plain title={n.clips.title} desc={n.clips.desc}>
                  <div className="rp-top">
                    {n.clips.list.map((c, i) => (
                      <a key={c.url} className="rp-top-card" href={c.url} target="_blank" rel="noopener noreferrer">
                        <div className="rp-top-img">
                          {c.thumb ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={c.thumb} alt={`Clip @${c.account}`} loading="lazy" />
                          ) : (
                            <span>TikTok</span>
                          )}
                          <em>{i + 1}</em>
                        </div>
                        <b>{short(c.views)}</b>
                        <span className="rp-link-like">@{c.account}</span>
                        <small>{c.date}</small>
                      </a>
                    ))}
                  </div>
                </Fig>
              )}
              {n.photos.length > 0 && (
              <Fig plain title="Dokumentasi acara" desc="Foto dan video dari Geromball Grounds.">
                <div className="rp-nobar-shots">
                  {n.photos.map((ph) =>
                    ph.video ? (
                      <div key={ph.label} className="rp-nobar-shot">
                        <video src={ph.video} poster={ph.src} autoPlay muted loop playsInline preload="metadata" aria-label={ph.label} />
                        <span>{ph.label}</span>
                      </div>
                    ) : (
                      <div key={ph.label} className="rp-nobar-shot">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={ph.src} alt={ph.label} loading="lazy" />
                        <span>{ph.label}</span>
                      </div>
                    ),
                  )}
                </div>
              </Fig>
              )}
            </div>
          ))}
        </Sec>
      )}

      <Sec id="sow" title="Progress SOW.">
        <ul className="rp-sow">
          {r.sow.map((s) => {
            const a = Math.min(pct(s.done, s.target), 100);
            return (
              <li key={s.name}>
                <div className="rp-sow-top">
                  <b>{s.name}</b>
                  <span>
                    {s.done} / {s.target}
                  </span>
                </div>
                <div className="rp-bar" aria-hidden>
                  <i className={s.done >= s.target ? "is-ok" : "is-rx"} style={{ width: `${a}%` }} />
                </div>
                {s.note && <small>{s.note}</small>}
              </li>
            );
          })}
        </ul>
      </Sec>

      {r.next.length > 0 && (
      <Sec id="jadwal" title="Yang masih akan tayang.">
        <ol className="rp-next">
          {r.next.map((n) => (
            <li key={n.what}>
              <time>{n.date}</time>
              <b>{n.what}</b>
              <span>{n.status}</span>
            </li>
          ))}
        </ol>
      </Sec>
      )}
      <Sec id="referensi" title="Referensi link.">
        <div className="rp-refs">
          {r.refs.map((g) => (
            <div key={g.title}>
              <h3>{g.title}</h3>
              <ol>
                {g.links.map((l) => (
                  <li key={l.url}>
                    <Ext href={l.url}>{l.label}</Ext>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>
      </Sec>
    </main>
  );
}
