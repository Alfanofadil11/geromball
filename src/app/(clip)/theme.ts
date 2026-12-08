import { cookies } from "next/headers";

// Two looks for Clip Rewards, kept side by side so Jo can compare them (see globals.css).
export const CLIP_THEME_COOKIE = "gb_clip_theme";
export const CLIP_THEMES = {
  unslop: "Versi 1 · Unslop",
  growgami: "Versi 2 · Growgami",
} as const;
export type ClipTheme = keyof typeof CLIP_THEMES;

export async function clipTheme(): Promise<ClipTheme> {
  const v = (await cookies()).get(CLIP_THEME_COOKIE)?.value;
  return v === "growgami" ? "growgami" : "unslop";
}
