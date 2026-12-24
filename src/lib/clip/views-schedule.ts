import { jakartaDay } from "./tiktok-stats";

// Views are read when a clip is submitted, then once a day. They become final (locked, the payout
// number) on the clip's lock day or once the campaign is over, whichever comes first.

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export interface LockTerms {
  lock_days: number;
  end_date: string | null;
  status: string;
}

export function dueForViews(viewsCheckedAt: string | null, today: string): boolean {
  return !viewsCheckedAt || jakartaDay(new Date(viewsCheckedAt)) < today;
}

/** The end date itself still counts; the final reading is the first one after it. */
export function shouldLock(postedAt: string | null, c: LockTerms, today: string): boolean {
  if (c.status === "ended" || (c.end_date !== null && today > c.end_date)) return true;
  return postedAt !== null && days(postedAt, today) >= c.lock_days;
}
