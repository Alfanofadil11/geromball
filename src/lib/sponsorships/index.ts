import { rexonaMinisoccer } from "./rexona-minisoccer";
import type { Sponsorship } from "./types";

const SPONSORSHIPS: Record<string, Sponsorship> = { [rexonaMinisoccer.slug]: rexonaMinisoccer };

export function getSponsorship(slug: string): Sponsorship | null {
  return SPONSORSHIPS[slug] ?? null;
}
