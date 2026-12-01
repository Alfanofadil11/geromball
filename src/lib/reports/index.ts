import { rexonaReport } from "./rexona";
import type { Report } from "./types";

const REPORTS: Record<string, Report> = { [rexonaReport.slug]: rexonaReport };

export function getReport(slug: string): Report | null {
  return REPORTS[slug] ?? null;
}
