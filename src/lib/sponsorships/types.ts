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
  recap: { title: string; lead?: string; stats: { value: string; label: string; note: string }[] };
  // avg: average YouTube views per episode; avgFrom names the episodes it covers. Shown as two lines, no comma sentence.
  formats: { name: string; label?: string /* name in Program yang Diajukan, when shorter */; price: number; guarantee: number; avg: number; avgFrom: string; slot: string; detail: string }[];
  // Other long-form creative series, priced from their 2026 average views; guarantee = average rounded down to 5 rb.
  // merchandise collaboration included in every package; revenue share agreed later
  jersey?: { title: string; packageLine: string; pricePerPcs: number; lead: string; points: { name: string; detail: string }[]; reference?: { src: string; label: string; detail: string } };
  special?: {
    title: string;
    lead: string;
    points: { name: string; detail: string }[];
    reference: { title: string; channel: string; url: string; views: number; date: string; cover: string };
    note: string;
  };
  creatives?: {
    lead: string;
    note: string;
    items: { name: string; price: number; guarantee: number; avg: number; episodes: number; detail: string; top: { title: string; url: string; views: number; date: string; cover: string } }[];
  };
  reelsPrice: number;
  highlightValue: number;
  // Real-calendar schedule: ISO dates per program, shaded break ranges; months after halfUntil belong to the full year only,
  // from tbaFrom on, Pojok Debat Review dates are TBA (next season's fixtures not out yet).
  schedule: {
    note: string;
    footnote: string;
    year: number;
    halfUntil: number;
    tbaFrom: number;
    review: string[];
    // Menjadi Manajer and Piramida Sepakbola: months (1–12) with one episode each, day not fixed.
    mm: number[];
    piramida: number[];
    breaks: { from: string; to: string; label: string }[];
  };
  packages: {
    name: string;
    period: string;
    qty: { review: number; mm: number; piramida: number; gtf?: number };
    bonusReview: number;
    // jerseys bought outright inside the package (pcs)
    jerseys?: number;
    // price per unit inside this package (after discount)
    unit?: { review: number; mm: number; piramida: number; gtf?: number };
    normal: number;
    price: number;
    recommended?: boolean;
  }[];
  // special-program episodes sold inside packages 3 and 4 (list price, guarantee per video)
  gtfFormat?: { name: string; price: number; guarantee: number };
  addons: { name: string; price: string; detail: string; proof?: string }[];
  // Live calculator under the add-ons: package + add-ons + content proposed during the pitch.
  calculator?: {
    addons: { id: string; name: string; unitPrice: number; minUnit?: number; packageUnit?: "review" | "mm" | "piramida" | "gtf"; unit: string }[];
    rewards: { name: string; minBudget: number; step: number; ratePer1k?: number };
  };
  rewards?: {
    pill: string;
    title: string;
    subtitle: string;
    intro: string;
    proof: { opener: string; stats: { value: string; label: string }[]; closer: string };
    stepsTitle: string;
    steps: { name: string; detail: string }[];
    screens: { src: string; label: string }[];
    screensCaption: string;
    callout: { before: string; cta: string; after: string };
    // budget tiers shown as estimated views at one rate per 1.000 views
    scale: { rate: number; budgets: number[]; campaignBudget: number; maxPerClip: number; highlight: string; note: string };
    example: { title: string; rows: { label: string; value: string }[]; result: string; note: string };
  };
  references: { title: string; format: string; url: string; views: number; approx?: boolean; date: string; cover: string }[];
  tbc: string[];
  terms?: string[];
  contacts: { name: string; role?: string; email?: string }[];
};
