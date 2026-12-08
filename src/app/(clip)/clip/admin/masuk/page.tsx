import type { Metadata } from "next";
import ClipMark from "@/components/clip/ClipMark";
import { redirect } from "next/navigation";
import { isClipAdmin } from "@/lib/clip/admin-auth";
import AdminLoginForm from "./AdminLoginForm";

export const metadata: Metadata = { title: "Masuk admin" };

export default async function AdminSignIn() {
  if (await isClipAdmin()) redirect("/clip/admin");
  return (
    <div className="flex min-h-screen items-center justify-center px-4">
      <section className="w-full max-w-sm rounded-[32px] bg-surface p-8 shadow-[0_30px_80px_-40px_rgba(140,146,248,0.5)]">
        <ClipMark size="lg" />
        <h1 className="mt-8 text-4xl leading-[1.05]">Ruang <em>admin</em></h1>
        <p className="mt-3 text-sm text-faint">Kelola campaign clipper, review klip, dan pembayaran.</p>
        <AdminLoginForm />
      </section>
    </div>
  );
}
