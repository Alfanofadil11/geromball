/** Brand mark for Clip Rewards: Geromball ball + "Clip Rewards" in the COMET serif, with a sparkle. */
export function Sparkle({ className = "h-3 w-3" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden className={className}>
      <defs>
        <linearGradient id="clip-sparkle" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#e5a1e7" />
          <stop offset="1" stopColor="#8c92f8" />
        </linearGradient>
      </defs>
      <path d="M12 0c.9 6.6 4.8 10.6 12 12-7.2 1.4-11.1 5.4-12 12-.9-6.6-4.8-10.6-12-12C7.2 10.6 11.1 6.6 12 0Z" fill="url(#clip-sparkle)" />
    </svg>
  );
}

export default function ClipMark({ size = "md" }: { size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.png" alt="Geromball" className={`${lg ? "h-14 w-14 p-1" : "h-9 w-9 p-0.5"} rounded-full bg-white object-contain shadow-[0_6px_20px_-8px_rgba(140,146,248,0.6)]`} />
      <span className={`serif relative leading-none ${lg ? "text-3xl" : "text-xl"}`}>
        Clip <em className="comet-text pr-0.5">Rewards</em>
        <Sparkle className={`absolute ${lg ? "-right-4 -top-2 h-3.5 w-3.5" : "-right-3 -top-1.5 h-2.5 w-2.5"}`} />
      </span>
    </span>
  );
}
