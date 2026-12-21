// A campaign report for a brand: what went live and how it performed.
// Numbers are a snapshot taken on `updated`; the page states that date.

export type Platform = "TikTok" | "IG Reels" | "YT Shorts";

export type Report = {
  slug: string;
  client: string;
  agency: string;
  codeSha256: string; // sha256 of the access code (dashed form XXXX-XXXX-XXXX)
  clientColor: { fill: string; onDark: string };
  // five chart shades, darkest first; defaults to the Rexona tosca in report.css
  palette?: [string, string, string, string, string];
  clientLogo?: string; // shown on the access-code page instead of the client's name
  title: string;
  period: string;
  updated: string;
  summary: { value: string; label: string; note?: string }[];
  longForm: {
    title: string;
    format: string;
    date: string;
    ytId: string;
    kpi?: number; // views KPI per episode; left out when the contract has none
    views: number;
    likes: number;
    comments: string;
    ccu?: { peak: number; avg: number }; // concurrent viewers during the live, live reactions only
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
  clippers?: {
    clips: number;
    views: number;
    accounts: number;
    basket?: number;
    target?: number;
    perEpisode?: number; // clip target per episode; left out when the contract has none
    episodes: { name: string; ytId: string; clips: number; views: number; basket: number }[];
    top: { account: string; episode: string; ytId: string; views: number; url: string; thumb?: string }[];
    // clips posted per day, with the views those clips have now
    daily: { date: string; clips: number; views: number }[];
    dailyUnit?: "week"; // daily rows are Monday-to-Sunday weeks, for long campaigns
    accountsTop: { account: string; clips: number; views: number }[];
    groups?: { name: string; clips: number; views: number }[];
    // likes, comments and shares summed over all clips, from the public TikTok pages
    engagement?: { likes: number; comments: number; shares: number };
  };
  // clips that pinned the Rexona product in TikTok's yellow basket
  basket?: {
    clips: number;
    views: number;
    accounts: { account: string; clips: number; views: number }[];
    episodes: { name: string; ytId: string; clips: number; views: number }[];
    list: { account: string; episode: string; ytId: string; views: number; url: string; thumb: string }[];
    // TikTok Shop affiliate numbers that clippers sent from their own dashboards (screenshots)
    sales?: {
      source: string;
      rows: { label: string; period: string; impressions?: number; clicks?: number; videoViews?: number; videos?: number; sold: number; gmv: number }[];
    };
  };
  // an offline nobar at Geromball Grounds
  nobar?: {
    title: string;
    lead: string;
    stats: { value: string; label: string; note?: string }[];
    photos: { label: string; src: string; video?: string }[];
    // supporting posts (posters, stories) with views from the platform's own insights
    content?: { title: string; desc: string; rows: { label: string; sub?: string; views: number; href?: string }[] };
    clips?: { title: string; desc: string; list: { account: string; views: number; url: string; thumb?: string; date: string }[] };
  }[];
  sow: { name: string; done: number; target: number; note?: string }[];
  next: { date: string; what: string; status: string }[];
  // Monday-to-Sunday weeks: what went live, and the clips posted that week with their views now
  weekly: { label: string; range: string; live: { title: string; kind: string; url: string }[]; clips: number; clipViews: number }[];
  refs: { title: string; links: { label: string; url: string }[] }[];
};
