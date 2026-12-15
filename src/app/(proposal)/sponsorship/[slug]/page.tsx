import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { accessCookie, hasAccess } from "@/lib/proposals/access";
import { getSponsorship } from "@/lib/sponsorships";
import Gate from "../../proposal/[slug]/Gate";
import { inter, interTight } from "../../report/[slug]/fonts";
import "../../report/[slug]/report.css";
import "./sponsorship.css";
import { unlockSponsorship } from "./actions";
import SponsorshipView from "./SponsorshipView";
import ContentPlanView from "./ContentPlanView";

type Props = { params: Promise<{ slug: string }> };

// The link preview stays one plain line, no price, scope or counts.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const s = getSponsorship((await params).slug);
  if (!s) return { title: "Proposal" };
  const title = `${s.client} × ${s.agency}`;
  const description = `Proposal ${s.agency} untuk ${s.client}.`;
  return { title, description, openGraph: { title, description, images: [] }, twitter: { card: "summary", title, description } };
}

export default async function SponsorshipPage({ params }: Props) {
  const { slug } = await params;
  const s = getSponsorship(slug);
  if (!s) notFound();
  const key = `sponsorship-${slug}`;
  const open = hasAccess(key, (await cookies()).get(accessCookie(key))?.value);
  return open ? (
    s.kind === "content" ? <ContentPlanView p={s} /> : <SponsorshipView s={s} />
  ) : (
    <Gate
      client={s.client}
      agency={s.agency}
      title={s.title}
      unlock={unlockSponsorship.bind(null, slug)}
      clientLogo={s.clientLogo}
      agencyLogo="/icon.png"
      className={`rp-gate sp-gate ${inter.variable} ${interTight.variable}`}
      style={{ "--rx": s.clientColor.fill, "--rx-bar": s.clientColor.onDark } as CSSProperties}
    />
  );
}
