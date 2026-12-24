import type { Metadata } from "next";
import ClipMark from "@/components/clip/ClipMark";
import Link from "next/link";
import { redirect } from "next/navigation";
import GoogleSignIn from "@/components/clip/GoogleSignIn";
import { currentClipper, pendingSignUp } from "@/lib/clip/auth";
import { cancelSignUp } from "../actions";
import { FinishSignUpForm, SignUpForm } from "../Forms";

export const metadata: Metadata = { title: "Daftar clipper" };

export default async function ClipperSignUp() {
  if (await currentClipper()) redirect("/clip");
  const user = await pendingSignUp();
  if (user) {
    return (
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <section className="w-full max-w-sm rounded-[32px] bg-surface p-8">
          <ClipMark size="lg" />
          <h1 className="mt-8 text-4xl">Satu langkah lagi</h1>
          <p className="mt-3 break-words text-sm text-good">✓ {user.email} terverifikasi</p>
          <FinishSignUpForm name={user.name} />
          <form action={cancelSignUp} className="mt-5 text-center">
            <button className="text-sm text-ink-soft underline hover:text-ink">Pakai cara lain</button>
          </form>
        </section>
      </div>
    );
  }
  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-10">
      <section className="w-full max-w-sm rounded-[32px] bg-surface p-8">
        <ClipMark size="lg" />
        <h1 className="mt-8 text-4xl">Jadi clipper Geromball</h1>
        <p className="mt-3 text-sm text-faint">Potong konten Geromball, posting di akunmu, dan dibayar per 1.000 views.</p>
        <SignUpForm />
        <p className="mt-3 text-sm text-faint">Pakai email aktif. Email perlu diverifikasi sebelum kamu bisa dibayar.</p>
        <p className="mt-6 border-t border-line pt-5 text-center text-sm text-ink-soft">Atau daftar dengan Google, email langsung terverifikasi</p>
        <GoogleSignIn />
        <p className="mt-5 text-center text-sm text-ink-soft">
          Sudah punya akun? <Link href="/clip/masuk" className="font-medium text-ink underline">Masuk</Link>
        </p>
      </section>
    </div>
  );
}
