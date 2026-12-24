"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { continueWithGoogle, verifyEmailWithGoogle } from "@/app/(clip)/clip/actions";

interface GoogleId {
  initialize(o: { client_id: string; callback: (r: { credential: string }) => void; ux_mode: "popup" }): void;
  renderButton(el: HTMLElement, o: Record<string, string | number>): void;
}
declare global {
  interface Window {
    google?: { accounts: { id: GoogleId } };
  }
}

const SRC = "https://accounts.google.com/gsi/client";

/** Google's own button. It hands us a signed token, which the server verifies. */
export default function GoogleButton({ clientId, verify }: { clientId: string; verify: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [inApp, setInApp] = useState(false);
  const [pending, start] = useTransition();

  useEffect(() => {
    const draw = () => {
      // Google refuses to sign in inside the browsers built into social apps.
      if (/Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|TikTok|Twitter|Line\//i.test(navigator.userAgent)) setInApp(true);
      if (!box.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        ux_mode: "popup",
        callback: ({ credential }) =>
          start(async () => {
            setError(await (verify ? verifyEmailWithGoogle : continueWithGoogle)(credential));
          }),
      });
      box.current.replaceChildren();
      window.google.accounts.id.renderButton(box.current, {
        type: "standard", theme: "filled_black", size: "large", shape: "pill", text: "continue_with", locale: "id",
        width: Math.min(box.current.clientWidth, 400),
      });
    };
    if (window.google) {
      draw();
      return;
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${SRC}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = SRC;
      script.async = true;
      document.head.append(script);
    }
    const failed = () => setError("Tombol Google gagal dimuat. Periksa koneksi atau matikan pemblokir iklan, lalu muat ulang.");
    script.addEventListener("load", draw);
    script.addEventListener("error", failed);
    return () => {
      script.removeEventListener("load", draw);
      script.removeEventListener("error", failed);
    };
  }, [clientId, verify]);

  return (
    <div className="mt-6 space-y-3">
      <div ref={box} className="min-h-11" style={{ colorScheme: "light" }} />
      {pending && <p className="text-sm text-faint">Memeriksa akun Google…</p>}
      {error && <p role="alert" className="text-sm text-bad">{error}</p>}
      {inApp && <p className="text-sm text-warn">Kamu membuka halaman ini di dalam aplikasi lain. Kalau login Google ditolak, buka geromball.com/clip di Chrome atau Safari.</p>}
    </div>
  );
}
