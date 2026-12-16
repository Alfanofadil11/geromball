import type { ContentPlan } from "@/lib/sponsorships/types";

// Twelve month grids (Monday first) with each program's air dates marked and break ranges shaded.
// Pojok Debat Review dates from tbaFrom on are TBA: the count line says so instead of a number.
// Dates are ISO strings; everything is computed in UTC so the server's timezone never shifts a day.

const MONTHS = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];
const DAYS = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];
// Only Pojok Debat Review has fixed dates. Menjadi Manajer and Piramida Sepakbola are one episode a month on a
// flexible day, so each month lists them instead of marking a day.
const MONTHLY = [
  { key: "mm", label: "Menjadi Manajer" },
  { key: "piramida", label: "Piramida Sepakbola" },
] as const;

const iso = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export default function ScheduleCalendar({ s, packages }: { s: ContentPlan["schedule"]; packages: ContentPlan["packages"] }) {
  const reviews = new Set(s.review);
  const breakOf = (d: string) => s.breaks.find((b) => d >= b.from && d <= b.to);
  const reviewsIn = (m: number) => s.review.filter((d) => Number(d.slice(5, 7)) === m).length;
  const reviewsHalf = s.review.filter((d) => Number(d.slice(5, 7)) <= s.halfUntil).length;
  const monthsHalf = (k: "mm" | "piramida") => s[k].filter((m) => m <= s.halfUntil).length;

  return (
    <div className="cp-cal">
      <ul className="cp-cal-legend">
        <li>
          <i className="is-review" />
          Pojok Debat Review
        </li>
        <li>
          <i className="is-break" />
          Jeda internasional atau liga libur
        </li>
      </ul>

      <div className="cp-cal-totals">
        <p>
          <b>{packages[0].name}</b>
          <span>
            {reviewsHalf} Pojok Debat Review ({packages[0].qty.review} + {packages[0].bonusReview} bonus), {monthsHalf("mm")} Menjadi Manajer, {monthsHalf("piramida")} Piramida Sepakbola
          </span>
        </p>
        <p>
          <b>{packages[1].name}</b>
          <span>
            {packages[1].qty.review + packages[1].bonusReview} Pojok Debat Review ({packages[1].qty.review} + {packages[1].bonusReview} bonus), {s.mm.length} Menjadi Manajer, {s.piramida.length} Piramida Sepakbola. Tanggal Pojok Debat Review mulai Agustus TBA.
          </span>
        </p>
      </div>

      <div className="cp-cal-months">
        {MONTHS.map((name, i) => {
          const m = i + 1;
          const first = new Date(Date.UTC(s.year, i, 1));
          const lead = (first.getUTCDay() + 6) % 7;
          const days = new Date(Date.UTC(s.year, m, 0)).getUTCDate();
          const cells = [...Array(lead).fill(null), ...Array.from({ length: days }, (_, d) => d + 1)];
          const tag = m > s.halfUntil ? "Paket 1 Tahun" : "Kedua paket";
          return (
            <section key={name} className={`cp-cal-month ${m > s.halfUntil ? "is-full" : ""}`} aria-label={`${name} ${s.year}`}>
              <header>
                <h4>{name}</h4>
                <small>
                  {tag}
                </small>
              </header>
              <div className="cp-cal-grid">
                {DAYS.map((d) => (
                  <span key={d} className="cp-cal-dow">
                    {d}
                  </span>
                ))}
                {cells.map((d, j) => {
                  if (d === null) return <span key={`e${j}`} />;
                  const date = iso(s.year, m, d);
                  const isReview = reviews.has(date);
                  const br = breakOf(date);
                  return (
                    <span
                      key={date}
                      className={[isReview ? "is-review" : "", br ? "is-break" : ""].join(" ").trim() || undefined}
                      title={isReview ? "Pojok Debat Review" : br?.label}
                    >
                      {d}
                    </span>
                  );
                })}
              </div>
              <p className="cp-cal-count">
                {m >= s.tbaFrom ? "Pojok Debat Review TBA" : `${reviewsIn(m)} Pojok Debat Review`}
                {MONTHLY.filter((k) => s[k.key].includes(m)).map((k) => (
                  <span key={k.key}>1 {k.label}</span>
                ))}
              </p>
            </section>
          );
        })}
      </div>
      <p className="sp-note">{s.footnote}</p>
    </div>
  );
}
