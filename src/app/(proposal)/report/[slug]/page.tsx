import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getReport } from "@/lib/reports";
import { accessCookie, hasAccess } from "@/lib/proposals/access";
import Gate from "../../proposal/[slug]/Gate";
import { unlockReport } from "./actions";
import { inter, interTight } from "./fonts";
import "./report.css";
import ReportView from "./ReportView";

type Props = { params: Promise<{ slug: string }> };

// The link preview stays one plain line, like the proposals and decks.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = getReport((await params).slug);
  if (!r) return { title: "Report" };
  const title = `${r.client} × ${r.agency}`;
  const description = `Report campaign ${r.client} × ${r.agency}.`;
  return { title, description, openGraph: { title, description, images: [] }, twitter: { card: "summary", title, description } };
}

export default async function ReportPage({ params }: Props) {
  const { slug } = await params;
  const r = getReport(slug);
  if (!r) notFound();
  const key = `report-${slug}`;
  const open = hasAccess(key, (await cookies()).get(accessCookie(key))?.value);
  return open ? (
    <ReportView r={r} />
  ) : (
    <Gate
      client={r.client}
      agency={r.agency}
      title={r.title}
      button="Buka report"
      unlock={unlockReport.bind(null, slug)}
      clientLogo={r.clientLogo}
      className={`rp-gate ${inter.variable} ${interTight.variable}`}
      style={{ "--rx": r.clientColor.fill, "--rx-bar": r.clientColor.onDark } as CSSProperties}
    />
  );
}
