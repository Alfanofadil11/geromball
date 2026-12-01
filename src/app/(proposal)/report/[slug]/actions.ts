"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getReport } from "@/lib/reports";
import { ACCESS_DAYS, accessCookie, codeMatches, makeAccess } from "@/lib/proposals/access";

export async function unlockReport(slug: string, _: string | null, form: FormData): Promise<string | null> {
  const r = getReport(slug);
  if (!r) return "Report tidak ditemukan.";
  if (!codeMatches(r, String(form.get("code") ?? ""))) return "Kode akses salah. Cek lagi kode yang kami kirim terpisah.";
  (await cookies()).set(accessCookie(`report-${slug}`), makeAccess(`report-${slug}`), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/report/${slug}`,
    maxAge: ACCESS_DAYS * 86400,
  });
  redirect(`/report/${slug}`);
}
