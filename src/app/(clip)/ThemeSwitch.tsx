import { CLIP_THEMES, type ClipTheme } from "./theme";
import { setClipTheme } from "./theme-actions";

/** Small fixed switch at the bottom of every Clip Rewards page, to compare the two looks. */
export default function ThemeSwitch({ current }: { current: ClipTheme }) {
  return (
    <form action={setClipTheme} className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 rounded-full border border-line bg-surface p-1 text-xs shadow-[0_8px_24px_rgba(0,0,0,0.12)]">
      {(Object.keys(CLIP_THEMES) as ClipTheme[]).map((t) => (
        <button
          key={t}
          name="theme"
          value={t}
          aria-pressed={t === current}
          className={`whitespace-nowrap rounded-full px-3 py-1.5 transition-colors ${t === current ? "bg-invert text-on-invert" : "text-ink-soft hover:text-ink"}`}
        >
          {CLIP_THEMES[t]}
        </button>
      ))}
    </form>
  );
}
