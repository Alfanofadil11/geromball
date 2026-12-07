import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentClipper } from "@/lib/clip/auth";
import { SignInForm } from "../AuthForms";

export const metadata: Metadata = { title: "Masuk clipper" };

export default async function ClipperSignIn() {
  if (await currentClipper()) redirect("/clipper");
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-[32px] bg-surface p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="Geromball" className="h-16 w-16 rounded-full bg-white object-contain p-1" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Geromball Clip Rewards</h1>
        <p className="mt-1 text-sm text-faint">Masuk untuk submit klip dan melihat penghasilanmu.</p>
        <SignInForm />
        <p className="mt-5 text-center text-sm text-ink-soft">
          Belum punya akun? <Link href="/clipper/daftar" className="font-medium text-ink underline">Daftar</Link>
        </p>
      </div>
    </div>
  );
}
