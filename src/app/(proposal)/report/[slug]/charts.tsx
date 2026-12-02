// Small SVG charts for the campaign report. Server-rendered, no chart library.
// Colours come from CSS variables so they follow the report's tokens.

const id = (n: number) => n.toLocaleString("id-ID");
export const short = (n: number) =>
  n >= 1e6 ? `${(n / 1e6).toFixed(2).replace(".", ",")} jt` : n >= 1e3 ? `${id(Math.round(n / 1000))} rb` : id(n);

export type Slice = { label: string; value: number; color: string; sub?: string };

/** An outbound link to a video or profile, opened in a new tab, marked with ↗. */
export function Ext({ href, children, className = "" }: { href?: string; children: React.ReactNode; className?: string }) {
  if (!href) return <span className={className}>{children}</span>;
  return (
    <a className={`rp-link ${className}`} href={href} target="_blank" rel="noopener noreferrer">
      {children}
      <svg className="rp-link-ic" viewBox="0 0 12 12" aria-hidden>
        <path d="M4 2h6v6M10 2 3 9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </a>
  );
}

/** Donut with a legend; the centre shows the total or a given caption. */
export function Donut({ data, center, caption }: { data: Slice[]; center: string; caption: string }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  const r = 70;
  const c = 2 * Math.PI * r;
  // arc length of each slice and where it starts on the ring
  const lens = data.map((d) => (d.value / total) * c);
  const starts = lens.map((_, i) => lens.slice(0, i).reduce((s, l) => s + l, 0));
  return (
    <figure className="ch-donut">
      <svg viewBox="0 0 200 200" role="img" aria-label={`${caption}: ${data.map((d) => `${d.label} ${short(d.value)}`).join(", ")}`}>
        <circle cx="100" cy="100" r={r} fill="none" stroke="var(--track)" strokeWidth="26" />
        {data.map((d, i) => (
          <circle
            key={d.label}
            cx="100"
            cy="100"
            r={r}
            fill="none"
            stroke={d.color}
            strokeWidth="26"
            strokeDasharray={`${Math.max(lens[i] - 2, 0.5)} ${c}`}
            strokeDashoffset={-starts[i]}
            transform="rotate(-90 100 100)"
          />
        ))}
        <text x="100" y="96" textAnchor="middle" className="ch-donut-big">
          {center}
        </text>
        <text x="100" y="118" textAnchor="middle" className="ch-donut-small">
          {caption}
        </text>
      </svg>
      <ul className="ch-legend">
        {data.map((d) => (
          <li key={d.label}>
            <i style={{ background: d.color }} />
            <span>
              {d.label}
              {d.sub && <small>{d.sub}</small>}
            </span>
            <b>{short(d.value)}</b>
            <em>{Math.round((d.value / total) * 100)}%</em>
          </li>
        ))}
      </ul>
    </figure>
  );
}

/** Column chart of views per episode against its KPI line. */
export function KpiColumns({ rows }: { rows: { label: string; views: number; kpi: number; href?: string }[] }) {
  const W = 760;
  const H = 300;
  const top = 28;
  const bottom = 56;
  const left = 8;
  const max = Math.max(...rows.map((r) => Math.max(r.views, r.kpi))) * 1.1;
  const slot = (W - left) / rows.length;
  const bw = Math.min(56, slot * 0.5);
  const y = (v: number) => top + (H - top - bottom) * (1 - v / max);
  return (
    <div className="ch-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} className="ch-svg" role="img" aria-label="Views long form per episode dibanding KPI">
        <line x1={left} x2={W} y1={H - bottom} y2={H - bottom} className="ch-axis" />
        {rows.map((r, i) => {
          const cx = left + slot * i + slot / 2;
          const ok = r.views >= r.kpi;
          return (
            <a key={r.label} href={r.href} target="_blank" rel="noopener noreferrer" className="ch-svg-link">
            <g>
              {/* KPI as a grey column a little wider than the views bar, so its top shows either way */}
              <rect x={cx - bw / 2 - 7} y={y(r.kpi)} width={bw + 14} height={H - bottom - y(r.kpi)} rx="7" className="ch-kpi-col" />
              <rect x={cx - bw / 2} y={y(r.views)} width={bw} height={H - bottom - y(r.views)} rx="5" fill={ok ? "var(--ok-bar)" : "var(--low-bar)"} />
              <text x={cx} y={Math.min(y(r.views), y(r.kpi)) - 8} textAnchor="middle" className="ch-val">
                {short(r.views)}
              </text>
              {r.label.split("\n").map((l, k) => (
                <text key={l} x={cx} y={H - bottom + 20 + k * 15} textAnchor="middle" className="ch-lab">
                  {l}
                </text>
              ))}
            </g>
            </a>
          );
        })}
      </svg>
      <p className="ch-key">
        <i className="ch-key-bar" style={{ background: "var(--ok-bar)" }} /> views di atas KPI <i className="ch-key-bar" style={{ background: "var(--low-bar)" }} /> views di bawah KPI <i className="ch-key-bar ch-key-kpi" /> KPI
      </p>
    </div>
  );
}

/** Horizontal bars stacked by part (e.g. platforms per short-form post). */
export function StackedBars({ rows, parts }: { rows: { label: string; values: number[]; href?: string }[]; parts: { label: string; color: string }[] }) {
  const max = Math.max(...rows.map((r) => r.values.reduce((s, v) => s + v, 0)));
  return (
    <div className="ch-stack">
      <p className="ch-key">
        {parts.map((p) => (
          <span key={p.label}>
            <i className="ch-key-bar" style={{ background: p.color }} /> {p.label}
          </span>
        ))}
      </p>
      {rows.map((r) => {
        const sum = r.values.reduce((s, v) => s + v, 0);
        return (
          <div key={r.label} className="ch-stack-row">
            <Ext href={r.href} className="ch-stack-lab">
              {r.label}
            </Ext>
            <div className="ch-stack-bar">
              <div className="ch-stack-fill" style={{ width: `${(sum / max) * 100}%` }}>
                {r.values.map((v, i) => (
                  <i key={parts[i].label} style={{ width: `${(v / sum) * 100}%`, background: parts[i].color }} title={`${parts[i].label}: ${id(v)}`} />
                ))}
              </div>
              <b>{short(sum)}</b>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Daily columns: views of the clips posted that day, with the clip count under each day. */
export function DailyColumns({ rows }: { rows: { date: string; clips: number; views: number }[] }) {
  const W = 960;
  const H = 300;
  const top = 30;
  const bottom = 64;
  const max = Math.max(...rows.map((r) => r.views)) * 1.08;
  const slot = W / rows.length;
  const bw = Math.max(slot * 0.62, 3);
  const y = (v: number) => top + (H - top - bottom) * (1 - v / max);
  const peak = rows.reduce((a, b) => (b.views > a.views ? b : a));
  return (
    <div className="ch-scroll">
      <svg viewBox={`0 0 ${W} ${H}`} className="ch-svg ch-wide" role="img" aria-label={`Views clip per tanggal posting, puncak ${peak.date} ${short(peak.views)}`}>
        <line x1="0" x2={W} y1={H - bottom} y2={H - bottom} className="ch-axis" />
        {rows.map((r, i) => {
          const x = slot * i + (slot - bw) / 2;
          const isPeak = r === peak;
          return (
            <g key={r.date}>
              {r.views > 0 && <rect x={x} y={y(r.views)} width={bw} height={H - bottom - y(r.views)} rx="3" fill={isPeak ? "var(--rx-bar)" : "color-mix(in srgb, var(--rx-bar) 45%, transparent)"} />}
              {isPeak && (
                <text x={x + bw / 2} y={y(r.views) - 8} textAnchor="end" className="ch-val">
                  {short(r.views)}
                </text>
              )}
              {(i % 3 === 0 || isPeak) && (
                <text x={x + bw / 2} y={H - bottom + 18} textAnchor="middle" className="ch-lab">
                  {r.date}
                </text>
              )}
              {r.clips > 0 && (
                <text x={x + bw / 2} y={H - bottom + 40} textAnchor="middle" className="ch-count">
                  {r.clips}
                </text>
              )}
            </g>
          );
        })}
        <text x="0" y={H - 6} className="ch-lab">
          Angka kecil di bawah: jumlah clip yang diposting hari itu
        </text>
      </svg>
    </div>
  );
}

/** Horizontal bars with a target line (e.g. clips per episode vs 10). */
export function TargetBars({ rows, target, unit }: { rows: { label: string; value: number; href?: string }[]; target: number; unit: string }) {
  const max = Math.max(target, ...rows.map((r) => r.value));
  return (
    <div className="ch-tbars">
      {rows.map((r) => (
        <div key={r.label} className="ch-tbars-row">
          <Ext href={r.href} className="ch-stack-lab">
            {r.label}
          </Ext>
          <div className="ch-tbars-track">
            <span style={{ width: `${(target / max) * 100}%` }} aria-hidden />
            <i className={r.value >= target ? "is-ok" : "is-low"} style={{ width: `${(r.value / max) * 100}%` }} />
          </div>
          <b>
            {r.value} {unit}
          </b>
        </div>
      ))}
      <p className="ch-key">
        <i className="ch-key-bar ch-key-kpi" /> target {target} {unit} per episode
      </p>
    </div>
  );
}

/** Simple ranked horizontal bars. */
export function RankBars({ rows, unit }: { rows: { label: string; value: number; sub?: string; href?: string }[]; unit?: string }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <ol className="ch-rank">
      {rows.map((r) => (
        <li key={r.href ?? r.label}>
          <span className="ch-stack-lab">
            <Ext href={r.href}>{r.label}</Ext>
            {r.sub && <small>{r.sub}</small>}
          </span>
          <div className="ch-rank-bar">
            <i style={{ width: `${(r.value / max) * 100}%` }} />
            <b>{unit ? `${id(r.value)} ${unit}` : short(r.value)}</b>
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Two bars per row (e.g. peak and average CCU of each live reaction). */
export function PairBars({ rows, parts, unit }: { rows: { label: string; sub?: string; href?: string; values: [number, number] }[]; parts: [{ label: string; color: string }, { label: string; color: string }]; unit: string }) {
  const max = Math.max(...rows.flatMap((r) => r.values));
  return (
    <div className="ch-pair">
      <p className="ch-key">
        {parts.map((p) => (
          <span key={p.label}>
            <i className="ch-key-bar" style={{ background: p.color }} /> {p.label}
          </span>
        ))}
      </p>
      {rows.map((r) => (
        <div key={r.label} className="ch-pair-row">
          <span className="ch-stack-lab">
            <Ext href={r.href}>{r.label}</Ext>
            {r.sub && <small>{r.sub}</small>}
          </span>
          <div className="ch-pair-bars">
            {r.values.map((v, i) => (
              <div key={parts[i].label} className="ch-rank-bar">
                <i style={{ width: `${(v / max) * 100}%`, background: parts[i].color }} />
                <b>
                  {id(v)} {i === 0 ? unit : ""}
                </b>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Inverted funnel drawn as one upside-down triangle cut into bands: the source at the wide top,
 *  each band below made from the one above. Labels sit to the right of each band.
 *  Band widths show the order of the flow, not the size of each stage. */
export function Funnel({ stages, total }: { stages: { label: string; role: string; value: number; sub: string; color: string }[]; total: string }) {
  const n = stages.length;
  return (
    <div className="ch-funnel" role="img" aria-label={stages.map((s) => `${s.label}: ${s.role}, ${short(s.value)} views`).join(". ")}>
      {stages.map((s, i) => {
        // inset on each side, in % of the band width: 0 at the top, 50% (a point) at the bottom
        const a = (50 * i) / n;
        const b = (50 * (i + 1)) / n;
        return (
          <div key={s.label} className="ch-funnel-row">
            <div className="ch-funnel-band" style={{ background: s.color, clipPath: `polygon(${a}% 0, ${100 - a}% 0, ${100 - b}% 100%, ${b}% 100%)` }} aria-hidden />
            <div className="ch-funnel-lab">
              <small>{s.role}</small>
              <b>{s.label}</b>
              <span>
                {short(s.value)} views · {s.sub}
              </span>
            </div>
          </div>
        );
      })}
      <p className="ch-funnel-total">{total}</p>
    </div>
  );
}
