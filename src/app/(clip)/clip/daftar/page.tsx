import type { Metadata } from "next";
import ClipMark from "@/components/clip/ClipMark";
import Link from "next/link";
import { redirect } from "next/navigation";
import { currentClipper } from "@/lib/clip/auth";
import { SignUpForm } from "../Forms";

export const metadata: Metadata = { title: "Daftar clipper" };

export default async function ClipperSignUp() {
  if (await currentClipper()) redirect("/clip");
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-sm rounded-[32px] bg-surface p-8">
        <ClipMark size="lg" />
        <h1 className="mt-8 text-4xl">Jadi clipper <span className="hl">Geromball</span></h1>
        <p className="mt-3 text-sm text-faint">Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.</p>
        <SignUpForm />
        <p className="mt-5 text-center text-sm text-ink-soft">
          Sudah punya akun? <Link href="/clip/masuk" className="font-medium text-ink underline">Masuk</Link>
        </p>
      </section>
    </div>
  );
}
