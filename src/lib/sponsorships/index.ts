import { djarum2027 } from "./djarum-2027";
import { rexonaMinisoccer } from "./rexona-minisoccer";
import type { ContentPlan, Sponsorship } from "./types";

const SPONSORSHIPS: Record<string, Sponsorship | ContentPlan> = {
  [rexonaMinisoccer.slug]: rexonaMinisoccer,
  [djarum2027.slug]: djarum2027,
};

export function getSponsorship(slug: string): Sponsorship | ContentPlan | null {
  return SPONSORSHIPS[slug] ?? null;
}
