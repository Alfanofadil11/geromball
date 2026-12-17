"use client";

import { useState } from "react";
import type { ContentPlan } from "@/lib/sponsorships/types";

// Live calculator for the pitch: pick a package, add add-ons, Geromball Rewards campaigns, and any
// other content proposed in the meeting (name, price per episode, episodes). Nothing is saved.

type Extra = { key: number; pick: string; name: string; price: number; qty: number };

const rp = (n: number) =>
  n === 0 ? "Rp0" : n >= 1e9 ? `Rp${(n / 1e9).toLocaleString("id-ID", { maximumFractionDigits: 3 })} M` : `Rp${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 1 })} jt`;
// Live Reaction and long form creative taken with a package get the package's own discount (price / normal),
// rounded to the nearest Rp100.000 per unit (what the jt display shows). Geromball Rewards is never discounted: it all goes to clippers.
const discounted = (unit: number, factor: number) => Math.round((unit * factor) / 100_000) * 100_000;
const pct = (f: number) => `${(Math.round((1 - f) * 1000) / 10).toLocaleString("id-ID")}%`;
const views = (n: number) => (n >= 1e6 ? `${(n / 1e6).toLocaleString("id-ID", { maximumFractionDigits: 2 })} jt` : `${(n / 1e3).toLocaleString("id-ID", { maximumFractionDigits: 1 })} rb`);
const jt = (s: string) => Math.max(0, Math.round((Number(s.replace(",", ".")) || 0) * 1e6));

function Stepper({ label, value, onChange, min = 0 }: { label: string; value: number; onChange: (n: number) => void; min?: number }) {
  return (
    <div className="cp-stepper" aria-label={`Jumlah ${label}`}>
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label="Kurangi">
        −
      </button>
      <output aria-live="polite">{value}</output>
      <button type="button" onClick={() => onChange(value + 1)} aria-label="Tambah">
        +
      </button>
    </div>
  );
}

export default function PlanCalculator({ p }: { p: ContentPlan }) {
  const calc = p.calculator!;
  const [pkg, setPkg] = useState<number>(p.packages.findIndex((k) => k.recommended));
  const [addons, setAddons] = useState<Record<string, number>>(() => Object.fromEntries(calc.addons.map((a) => [a.id, 0])));
  const [campaigns, setCampaigns] = useState(0);
  const [budget, setBudget] = useState(calc.rewards.minBudget);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [nextKey, setNextKey] = useState(1);

  const chosen = pkg >= 0 ? p.packages[pkg] : null;
  // Add-ons with a package: Pojok Debat and GTF cost the package's own unit price; anything else gets a flat 20%,
  // so no add-on ends up cheaper than a package episode (audit 17 Dec 2026: Live Reaction fell below Pojok Debat).
  const factor = chosen ? 0.8 : 1;
  // an add-on the package already contains costs the package's own unit price; others get the package discount
  const unitOf = (a: { unitPrice: number; minUnit?: number; packageUnit?: "review" | "mm" | "piramida" | "gtf" }) =>
    (a.packageUnit && chosen?.unit?.[a.packageUnit]) || Math.max(a.minUnit ?? 0, discounted(a.unitPrice, factor));
  const addonTotal = calc.addons.reduce((s, a) => s + (addons[a.id] ?? 0) * unitOf(a), 0);
  const addonNormal = calc.addons.reduce((s, a) => s + (addons[a.id] ?? 0) * a.unitPrice, 0);
  const rewardsTotal = campaigns * budget;
  const catalog = p.creatives?.items ?? [];
  const extraTotal = extras.reduce((s, e) => s + discounted(e.price, factor) * e.qty, 0);
  const extraNormal = extras.reduce((s, e) => s + e.price * e.qty, 0);
  const total = (chosen?.price ?? 0) + addonTotal + rewardsTotal + extraTotal;

  const editExtra = (key: number, patch: Partial<Extra>) => setExtras((xs) => xs.map((x) => (x.key === key ? { ...x, ...patch } : x)));

  return (
    <div className="cp-calc">
      <div className="cp-calc-main">
        <h3 className="sp-sub">Paket</h3>
        <div className="cp-seg" role="radiogroup" aria-label="Pilih paket">
          {p.packages.map((k, i) => (
            <button key={k.name} type="button" role="radio" aria-checked={pkg === i} className={pkg === i ? "is-on" : undefined} onClick={() => setPkg(i)}>
              <b>{k.name}</b>
              <span>{rp(k.price)}</span>
            </button>
          ))}
          <button type="button" role="radio" aria-checked={pkg === -1} className={pkg === -1 ? "is-on" : undefined} onClick={() => setPkg(-1)}>
            <b>Tanpa paket</b>
            <span>Add-on saja</span>
          </button>
        </div>

        <h3 className="sp-sub">Add-On</h3>
        <ul className="cp-lines">
          {calc.addons.map((a) => (
            <li key={a.id}>
              <span>
                <b>{a.name}</b>
                <small>
                  {chosen ? (
                    <>
                      <s>{rp(a.unitPrice)}</s> {rp(unitOf(a))} per {a.unit}, diskon {pct(unitOf(a) / a.unitPrice)}
                    </>
                  ) : (
                    <>
                      {rp(a.unitPrice)} per {a.unit}
                    </>
                  )}
                </small>
              </span>
              <Stepper label={a.name} value={addons[a.id] ?? 0} onChange={(n) => setAddons((s) => ({ ...s, [a.id]: n }))} />
              <em>{rp((addons[a.id] ?? 0) * unitOf(a))}</em>
            </li>
          ))}
          <li>
            <span>
              <b>{calc.rewards.name}</b>
              <small>Tanpa diskon karena seluruh budget dibayarkan ke clipper.</small>
              <label className="cp-inline">
                Budget per campaign Rp
                <input
                  type="number"
                  inputMode="decimal"
                  min={calc.rewards.minBudget / 1e6}
                  step={calc.rewards.step / 1e6}
                  value={budget / 1e6}
                  onChange={(e) => setBudget(Math.max(calc.rewards.minBudget, jt(e.target.value)))}
                />
                jt
              </label>
              {calc.rewards.ratePer1k && rewardsTotal > 0 && (
                <small className="cp-est">
                  Perkiraan {views((rewardsTotal / calc.rewards.ratePer1k) * 1000)} views
                </small>
              )}
            </span>
            <Stepper label="campaign" value={campaigns} onChange={setCampaigns} />
            <em>{rp(rewardsTotal)}</em>
          </li>
        </ul>

        <h3 className="sp-sub">Konten Lain</h3>
        {extras.length > 0 && (
          <ul className="cp-lines">
            {extras.map((x) => (
              <li key={x.key} className="is-extra">
                <span>
                  <select
                    className="cp-name"
                    value={x.pick}
                    aria-label="Pilih konten"
                    onChange={(e) => {
                      const c = catalog.find((y) => y.name === e.target.value);
                      editExtra(x.key, c ? { pick: c.name, name: c.name, price: c.price } : { pick: "", name: "" });
                    }}
                  >
                    {catalog.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name} ({rp(c.price)})
                      </option>
                    ))}
                    <option value="">Konten lain (isi sendiri)</option>
                  </select>
                  {x.pick === "" && <input className="cp-name" value={x.name} placeholder="Nama konten" aria-label="Nama konten" onChange={(e) => editExtra(x.key, { name: e.target.value })} />}
                  <label className="cp-inline">
                    {chosen && <s>{rp(x.price)}</s>}
                    Harga per episode Rp
                    <input type="number" inputMode="decimal" min={0} step={5} value={x.price / 1e6} onChange={(e) => editExtra(x.key, { price: jt(e.target.value) })} />
                    jt
                  </label>
                  {chosen && <small>Setelah diskon {pct(factor)}: {rp(discounted(x.price, factor))} per episode</small>}
                </span>
                <Stepper label={x.name || "konten"} value={x.qty} min={1} onChange={(n) => editExtra(x.key, { qty: n })} />
                <em>
                  {rp(discounted(x.price, factor) * x.qty)}
                  <button type="button" className="cp-remove" onClick={() => setExtras((xs) => xs.filter((y) => y.key !== x.key))} aria-label={`Hapus ${x.name || "konten"}`}>
                    Hapus
                  </button>
                </em>
              </li>
            ))}
          </ul>
        )}
        <button
          type="button"
          className="cp-add"
          onClick={() => {
            setExtras((xs) => [...xs, catalog[0] ? { key: nextKey, pick: catalog[0].name, name: catalog[0].name, price: catalog[0].price, qty: 1 } : { key: nextKey, pick: "", name: "", price: 25_000_000, qty: 1 }]);
            setNextKey((k) => k + 1);
          }}
        >
          + Tambah konten lain
        </button>
      </div>

      <aside className="cp-calc-sum" aria-live="polite">
        <dl>
          <div>
            <dt>{chosen ? `Paket ${chosen.name}` : "Paket"}</dt>
            <dd>{rp(chosen?.price ?? 0)}</dd>
          </div>
          <div>
            <dt>Add-on</dt>
            <dd>
              {chosen && addonTotal > 0 && <s>{rp(addonNormal)}</s>} {rp(addonTotal)}
            </dd>
          </div>
          <div>
            <dt>{calc.rewards.name}</dt>
            <dd>{rp(rewardsTotal)}</dd>
          </div>
          <div>
            <dt>{chosen && extraTotal > 0 ? `Konten lain (diskon ${pct(factor)})` : "Konten lain"}</dt>
            <dd>
              {chosen && extraTotal > 0 && <s>{rp(extraNormal)}</s>} {rp(extraTotal)}
            </dd>
          </div>
        </dl>
        <span className="cp-calc-k">Total</span>
        <b className="cp-calc-total">{rp(total)}</b>
        {chosen && (
          <small>
            Paket {chosen.name} berisi {chosen.qty.review + chosen.qty.mm + chosen.qty.piramida + (chosen.qty.gtf ?? 0)} episode, {chosen.period}.
          </small>
        )}
      </aside>
    </div>
  );
}
