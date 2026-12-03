"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_DAYS, accessCookie, codeMatches, makeAccess } from "@/lib/proposals/access";
import { getSponsorship } from "@/lib/sponsorships";

export async function unlockSponsorship(slug: string, _: string | null, form: FormData): Promise<string | null> {
  const s = getSponsorship(slug);
  if (!s) return "Proposal tidak ditemukan.";
  if (!codeMatches(s, String(form.get("code") ?? ""))) return "Kode akses salah. Cek lagi kode yang kami kirim terpisah.";
  const key = `sponsorship-${slug}`;
  (await cookies()).set(accessCookie(key), makeAccess(key), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: `/sponsorship/${slug}`,
    maxAge: ACCESS_DAYS * 86400,
  });
  redirect(`/sponsorship/${slug}`);
}
