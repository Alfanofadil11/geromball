import { timingSafeEqual } from "node:crypto";
import { revalidatePath } from "next/cache";
import { readTikTok } from "@/lib/clip/tiktok-stats";
import { runClipViews } from "@/lib/clip/views";

// Called by Vercel Cron (vercel.json) with `Authorization: Bearer $CRON_SECRET`.
// ?cek=<TikTok video id> only reads that video and stores nothing, to see whether TikTok answers this server.
export const maxDuration = 300;
export const dynamic = "force-dynamic";

function authorized(header: string | null): boolean {
  const secret = process.env.CRON_SECRET;
  if (!secret || !header) return false;
  const a = Buffer.from(header);
  const b = Buffer.from(`Bearer ${secret}`);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function GET(request: Request) {
  if (!authorized(request.headers.get("authorization"))) return Response.json({ error: "unauthorized" }, { status: 401 });
  const probe = new URL(request.url).searchParams.get("cek");
  if (probe) {
    if (!/^\d{15,20}$/.test(probe)) return Response.json({ error: "bad id" }, { status: 400 });
    return Response.json({ region: process.env.VERCEL_REGION ?? "lokal", result: await readTikTok(probe) });
  }
  try {
    const result = await runClipViews();
    console.log("clip views", JSON.stringify(result));
    revalidatePath("/clip", "layout");
    return Response.json(result);
  } catch (e) {
    console.error("clip views failed", e);
    return Response.json({ error: "failed" }, { status: 500 });
  }
}
