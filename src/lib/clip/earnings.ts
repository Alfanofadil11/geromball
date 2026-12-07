import type { Platform } from "./links";

export interface CampaignTerms {
  budget: number;
  min_payout: number;
  max_payout: number | null;
  rates: Partial<Record<Platform, number>>;
}

export interface SubmissionLike {
  id: number;
  clipper_id: number;
  platform: Platform;
  status: "pending" | "approved" | "rejected";
  views: number;
  created_at: string;
}

export interface Earning {
  /** what the views are worth at the campaign rate, after the minimum and the cap */
  value: number;
  /** below the campaign minimum: earns nothing yet */
  belowMin: boolean;
  /** hit the per-clip cap */
  capped: boolean;
  /** what the clip actually earns from the budget (approved clips only) */
  earned: number;
}

/** Value of one clip on its own: views / 1000 × rate, zero under the minimum, at most the cap. */
export function clipValue(terms: CampaignTerms, platform: Platform, views: number) {
  const rate = terms.rates[platform] ?? 0;
  const raw = Math.floor((views / 1000) * rate);
  const belowMin = raw < terms.min_payout || raw === 0;
  if (belowMin) return { value: 0, belowMin: true, capped: false };
  if (terms.max_payout !== null && raw > terms.max_payout) return { value: terms.max_payout, belowMin: false, capped: true };
  return { value: raw, belowMin: false, capped: false };
}

/**
 * Earnings for every clip in a campaign. Approved clips draw on the budget in the order they
 * were submitted, so once the budget is used up later clips earn only what is left.
 */
export function campaignEarnings<S extends SubmissionLike>(terms: CampaignTerms, subs: S[]) {
  const byId = new Map<number, Earning>();
  let left = terms.budget;
  const ordered = [...subs].sort((a, b) => a.created_at.localeCompare(b.created_at) || a.id - b.id);
  for (const s of ordered) {
    const v = clipValue(terms, s.platform, s.views);
    let earned = 0;
    if (s.status === "approved") {
      earned = Math.min(v.value, left);
      left -= earned;
    }
    byId.set(s.id, { ...v, earned });
  }
  const used = terms.budget - left;
  const pending = ordered
    .filter((s) => s.status === "pending")
    .reduce((a, s) => a + (byId.get(s.id)?.value ?? 0), 0);
  return { byId, used, left, pending };
}

export function rupiah(x: number | null | undefined): string {
  if (x === null || x === undefined) return "–";
  return `Rp${Math.round(x).toLocaleString("id-ID")}`;
}

/** "Rp1,5jt" style, for tight spaces. */
export function rupiahShort(x: number): string {
  if (x >= 1_000_000_000) return `Rp${(x / 1_000_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")}M`;
  if (x >= 1_000_000) return `Rp${(x / 1_000_000).toFixed(1).replace(/\.0$/, "").replace(".", ",")}jt`;
  if (x >= 1_000) return `Rp${Math.round(x / 1_000)}rb`;
  return `Rp${Math.round(x)}`;
}
