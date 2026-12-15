// A compact community sponsorship proposal: one bundled match item (offline + live + digital),
// the creative video concepts inside it, reference content, and packages.

export type Photo = { src: string; label: string };

export type Sponsorship = {
  kind?: "match";
  slug: string;
  client: string;
  agency: string;
  codeSha256: string; // sha256 of the access code (dashed form XXXX-XXXX-XXXX)
  clientColor: { fill: string; onDark: string };
  clientLogo?: string;
  title: string;
  dated: string;
  lede: string;
  // big numbers: what is guaranteed and what is targeted
  promises: { value: string; label: string; kind: "Jaminan" | "Target"; note: string }[];
  makeGood: string;
  extend?: string;
  match: { name: string; price: number; unit: string; blocks: { title: string; items: { qty?: string; text: string; where?: string; highlight?: boolean }[] }[] };
  creative: { name: string; lead: string; ideas: { name: string; detail: string }[] };
  rundown: { note: string; rows: { start: string; end: string; dur: string; activity: string; detail?: string; pic: string; live?: boolean }[] };
  placements: { title: string; items: { src: string; label: string; detail: string; tall?: boolean }[] }[];
  references: { title: string; platform: string; url: string; views?: number; date: string; note: string; cover: string; wide?: boolean }[];
  photos: Photo[];
  singleName: string;
  /** Per-match SOW totals shown in each package: qty per match, multiplied by the package's match count. */
  packageSow: { per: number; text: string; times?: boolean; highlight?: boolean }[];
  packages: { name: string; matches: number; schedule: string; normal: number; price: number; recommended?: boolean }[];
  tbc: string[];
  contacts: { name: string; role?: string; email?: string }[];
};

// A content-program proposal (long form + reels per episode) with yearly packages, in the same
// article style as the sponsorship page. `kind` tells the page which view to render.
export type ContentPlan = {
  kind: "content";
  slug: string;
  client: string;
  agency: string;
  codeSha256: string;
  clientColor: { fill: string; onDark: string };
  palette?: [string, string, string, string, string]; // --t1 darkest … --t5 lightest
  clientLogo?: string;
  title: string;
  dated: string;
  lede: string;
  photos: Photo[];
  recap: { title: string; lead: string; stats: { value: string; label: string; note: string }[] };
  episode: { line: string; parts: { qty: string; name: string; detail: string; free?: boolean }[] };
  formats: { name: string; price: number; guarantee: number; slot: string; detail: string; proof: string }[];
  // Other long-form creative series, priced from their 2026 average views; guarantee = average rounded down to 5 rb.
  creatives?: {
    lead: string;
    note: string;
    items: { name: string; price: number; guarantee: number; avg: number; episodes: number; detail: string; top: { title: string; url: string; views: number; date: string; cover: string } }[];
  };
  // New programs Geromball can make for the client; no track record yet, so no guarantee.
  ideas?: { lead: string; items: { name: string; detail: string; basis: string }[] };
  reelsPrice: number;
  highlightValue: number;
  schedule: { note: string; rows: { month: string; review: number; mm: number; piramida: number }[] };
  packages: {
    name: string;
    period: string;
    qty: { review: number; mm: number; piramida: number };
    bonusReview: number;
    normal: number;
    price: number;
    recommended?: boolean;
  }[];
  free: { name: string; detail: string }[];
  addons: { name: string; price: string; detail: string; proof?: string }[];
  // Live calculator under the add-ons: package + add-ons + content proposed during the pitch.
  calculator?: {
    addons: { id: string; name: string; unitPrice: number; unit: string }[];
    rewards: { name: string; minBudget: number; step: number };
  };
  rewards?: {
    lead: string;
    steps: { name: string; detail: string }[];
    screens: { src: string; label: string; detail: string }[];
    screensNote: string;
    example: { title: string; rows: { label: string; value: string }[]; result: string; note: string };
  };
  references: { title: string; format: string; url: string; views: number; approx?: boolean; date: string; cover: string }[];
  tbc: string[];
  contacts: { name: string; role?: string; email?: string }[];
};
