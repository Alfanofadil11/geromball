import { jakartaDay } from "./tiktok-stats";

// Views are read when a clip is submitted, then on day 1, 3 and 7, and on the campaign's lock day.
const CHECK_DAYS = [1, 3, 7];

const days = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

export interface Schedulable {
  posted_at: string | null;
  created_at: string;
  views_checked_at: string | null;
}

/** A check day missed by an earlier failure is caught up on the next run. */
export function dueForViews(s: Schedulable, lockDays: number, today: string): boolean {
  if (!s.views_checked_at) return true;
  const last = jakartaDay(new Date(s.views_checked_at));
  if (last >= today) return false;
  const start = s.posted_at ?? jakartaDay(new Date(s.created_at));
  const age = days(start, today);
  const ageAtLast = days(start, last);
  return age >= lockDays || CHECK_DAYS.some((d) => ageAtLast < d && d <= age);
}

export function shouldLock(postedAt: string | null, lockDays: number, today: string): boolean {
  return postedAt !== null && days(postedAt, today) >= lockDays;
}
