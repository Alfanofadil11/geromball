"use client";

import { useEffect, useRef, useState } from "react";

/**
 * A figure that runs up from zero once, like a scoreboard ticking over. The final text is rendered
 * on the server, so it reads correctly without JavaScript and for reduced-motion users.
 */
export default function CountUp({ value, format, ms = 900 }: { value: number; format: "rupiah" | "number"; ms?: number }) {
  const show = (n: number) =>
    format === "rupiah" ? `Rp${Math.round(n).toLocaleString("id-ID")}` : Math.round(n).toLocaleString("id-ID");
  const [text, setText] = useState(show(value));
  const done = useRef(false);
  useEffect(() => {
    if (done.current || value <= 0 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    done.current = true;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / ms);
      setText(show(value * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return <>{text}</>;
}
