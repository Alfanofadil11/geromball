import type { Metadata } from "next";
import ClipMark from "@/components/clip/ClipMark";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentClipper } from "@/lib/clip/auth";
import GoogleSignIn from "@/components/clip/GoogleSignIn";
import { SignInForm } from "../Forms";

export const metadata: Metadata = { title: "Masuk clipper" };

export default async function ClipperSignIn() {
  if (await currentClipper()) redirect("/clip");
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-sm rounded-[32px] bg-surface p-8">
        <ClipMark size="lg" />
        <h1 className="mt-8 text-4xl">Dibayar per 1.000 views dari klip Geromball</h1>
        <p className="mt-3 text-sm text-faint">Masuk untuk submit klip dan melihat penghasilanmu.</p>
        <SignInForm />
        <p className="mt-6 border-t border-line pt-5 text-center text-sm text-ink-soft">Atau masuk dengan Google. Bisa juga kalau lupa password, pakai Gmail yang sama.</p>
        <GoogleSignIn />
        <p className="mt-5 text-center text-sm text-ink-soft">
          Belum punya akun? <Link href="/clip/daftar" className="font-medium text-ink underline">Daftar</Link>
        </p>
      </section>
    </div>
  );
}
