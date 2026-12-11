import { djarumReport } from "./djarum";
import { rexonaReport } from "./rexona";
import type { Report } from "./types";

const REPORTS: Record<string, Report> = { [rexonaReport.slug]: rexonaReport, [djarumReport.slug]: djarumReport };

export function getReport(slug: string): Report | null {
  return REPORTS[slug] ?? null;
}
