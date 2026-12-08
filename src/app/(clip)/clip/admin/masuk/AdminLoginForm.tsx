"use client";

import { useActionState } from "react";
import { adminLogin } from "../actions";

export default function AdminLoginForm() {
  const [error, action, pending] = useActionState(adminLogin, null);
  return (
    <form action={action} className="mt-6 space-y-3">
      <label className="block text-sm text-ink-soft">
        Password admin
        <input
          type="password"
          name="password"
          required
          autoFocus
          className="mt-1.5 w-full rounded-full border border-line bg-subtle px-4 py-2.5 text-ink outline-none focus:border-ink/40"
        />
      </label>
      {error && <p className="text-sm text-bad">{error}</p>}
      <button disabled={pending} className="w-full rounded-full bg-invert px-3 py-2.5 font-medium text-on-invert disabled:opacity-50">
        {pending ? "Memeriksa…" : "Masuk"}
      </button>
    </form>
  );
}
