import Link from "next/link";
import { requireClipAdmin } from "@/lib/clip/admin-auth";
import { adminLogout } from "../actions";
import ClipMark from "@/components/clip/ClipMark";
import NavTabs from "@/components/clip/NavTabs";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireClipAdmin();
  return (
    <div className="min-h-screen md:p-5">
      <div className="mx-auto max-w-[1400px] bg-frame p-4 md:p-6">
        <header className="clip-shell flex flex-wrap items-center gap-x-8 gap-y-2">
          <Link href="/clip/admin" className="flex items-center gap-3">
            <ClipMark />
            <span className="mono rounded-[4px] border border-line px-1.5 py-0.5 text-[11px] uppercase tracking-wider text-faint">Admin</span>
          </Link>
          <NavTabs
            className="order-last w-full md:order-none md:w-auto"
            items={[
              { href: "/clip/admin", label: "Campaign", exact: true, also: "/clip/admin/campaign/" },
              { href: "/clip/admin/clipper", label: "Clipper" },
              { href: "/clip/admin/password", label: "Password" },
              { href: "/clip", label: "Lihat sebagai clipper ↗", external: true },
            ]}
          />
          <form action={adminLogout} className="ml-auto">
            <button className="py-2 text-sm text-ink-soft hover:text-ink">Keluar</button>
          </form>
        </header>
        <main className="mt-8">{children}</main>
      </div>
    </div>
  );
}
