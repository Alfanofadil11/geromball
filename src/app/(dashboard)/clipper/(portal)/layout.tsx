import Link from "next/link";
import { requireClipper } from "@/lib/clip/auth";
import { signOut } from "../actions";

export default async function PortalLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const me = await requireClipper();
  const tab = "whitespace-nowrap rounded-full px-4 py-2 text-ink-soft transition-colors hover:bg-subtle hover:text-ink";
  return (
    <div className="min-h-screen md:p-5">
      <div className="mx-auto max-w-[1100px] bg-frame p-4 md:rounded-[36px] md:p-6">
        <header className="flex flex-wrap items-center gap-3">
          <Link href="/clipper" className="flex items-center gap-2.5 rounded-full bg-surface py-1.5 pl-1.5 pr-5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="h-9 w-9 rounded-full bg-white object-contain p-0.5" />
            <span className="font-semibold tracking-tight">Clip Rewards</span>
          </Link>
          <nav className="flex gap-1 rounded-full bg-surface p-1.5 text-sm">
            <Link href="/clipper" className={tab}>Campaign & klip</Link>
            <Link href="/clipper/profil" className={tab}>Profil & pembayaran</Link>
          </nav>
          <div className="ml-auto flex items-center gap-2 rounded-full bg-surface py-1.5 pl-4 pr-1.5 text-sm">
            <span className="max-w-40 truncate">{me.name}</span>
            <form action={signOut}><button className="rounded-full px-3 py-1.5 text-ink-soft hover:bg-subtle hover:text-ink">Keluar</button></form>
          </div>
        </header>
        <main className="mt-6">{children}</main>
      </div>
    </div>
  );
}
