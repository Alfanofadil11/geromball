import type { Metadata } from "next";
import { requireClipper } from "@/lib/clip/auth";
import { Card } from "@/app/(dashboard)/dashboard/(app)/ui";
import { ProfileForm } from "../../AuthForms";

export const metadata: Metadata = { title: "Profil" };
export const dynamic = "force-dynamic";

export default async function ClipperProfile() {
  const me = await requireClipper();
  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-semibold tracking-tight md:text-4xl">Profil & pembayaran</h1>
      <Card title="Data diri dan rekening" subtitle={`Akun: ${me.email}. Penghasilan ditransfer ke rekening atau e-wallet ini.`}>
        <ProfileForm defaults={me} />
      </Card>
    </div>
  );
}
