import { rupiah, rupiahShort } from "@/lib/clip/earnings";

/**
 * How full a campaign's budget is: the solid part is earned by approved clips, the striped part
 * is what clips still waiting for review would take if approved.
 */
export default function BudgetBar({
  budget,
  used,
  pending = 0,
  detailed = false,
  className = "",
}: {
  budget: number;
  used: number;
  pending?: number;
  detailed?: boolean;
  className?: string;
}) {
  const usedPct = budget > 0 ? Math.min(100, (used / budget) * 100) : 0;
  const pendingPct = budget > 0 ? Math.min(100 - usedPct, (pending / budget) * 100) : 0;
  const full = budget > 0 && used >= budget;
  const left = Math.max(0, budget - used);
  return (
    <div className={className}>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium">
          <span className="tabular-nums">{Math.round(usedPct)}%</span> <span className="font-normal text-faint">budget terpakai</span>
        </span>
        <span className="text-xs text-faint tabular-nums">
          {detailed ? `${rupiah(used)} / ${rupiah(budget)}` : `${rupiahShort(used)} / ${rupiahShort(budget)}`}
        </span>
      </div>
      <div
        className="mt-2 flex h-2.5 overflow-hidden rounded-full bg-subtle ring-1 ring-line"
        role="progressbar"
        aria-label="Budget terpakai"
        aria-valuenow={Math.round(usedPct)}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div className={`h-full ${full ? "bg-bad" : "fill-accent"}`} style={{ width: `${usedPct}%` }} />
        {pendingPct > 0 && <div className="hatch h-full opacity-70" style={{ width: `${pendingPct}%` }} title="Klip menunggu review" />}
      </div>
      {detailed && (
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-faint">
          <span className="flex items-center gap-1.5"><span className={`h-2 w-2 rounded-full ${full ? "bg-bad" : "fill-accent"}`} /> Terpakai {rupiah(used)}</span>
          {pending > 0 && <span className="flex items-center gap-1.5"><span className="hatch h-2 w-2 rounded-full" /> Menunggu review {rupiah(pending)}</span>}
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-subtle ring-1 ring-line" /> Sisa {rupiah(left)}</span>
        </div>
      )}
      {full && <p className="mt-2 text-xs font-medium text-bad">Budget habis. Klip baru tidak lagi dibayar.</p>}
    </div>
  );
}
