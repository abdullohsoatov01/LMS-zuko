const STYLE: Record<number, string> = {
  5: "peer-checked:bg-emerald-500 peer-checked:border-emerald-500",
  4: "peer-checked:bg-sky-500 peer-checked:border-sky-500",
  3: "peer-checked:bg-amber-500 peer-checked:border-amber-500",
  2: "peer-checked:bg-rose-500 peer-checked:border-rose-500",
  1: "peer-checked:bg-rose-600 peer-checked:border-rose-600",
};

/** Five radio buttons named "grade" (no JavaScript needed). */
export function GradePicker({ defaultValue, name = "grade" }: { defaultValue?: number | null; name?: string }) {
  return (
    <div className="flex gap-1.5" role="radiogroup" aria-label="Baho">
      {[5, 4, 3, 2, 1].map((g) => (
        <label key={g} className="cursor-pointer">
          <input type="radio" name={name} value={g} defaultChecked={defaultValue === g} className="peer sr-only" required />
          <span
            className={`flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 bg-surface text-base font-bold text-zinc-700 transition hover:bg-zinc-50 peer-checked:text-white peer-focus-visible:ring-4 peer-focus-visible:ring-primary-ring ${STYLE[g]}`}
          >
            {g}
          </span>
        </label>
      ))}
    </div>
  );
}
