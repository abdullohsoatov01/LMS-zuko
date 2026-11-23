"use client";

import { useActionState, useEffect, useRef, useTransition } from "react";

export type FormResult = { error?: string; ok?: boolean } | undefined;

/** A form bound to a server action that returns { error } or { ok }; clears itself after success. */
export function ActionForm({
  action,
  children,
  submitLabel,
  submitIcon,
  successText,
  resetOnSuccess = true,
  className = "",
}: {
  action: (state: FormResult, form: FormData) => Promise<FormResult>;
  children: React.ReactNode;
  submitLabel: string;
  submitIcon?: React.ReactNode;
  successText?: string;
  resetOnSuccess?: boolean;
  className?: string;
}) {
  const [state, formAction, pending] = useActionState(action, undefined);
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state?.ok && resetOnSuccess) ref.current?.reset();
  }, [state, resetOnSuccess]);

  return (
    <form ref={ref} action={formAction} className={className}>
      {children}
      {state?.error && (
        <p className="mt-4 animate-shake rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{state.error}</p>
      )}
      {state?.ok && successText && (
        <p className="mt-4 animate-pop rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          {successText}
        </p>
      )}
      <div className="mt-4 flex justify-end">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {submitIcon} {pending ? "Saqlanmoqda..." : submitLabel}
        </button>
      </div>
    </form>
  );
}

/** A button that runs a server action after an optional confirm() prompt. */
export function ActionButton({
  action,
  confirmText,
  children,
  className = "btn btn-outline btn-sm",
  title,
}: {
  action: () => Promise<unknown>;
  confirmText?: string;
  children: React.ReactNode;
  className?: string;
  title?: string;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <button
      type="button"
      title={title}
      disabled={pending}
      className={className}
      onClick={() => {
        if (confirmText && !confirm(confirmText)) return;
        startTransition(async () => {
          await action();
        });
      }}
    >
      {children}
    </button>
  );
}

export function Field({ label, htmlFor, hint, children }: { label: string; htmlFor?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>
        {label}
      </label>
      {children}
      {hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>}
    </div>
  );
}
