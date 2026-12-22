"use client";

import { useEffect, useState } from "react";

// Sticky top bar with the current section, and a contents list on the left (wide screens),
// in the StableJack × Growgami article layout.
export default function ReportNav({ agency, client, sections }: { agency: string; client?: string; sections: { id: string; label: string }[] }) {
  const [active, setActive] = useState(sections[0]?.id ?? "");
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const els = sections.map((s) => document.getElementById(s.id)).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        const seen = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (seen[0]) setActive(seen[0].target.id);
      },
      { rootMargin: "-80px 0px -60% 0px" },
    );
    els.forEach((e) => io.observe(e));
    return () => io.disconnect();
  }, [sections]);

  const current = sections.find((s) => s.id === active);

  return (
    <>
      <div className="rp-bar-top">
        <a href="#top" className="rp-lockup">
          {client ? (
            <>
              {agency} <span>×</span> <b className="rp-hl">{client}</b>
            </>
          ) : (
            agency
          )}
        </a>
        {current && <span className="rp-bar-now">{current.label}</span>}
        <button type="button" className="rp-toc-btn" aria-expanded={open} aria-controls="rp-toc" onClick={() => setOpen((v) => !v)}>
          Daftar isi
        </button>
      </div>
      <nav id="rp-toc" className={`rp-toc ${open ? "is-open" : ""}`} aria-label="Daftar isi">
        <p>Daftar isi</p>
        <ol>
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className={s.id === active ? "is-active" : ""} aria-current={s.id === active ? "true" : undefined} onClick={() => setOpen(false)}>
                {s.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
