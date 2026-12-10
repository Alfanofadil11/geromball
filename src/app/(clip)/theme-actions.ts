"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { CLIP_THEME_COOKIE, CLIP_THEMES } from "./theme";

export async function setClipTheme(form: FormData) {
  const theme = String(form.get("theme"));
  if (!(theme in CLIP_THEMES)) return;
  (await cookies()).set(CLIP_THEME_COOKIE, theme, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax" });
  revalidatePath("/clip", "layout");
}
