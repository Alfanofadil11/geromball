import type { Metadata } from "next";
import { requireClipAdmin } from "@/lib/clip/admin-auth";
import PasswordForm from "./PasswordForm";

export const metadata: Metadata = { title: "Ganti password" };
export const dynamic = "force-dynamic";

export default async function AdminPassword() {
  await requireClipAdmin();
  return (
    <section className="max-w-md rounded-[32px] bg-surface p-8">
      <h1 className="text-3xl">Ganti <span className="hl">password admin</span></h1>
      <p className="mt-3 text-sm text-faint">
        Langsung berlaku, tanpa deploy ulang. Perangkat lain yang sedang masuk otomatis keluar.
      </p>
      <PasswordForm />
    </section>
  );
}
