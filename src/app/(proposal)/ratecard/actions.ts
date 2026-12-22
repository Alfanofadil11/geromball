"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ACCESS_DAYS, accessCookie, codeMatches, makeAccess } from "@/lib/proposals/access";
import { ratecard } from "@/lib/ratecard";

export async function unlockRatecard(_: string | null, form: FormData): Promise<string | null> {
  if (!codeMatches(ratecard, String(form.get("code") ?? ""))) return "Kode akses salah. Cek lagi kode yang kami kirim terpisah.";
  (await cookies()).set(accessCookie("ratecard"), makeAccess("ratecard"), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/ratecard",
    maxAge: ACCESS_DAYS * 86400,
  });
  redirect("/ratecard");
}
