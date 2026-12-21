"use client";

import { useActionState } from "react";
import { adminChangePassword } from "../../actions";

const input =
  "mt-1.5 w-full rounded-full border border-line bg-subtle px-4 py-2.5 text-ink outline-none focus:border-ink/40";

export default function PasswordForm() {
  const [result, action, pending] = useActionState(adminChangePassword, null);
  return (
    <form action={action} key={result?.ok ? "done" : "form"} className="mt-6 space-y-3">
      <label className="block text-sm text-ink-soft">
        Password lama
        <input type="password" name="current" required autoComplete="current-password" className={input} />
      </label>
      <label className="block text-sm text-ink-soft">
        Password baru (minimal 10 karakter)
        <input type="password" name="next" required minLength={10} autoComplete="new-password" className={input} />
      </label>
      <label className="block text-sm text-ink-soft">
        Ulangi password baru
        <input type="password" name="again" required minLength={10} autoComplete="new-password" className={input} />
      </label>
      {result && <p className={`text-sm ${result.ok ? "text-good" : "text-bad"}`}>{result.message}</p>}
      <button disabled={pending} className="w-full rounded-full bg-invert px-3 py-2.5 font-medium text-on-invert disabled:opacity-50">
        {pending ? "Menyimpan…" : "Simpan password baru"}
      </button>
    </form>
  );
}
