import Link from "next/link";
import { requireClipper } from "@/lib/clip/auth";
import { signOut } from "../actions";
import ClipMark from "@/components/clip/ClipMark";
import NavTabs from "@/components/clip/NavTabs";

export default async function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const me = await requireClipper();
  return (
    <div className="min-h-screen md:p-5">
      <div className="mx-auto max-w-[1100px] bg-frame p-4 md:p-6">
        <header className="clip-shell flex flex-wrap items-center gap-x-8 gap-y-2">
          <Link href="/clip">
            <ClipMark />
          </Link>
          <NavTabs
            className="order-last w-full md:order-none md:w-auto"
            items={[
              { href: "/clip", label: "Campaign & klip", exact: true, also: "/clip/campaign/" },
              { href: "/clip/profil", label: "Profil & pembayaran" },
            ]}
          />
          <div className="ml-auto flex items-center gap-4 text-sm">
            <span className="max-w-40 truncate text-ink-soft">{me.name}</span>
            <form action={signOut}><button className="py-2 text-ink-soft hover:text-ink">Keluar</button></form>
          </div>
        </header>
        <main className="mt-8">{children}</main>
      </div>
    </div>
  );
}
