import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentClipper } from "@/lib/clip/auth";
import { SignUpForm } from "../AuthForms";

export const metadata: Metadata = { title: "Daftar clipper" };

export default async function ClipperSignUp() {
  if (await currentClipper()) redirect("/clipper");
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10">
      <div className="w-full max-w-sm rounded-[32px] bg-surface p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="Geromball" className="h-16 w-16 rounded-full bg-white object-contain p-1" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Jadi clipper Geromball</h1>
        <p className="mt-1 text-sm text-faint">Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.</p>
        <SignUpForm />
        <p className="mt-5 text-center text-sm text-ink-soft">
          Sudah punya akun? <Link href="/clipper/masuk" className="font-medium text-ink underline">Masuk</Link>
        </p>
      </div>
    </div>
  );
}
