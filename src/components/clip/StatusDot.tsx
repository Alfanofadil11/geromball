/** A status as a small dot and a word, instead of a coloured pill. */
const TONE = { good: "bg-good", bad: "bg-bad", warn: "bg-warn", muted: "bg-faint" } as const;

export default function StatusDot({ tone, children }: { tone: keyof typeof TONE; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-ink-soft">
      <span className={`h-1.5 w-1.5 rounded-full ${TONE[tone]}`} aria-hidden />
      {children}
    </span>
  );
}
