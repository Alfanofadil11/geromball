"use client";

import { useState } from "react";

// Portal screenshots behind a two-tab toggle; the campaign page shows first.
export default function RewardsScreens({ screens, caption }: { screens: { src: string; label: string }[]; caption: string }) {
  const [active, setActive] = useState(screens.length - 1);
  const shot = screens[active];
  return (
    <figure className="cp-rw-shots">
      <div className="cp-rw-tabs" role="tablist" aria-label="Tampilan portal Geromball Rewards">
        {screens.map((s, i) => (
          <button key={s.src} type="button" role="tab" aria-selected={i === active} className={i === active ? "is-on" : ""} onClick={() => setActive(i)}>
            {s.label}
          </button>
        ))}
      </div>
      <div className="cp-rw-shot">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={shot.src} alt={`Tampilan portal Geromball Rewards: ${shot.label}`} loading="lazy" />
      </div>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}
