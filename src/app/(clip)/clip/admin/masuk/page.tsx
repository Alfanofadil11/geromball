import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { isClipAdmin } from "@/lib/clip/admin-auth";
import AdminLoginForm from "./AdminLoginForm";

export const metadata: Metadata = { title: "Masuk admin" };

export default async function AdminSignIn() {
  if (await isClipAdmin()) redirect("/clip/admin");
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-sm rounded-[32px] bg-surface p-8">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/icon.png" alt="Geromball" className="h-16 w-16 rounded-full bg-white object-contain p-1" />
        <h1 className="mt-5 text-2xl font-semibold tracking-tight">Admin Clip Rewards</h1>
        <p className="mt-1 text-sm text-faint">Kelola campaign clipper, review klip, dan pembayaran.</p>
        <AdminLoginForm />
      </div>
    </div>
  );
}
