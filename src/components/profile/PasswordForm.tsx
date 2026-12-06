"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, KeyRound } from "lucide-react";
import { changePassword } from "@/app/(app)/profile/actions";

function PasswordInput({ name, label, autoComplete }: { name: string; label: string; autoComplete: string }) {
  const [visible, setVisible] = useState(false);
  return (
    <div>
      <label className="label" htmlFor={name}>
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={visible ? "text" : "password"}
          autoComplete={autoComplete}
          className="input pr-10"
          required
        />
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          className="absolute right-1 top-1/2 -translate-y-1/2 rounded-lg p-2.5 text-zinc-400 hover:text-zinc-700"
          aria-label={visible ? "Parolni yashirish" : "Parolni ko'rsatish"}
        >
          {visible ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>
    </div>
  );
}

/** Change the password (students start with the common 1234). */
export function PasswordForm() {
  const [state, action, pending] = useActionState(changePassword, undefined);
  return (
    <form key={state?.ok ? "done" : "form"} action={action} className="space-y-3">
      <PasswordInput name="current" label="Hozirgi parol" autoComplete="current-password" />
      <PasswordInput name="next" label="Yangi parol" autoComplete="new-password" />
      <PasswordInput name="repeat" label="Yangi parolni takrorlang" autoComplete="new-password" />
      {state?.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{state.error}</p>}
      {state?.ok && (
        <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          Parol o'zgartirildi ✅ Endi yangi parol bilan kirasan.
        </p>
      )}
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        <KeyRound size={16} /> {pending ? "Saqlanmoqda..." : "Parolni o'zgartirish"}
      </button>
    </form>
  );
}
