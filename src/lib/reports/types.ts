// A campaign report for a brand: what went live and how it performed.
// Numbers are a snapshot taken on `updated`; the page states that date.

export type Platform = "TikTok" | "IG Reels" | "YT Shorts";

export type Report = {
  slug: string;
  client: string;
  agency: string;
  codeSha256: string; // sha256 of the access code (dashed form XXXX-XXXX-XXXX)
  clientColor: { fill: string; onDark: string };
  title: string;
  period: string;
  updated: string;
  summary: { value: string; label: string; note?: string }[];
  longForm: {
    title: string;
    format: string;
    date: string;
    ytId: string;
    kpi: number;
    views: number;
    likes: number;
    comments: string;
  }[];
  shortForm: {
    sow: string;
    title: string;
    date: string;
    thumb?: string;
    // pending: the post exists but its numbers are not in yet
    posts: { platform: Platform; url?: string; views?: number; asOf?: string; pending?: boolean }[];
  }[];
  // share of all views by channel, for the composition chart
  channels: { name: string; views: number }[];
  clippers: {
    clips: number;
    views: number;
    accounts: number;
    basket: number;
    target: number;
    perEpisode: number;
    episodes: { name: string; ytId: string; clips: number; views: number; basket: number }[];
    top: { account: string; episode: string; ytId: string; views: number; url: string; thumb?: string }[];
    // clips posted per day, with the views those clips have now
    daily: { date: string; clips: number; views: number }[];
    accountsTop: { account: string; clips: number; views: number }[];
    groups: { name: string; clips: number; views: number }[];
  };
  // clips that pinned the Rexona product in TikTok's yellow basket
  basket: {
    clips: number;
    views: number;
    accounts: { account: string; clips: number; views: number }[];
    episodes: { name: string; ytId: string; clips: number; views: number }[];
    list: { account: string; episode: string; ytId: string; views: number; url: string; thumb: string }[];
  };
  sow: { name: string; done: number; target: number; note?: string }[];
  next: { date: string; what: string; status: string }[];
  notes: string[];
};
