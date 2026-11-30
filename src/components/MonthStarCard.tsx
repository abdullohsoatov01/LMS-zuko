import Link from "next/link";
import { todayString } from "@/lib/gamification";
import { monthStandings, monthStar, prevMonth } from "@/lib/month-star";
import { formatMonth } from "@/lib/payments";
import { Mascot } from "./Mascot";
import { Avatar } from "@/components/Avatar";

const MEDAL = ["🥇", "🥈", "🥉"];

/**
 * Student dashboard: last month's «Oy o'quvchisi» of the group, and this month's race with the
 * student's own place — the reason to do one more test today.
 */
export async function MonthStarCard({ classId, userId }: { classId: string; userId: string }) {
  const month = todayString().slice(0, 7);
  const [star, standings] = await Promise.all([monthStar(classId, prevMonth(month)), monthStandings(classId, month)]);
  const top = standings.filter((s) => s.points > 0).slice(0, 3);
  const myIndex = standings.findIndex((s) => s.id === userId);
  const me = standings[myIndex];
  const leader = standings[0];
  const gap = me && leader && myIndex > 0 ? leader.points - me.points : 0;
  if (!star && top.length === 0) return null;

  return (
    <section className="card mt-4 overflow-hidden">
      {star && (
        <div className="relative flex items-center gap-3 bg-gradient-to-r from-amber-300 via-amber-200 to-orange-200 px-4 py-3 dark:from-amber-500/30 dark:via-amber-500/20 dark:to-orange-500/20">
          <Mascot pose="head" face="proud" interactive={false} wear={{ hat: "hat-crown" }} className="w-12 shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wide text-amber-800 dark:text-amber-200">{formatMonth(prevMonth(month))} oyining o'quvchisi</div>
            <div className="truncate font-display text-lg font-bold text-zinc-900">
              <Avatar value={star.avatar} /> {star.full_name}
              {star.id === userId && " — bu sen! 🎉"}
            </div>
          </div>
          <span className="text-3xl">🏆</span>
        </div>
      )}
      {top.length > 0 && (
        <div className="p-4">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="font-semibold text-zinc-900">🏁 {formatMonth(month)} poygasi</h3>
            <Link href="/leaderboard" className="text-xs font-semibold text-primary-text">
              Reyting →
            </Link>
          </div>
          <ol className="space-y-1.5">
            {top.map((s, i) => (
              <li key={s.id} className={`flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm ${s.id === userId ? "bg-primary-soft font-semibold" : ""}`}>
                <span className="w-6 text-center">{MEDAL[i]}</span>
                <Link href={`/students/${s.id}`} className="min-w-0 flex-1 truncate text-zinc-800 hover:underline">
                  {s.full_name}
                  {s.id === userId ? " (sen)" : ""}
                </Link>
                <b className="text-zinc-900">{s.points}</b>
                <span className="text-xs text-zinc-400">ball</span>
              </li>
            ))}
          </ol>
          {me && myIndex > 2 && (
            <p className="mt-2 rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-700">
              Sen <b>{myIndex + 1}-o'rindasan</b> · {me.points} ball. Birinchigacha <b>{gap}</b> ball — bitta test yoki uyga vazifa ham yordam beradi! 💪
            </p>
          )}
          {me && myIndex > 0 && myIndex <= 2 && gap > 0 && (
            <p className="mt-2 text-sm text-zinc-600">Birinchi o'ringacha atigi <b>{gap}</b> ball! 🔥</p>
          )}
          <p className="mt-2 text-[11px] text-zinc-400">Ball: testlardan XP + darsga kelgani + uyga vazifa ×10. Oy oxirida g'olib ota-onasiga tabrik boradi.</p>
        </div>
      )}
    </section>
  );
}
