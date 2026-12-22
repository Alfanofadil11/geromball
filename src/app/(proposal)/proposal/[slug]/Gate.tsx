"use client";

import { useActionState, type CSSProperties } from "react";

type Unlock = (prev: string | null, form: FormData) => Promise<string | null>;

// Shared by proposals (/proposal/[slug]) and decks (/deck/[slug]); the page passes its bound unlock action.
// className/style let a page restyle the gate (the report uses its own light theme).
export default function Gate({
  client,
  agency,
  title,
  button = "Buka proposal",
  unlock,
  className = "",
  style,
  clientLogo,
  agencyLogo,
}: {
  client?: string; // left out on the general rate card: only the agency logo shows
  agency: string;
  title?: string;
  button?: string;
  unlock: Unlock;
  className?: string;
  style?: CSSProperties;
  clientLogo?: string; // shown instead of the client's name when given
  agencyLogo?: string; // shown at the client logo's size, in place of the agency name and the top badge
}) {
  const [error, action, pending] = useActionState(unlock, null);
  return (
    <main className={`gate ${className}`} style={style}>
      <div className="gate-card">
        {!agencyLogo && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src="/icon.png" alt={agency} className="gate-logo" />
        )}
        <p className="gate-co">
          {agencyLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={agencyLogo} alt={agency} className="gate-agency-logo" />
          ) : (
            agency
          )}{" "}
          {client && (
            <>
              <span>×</span>{" "}
              {clientLogo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={clientLogo} alt={client} className="gate-client-logo" />
              ) : (
                <b className="rx-text-dark">{client}</b>
              )}
            </>
          )}
        </p>
        <h1 className="display">{title ?? `Proposal untuk ${client}`}</h1>
        <form action={action} className="gate-form">
          <label htmlFor="code">Kode akses</label>
          <input id="code" name="code" autoComplete="off" autoCapitalize="characters" spellCheck={false} placeholder="XXXX-XXXX-XXXX" required autoFocus />
          {error && <p className="gate-err" role="alert">{error}</p>}
          <button className="btn btn-light" disabled={pending}>{pending ? "Memeriksa…" : button}</button>
        </form>
        <p className="gate-hint">Kode akses 12 karakter dikirim terpisah dari link ini.</p>
      </div>
    </main>
  );
}
