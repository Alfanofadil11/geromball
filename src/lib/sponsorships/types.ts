// A compact community sponsorship proposal: one bundled match item (offline + live + digital),
// the creative video concepts inside it, reference content, and packages.

export type Photo = { src: string; label: string };

export type Sponsorship = {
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
