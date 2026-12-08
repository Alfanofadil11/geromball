import Link from "next/link";
import { requireClipAdmin } from "@/lib/clip/admin-auth";
import { adminLogout } from "../actions";

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await requireClipAdmin();
  const tab = "whitespace-nowrap rounded-full px-4 py-2 text-ink-soft transition-colors hover:bg-subtle hover:text-ink";
  return (
    <div className="min-h-screen md:p-5">
      <div className="mx-auto max-w-[1400px] bg-frame p-4 md:rounded-[36px] md:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <Link href="/clip/admin" className="flex items-center gap-2.5 rounded-full bg-surface py-1.5 pl-1.5 pr-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-9 w-9 rounded-full bg-white object-contain p-0.5" />
            <span className="font-semibold tracking-tight">Clip Rewards</span>
            <span className="rounded-full bg-invert px-2 py-0.5 text-xs font-medium text-on-invert">Admin</span>
          </Link>
          <nav className="flex gap-1 overflow-x-auto rounded-full bg-surface p-1.5 text-sm">
            <Link href="/clip/admin" className={tab}>Campaign</Link>
            <Link href="/clip/admin/clipper" className={tab}>Clipper</Link>
            <Link href="/clip" target="_blank" className={tab}>Lihat sebagai clipper ↗</Link>
          </nav>
          <form action={adminLogout} className="ml-auto">
            <button className="rounded-full bg-surface px-4 py-2 text-sm text-ink-soft hover:text-ink">Keluar</button>
          </form>
        </header>
        <main className="mt-6">{children}</main>
      </div>
    </div>
  );
}
