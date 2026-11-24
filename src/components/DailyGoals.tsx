import Link from "next/link";
import { Check } from "lucide-react";
import { Mascot } from "./Mascot";

export type Goal = { id: string; emoji: string; title: string; hint: string; done: boolean; href?: string };

/** Today's small goals: a reason to come back every day. Zukko cheers as they get done. */
export function DailyGoals({ goals }: { goals: Goal[] }) {
  const done = goals.filter((g) => g.done).length;
  const all = done === goals.length;
  const pct = goals.length ? done / goals.length : 0;
  const R = 26;
  const C = 2 * Math.PI * R;

  return (
    <section className="card mt-4 overflow-hidden">
      <div className="flex items-center gap-4 border-b border-zinc-200 px-5 py-4">
        {/* Progress ring */}
        <div className="relative h-16 w-16 shrink-0">
          <svg viewBox="0 0 64 64" className="h-16 w-16 -rotate-90">
            <circle cx="32" cy="32" r={R} fill="none" strokeWidth="7" className="stroke-zinc-200" />
            <circle
              cx="32"
              cy="32"
              r={R}
              fill="none"
              strokeWidth="7"
              strokeLinecap="round"
              stroke="#ff6a13"
              strokeDasharray={C}
              strokeDashoffset={C * (1 - pct)}
              className="transition-all duration-700"
            />
          </svg>
          <span className="absolute inset-0 flex items-center justify-center font-display text-sm font-bold text-zinc-900">
            {done}/{goals.length}
          </span>
        </div>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-semibold text-zinc-900">Bugungi maqsadlar</h2>
          <p className="text-sm text-zinc-500">
            {all ? "Hammasi bajarildi! Bugun sen chempionsan 🏆" : "Har kuni ozgina — va sen zukkosan. Ertaga yangilanadi."}
          </p>
        </div>
        <Mascot pose={all ? "dance" : "head"} face={all ? "love" : done > 0 ? "happy" : "think"} className={all ? "w-20" : "w-12"} />
      </div>
      <ul className="grid gap-px bg-zinc-200 sm:grid-cols-3">
        {goals.map((g) => {
          const body = (
            <>
              <span
                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xl transition ${
                  g.done ? "bg-emerald-500 text-white" : "bg-primary-soft"
                }`}
              >
                {g.done ? <Check size={20} strokeWidth={3} /> : g.emoji}
              </span>
              <span className="min-w-0">
                <span className={`block text-[15px] font-semibold ${g.done ? "text-zinc-400 line-through" : "text-zinc-900"}`}>
                  {g.title}
                </span>
                <span className="block text-xs text-zinc-500">{g.hint}</span>
              </span>
            </>
          );
          return (
            <li key={g.id} className="bg-surface">
              {g.href && !g.done ? (
                <Link href={g.href} className="flex items-center gap-3 px-5 py-3.5 transition hover:bg-primary-soft/60">
                  {body}
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-5 py-3.5">{body}</div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
