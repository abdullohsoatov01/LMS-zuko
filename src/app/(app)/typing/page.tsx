import { Medal } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTeacherClasses } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { PageHeader } from "@/components/AppShell";
import { TypingTest } from "@/components/TypingTest";

type ResultRow = { user_id: string; wpm: number; accuracy: number; duration: number; lang: string; created_at: string };

export default async function TypingPage() {
  const user = await requireUser();

  // The board: the student's group, or every group of the teacher.
  const classIds =
    user.role === "teacher" ? (await getTeacherClasses(user.id)).map((c) => c.id) : user.class_id ? [user.class_id] : [];
  const { data: people } = classIds.length
    ? await db()
        .from("users")
        .select("id, full_name, avatar")
        .in("class_id", classIds)
        .eq("role", "student")
        .neq("status", "left")
    : { data: [] };
  const ids = [...new Set([...(people ?? []).map((p) => p.id as string), user.id])];

  const [{ data: mine }, { data: all }] = await Promise.all([
    db().from("typing_results").select("*").eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
    db().from("typing_results").select("user_id, wpm, accuracy").in("user_id", ids).gte("accuracy", 85),
  ]);
  const myResults = (mine ?? []) as ResultRow[];
  const bestBy = new Map<string, { wpm: number; accuracy: number }>();
  for (const r of (all ?? []) as Pick<ResultRow, "user_id" | "wpm" | "accuracy">[]) {
    const cur = bestBy.get(r.user_id);
    if (!cur || r.wpm > cur.wpm) bestBy.set(r.user_id, { wpm: r.wpm, accuracy: r.accuracy });
  }
  const myBest = bestBy.get(user.id)?.wpm ?? 0;
  const board = (people ?? [])
    .map((p) => ({ id: p.id as string, name: p.full_name as string, avatar: p.avatar as string, best: bestBy.get(p.id as string) }))
    .filter((p) => p.best)
    .sort((a, b) => b.best!.wpm - a.best!.wpm)
    .slice(0, 15);

  return (
    <>
      <PageHeader
        title="Tez yozish"
        mascot="cool"
        subtitle="Klaviaturada tez va xatosiz yoz. Kunning birinchi testi +10 XP, yangi rekord +15 XP."
      />

      <TypingTest best={myBest} />

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-3.5 text-base font-semibold text-zinc-900">
            <Medal size={17} className="text-amber-500" /> {user.role === "teacher" ? "O'quvchilar reytingi" : "Guruh reytingi"}
          </h2>
          {board.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-500">Hali natija yo'q. Birinchi bo'l!</p>
          ) : (
            <ol className="divide-y divide-zinc-100">
              {board.map((p, i) => (
                <li key={p.id} className={`flex items-center gap-3 px-5 py-2.5 ${p.id === user.id ? "bg-primary-soft" : ""}`}>
                  <span className="w-6 text-center font-mono text-sm font-bold text-zinc-400">
                    {i === 0 ? "🥇" : i === 1 ? "🥈" : i === 2 ? "🥉" : i + 1}
                  </span>
                  <span>{p.avatar}</span>
                  <span className="min-w-0 flex-1 truncate text-[15px] text-zinc-900">{p.name}</span>
                  <span className="font-mono text-sm text-zinc-500">{p.best!.accuracy}%</span>
                  <b className="w-20 text-right font-mono text-zinc-900">{p.best!.wpm} WPM</b>
                </li>
              ))}
            </ol>
          )}
          <p className="border-t border-zinc-100 px-5 py-2.5 text-xs text-zinc-400">Reytingga aniqligi 85% dan yuqori natijalar kiradi.</p>
        </section>

        <section className="card overflow-hidden">
          <h2 className="border-b border-zinc-200 px-5 py-3.5 text-base font-semibold text-zinc-900">Mening natijalarim</h2>
          {myResults.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-500">Hali test topshirmagansan.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {myResults.map((r, i) => (
                <li key={i} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="w-32 shrink-0 text-zinc-500">{formatDateTime(r.created_at)}</span>
                  <span className="flex-1 text-zinc-500">
                    {r.duration} s · {r.lang === "en" ? "English" : "O'zbekcha"}
                  </span>
                  <span className="font-mono text-zinc-500">{r.accuracy}%</span>
                  <b className="w-20 text-right font-mono text-zinc-900">{r.wpm} WPM</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
