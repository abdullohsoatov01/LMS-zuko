import Link from "next/link";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { getTeacherClasses } from "@/lib/queries";
import { addDays, todayString } from "@/lib/gamification";
import { logDays, readDay, type LogEntry } from "@/lib/qorinvoy-log";
import { PageHeader } from "@/components/AppShell";
import { TeacherAiChat } from "@/components/teacher/TeacherAiChat";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "AI yordamchi" };

const hhmm = (iso: string) => new Intl.DateTimeFormat("uz", { timeZone: "Asia/Tashkent", hour: "2-digit", minute: "2-digit" }).format(new Date(iso));
const ddmm = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;

/**
 * «AI yordamchi»: the teacher's own assistant (tab «Yordamchi»), and what students asked Qorinvoy
 * (tab «Suhbatlar») with anything worrying flagged on top.
 */
export default async function TeacherAiPage({ searchParams }: { searchParams: Promise<{ tab?: string; s?: string }> }) {
  const teacher = await requireTeacher();
  const { tab, s } = await searchParams;
  const showLog = tab === "log";

  const tabs = (
    <div className="mb-4 flex gap-1 rounded-xl bg-zinc-100 p-1">
      {[
        { id: "", label: "🤖 Yordamchi" },
        { id: "log", label: "💬 O'quvchilar suhbatlari" },
      ].map((t) => (
        <Link
          key={t.id}
          href={t.id ? `/teacher/ai?tab=${t.id}` : "/teacher/ai"}
          className={`flex-1 rounded-lg px-3 py-2 text-center text-sm font-semibold ${(t.id === "log") === showLog ? "bg-surface text-zinc-900 shadow-sm" : "text-zinc-500"}`}
        >
          {t.label}
        </Link>
      ))}
    </div>
  );

  if (!showLog) {
    return (
      <div className="mx-auto max-w-3xl">
        <PageHeader title="AI yordamchi" mascot="happy" subtitle="Guruhlaringizni biladi: tahlil, test savollari, ota-onaga xabar" />
        {tabs}
        <TeacherAiChat />
      </div>
    );
  }

  // Conversations: every student of the teacher, the last 3 days scanned for flags.
  const classes = await getTeacherClasses(teacher.id);
  const { data } = classes.length
    ? await db()
        .from("users")
        .select("id, full_name, avatar, class_id")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
        .eq("role", "student")
        .neq("status", "left")
        .order("full_name")
    : { data: [] };
  const students = (data ?? []) as { id: string; full_name: string; avatar: string; class_id: string }[];
  const today = todayString();
  const recent = [today, addDays(today, -1), addDays(today, -2)];
  const summary = await Promise.all(
    students.map(async (st) => {
      const days = await Promise.all(recent.map((d) => readDay(st.id, d).then((list) => list.map((e) => ({ ...e, day: d })))));
      const entries = days.flat();
      return { ...st, recentCount: entries.length, flags: entries.filter((e) => e.flag) };
    }),
  );
  const flagged = summary.flatMap((x) => x.flags.map((f) => ({ ...f, who: x.full_name, id: x.id })));
  const selected = summary.find((x) => x.id === s) ?? null;
  let history: { day: string; entries: LogEntry[] }[] = [];
  if (selected) {
    const days = await logDays(selected.id, 7);
    history = await Promise.all(days.map(async (day) => ({ day, entries: await readDay(selected.id, day) })));
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="AI yordamchi" mascot="think" subtitle="O'quvchilar Qorinvoydan nima so'rayapti" />
      {tabs}

      {flagged.length > 0 && (
        <section className="card mb-4 border-rose-300 bg-rose-50 p-4 dark:bg-rose-500/10">
          <h2 className="mb-2 font-semibold text-rose-700">⚠️ E'tibor talab qiladi (oxirgi 3 kun)</h2>
          <ul className="space-y-2 text-sm">
            {flagged.map((f, i) => (
              <li key={i}>
                <Link href={`/teacher/ai?tab=log&s=${f.id}`} className="block rounded-lg bg-white/70 px-3 py-2 hover:bg-white dark:bg-white/5">
                  <b>{f.who}</b> · <span className="text-rose-600">{f.flag}</span> · {ddmm(f.day)} {hhmm(f.t)}
                  <div className="mt-0.5 text-zinc-700">«{f.q}»</div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="grid gap-4 md:grid-cols-[260px_1fr]">
        <section className="card h-fit overflow-hidden">
          <ul className="divide-y divide-zinc-100">
            {summary.map((x) => (
              <li key={x.id}>
                <Link
                  href={`/teacher/ai?tab=log&s=${x.id}`}
                  className={`flex items-center gap-2 px-3 py-2.5 text-sm hover:bg-zinc-50 ${selected?.id === x.id ? "bg-primary-soft font-semibold" : ""}`}
                >
                  <span><Avatar value={x.avatar} /></span>
                  <span className="min-w-0 flex-1 truncate text-zinc-800">{x.full_name}</span>
                  {x.flags.length > 0 && <span className="text-xs">⚠️</span>}
                  <span className="text-xs text-zinc-400">{x.recentCount || ""}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="card overflow-hidden">
          {!selected ? (
            <p className="p-6 text-center text-sm text-zinc-500">
              Chapdan o'quvchini tanlang. Raqam — oxirgi 3 kundagi savollari soni. Har o'quvchi kuniga ko'pi bilan 60 ta savol bera oladi.
            </p>
          ) : history.length === 0 ? (
            <p className="p-6 text-center text-sm text-zinc-500">{selected.full_name} hali Qorinvoy bilan gaplashmagan.</p>
          ) : (
            <div className="divide-y divide-zinc-100">
              {history.map((h) => (
                <div key={h.day} className="p-4">
                  <div className="mb-2 text-xs font-bold uppercase text-zinc-400">
                    {ddmm(h.day)} · {h.entries.length} ta savol
                  </div>
                  <ul className="space-y-3">
                    {h.entries.map((e, i) => (
                      <li key={i} className={`rounded-xl p-3 text-sm ${e.flag ? "bg-rose-50 ring-1 ring-rose-200" : "bg-zinc-50"}`}>
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          {hhmm(e.t)} · {e.page}
                          {e.flag && <span className="font-semibold text-rose-600">⚠️ {e.flag}</span>}
                        </div>
                        <div className="mt-1 font-medium text-zinc-900">🧒 {e.q}</div>
                        <div className="mt-1 line-clamp-4 whitespace-pre-wrap text-zinc-600">🐱 {e.a}</div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
