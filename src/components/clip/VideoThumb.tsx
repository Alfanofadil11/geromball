import type { SourceVideo } from "@/lib/clip/data";

function duration(s: number | null): string | null {
  if (!s) return null;
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h}j ${m}m` : `${m}m`;
}

/** YouTube thumbnail with a "LIVE" or duration badge. */
export default function VideoThumb({ video, className = "h-20 w-36" }: { video: SourceVideo | null; className?: string }) {
  if (!video) return <div className={`hatch flex-none rounded-xl ${className}`} />;
  const d = duration(video.duration_s);
  return (
    <div className={`relative flex-none overflow-hidden rounded-xl bg-subtle ${className}`}>
      {video.thumbnail && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={video.thumbnail} alt="" className="h-full w-full object-cover" />
      )}
      <span className={`absolute bottom-1.5 right-1.5 rounded-md px-1.5 py-0.5 text-[10px] font-semibold text-white ${video.is_live ? "bg-red-600" : "bg-black/75"}`}>
        {video.is_live ? "LIVE" : d}
      </span>
    </div>
  );
}
