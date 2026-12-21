/** Brand mark for Geromball Rewards: the Geromball ball and the product name as plain text. */
export default function ClipMark({ size = "md" }: { size?: "md" | "lg" }) {
  const lg = size === "lg";
  return (
    <span className="flex items-center gap-2.5">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icon.png" alt="Geromball" className={`${lg ? "h-12 w-12 p-1" : "h-8 w-8 p-0.5"} rounded-full bg-white object-contain`} />
      <span className="clip-brand leading-none">Geromball Rewards</span>
    </span>
  );
}
