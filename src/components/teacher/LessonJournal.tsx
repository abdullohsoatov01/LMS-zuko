"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { CheckCircle2, Loader2, Minus, Phone, Plus, ShieldCheck } from "lucide-react";
import { confirmLesson, markAttendanceLive, markHomeworkLive } from "@/app/teacher/actions";
import type { StudentStatus } from "@/lib/db";
import { ATTENDANCE_XP, HOMEWORK_XP } from "@/lib/gamification";

import { StudentCard } from "./StudentCard";
import { StudentMenu } from "./StudentMenu";
import { Avatar } from "@/components/Avatar";

type Mark = { status: "present" | "late" | "absent"; homework?: string | null };
export type JournalStudent = {
  id: string;
  full_name: string;
  avatar: string;
  status: StudentStatus;
  mice: number;
  /** Total XP, shown in the journal (lessons pay XP since the move away from mice). */
  xp?: number;
  parent_phone: string | null;
};
type Lesson = { id: string; title: string; emoji: string };

function short(date: string) {
  return `${date.slice(8, 10)}.${date.slice(5, 7)}`;
}

/**
 * The lesson journal: students down the side, past lessons across the top, and today's column.
 * Every «+ / −» and homework «✓ / ✗» is saved the moment it is pressed and gives (or takes back) the
 * XP straight away; «Tasdiqlash» then saves the topic and homework text and finishes the lesson.
 */
export function LessonJournal({
  classId,
  date,
  today,
  students,
  historyDates,
  history,
  initial,
  lessons,
  suggestedLessonId,
  session,
  previousHomework,
  groups,
}: {
  classId: string;
  date: string;
  today: string;
  students: JournalStudent[];
  historyDates: string[];
  history: Record<string, Record<string, Mark>>;
  initial: Record<string, Mark>;
  lessons: Lesson[] | null;
  suggestedLessonId: string | null;
  session: { lesson_id: string; finished: boolean; homework: string } | null;
  previousHomework: string | null;
  groups: { id: string; name: string }[];
  /** Old mice amounts from the economy settings — no longer used (lessons pay XP: ATTENDANCE_XP, HOMEWORK_XP). */
  mice?: { coming: number; homework: number };
}) {
  const router = useRouter();
  const active = students.filter((s) => s.status !== "frozen");
  const frozen = students.filter((s) => s.status === "frozen");

  const [came, setCame] = useState<Record<string, "present" | "absent">>(() =>
    Object.fromEntries(Object.entries(initial).map(([id, m]) => [id, m.status === "absent" ? "absent" : "present"] as const)),
  );
  const [homework, setHomework] = useState<Record<string, "done" | "none">>(() =>
    Object.fromEntries(
      Object.entries(initial)
        .filter(([, m]) => m.homework)
        .map(([id, m]) => [id, m.homework === "done" ? "done" : "none"] as const),
    ),
  );
  const [mice, setMice] = useState<Record<string, number | undefined>>(() => Object.fromEntries(students.map((s) => [s.id, s.xp])));
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [topic, setTopic] = useState(session?.lesson_id ?? suggestedLessonId ?? "");
  const [task, setTask] = useState(session?.homework ?? "");
  const [result, setResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  /** Runs a live save for one student, rolling the screen back if it fails. */
  async function save(id: string, apply: () => void, undo: () => void, call: () => Promise<{ error?: string; xp?: number }>) {
    setResult(null);
    setRowError(null);
    apply();
    setSaving((s) => ({ ...s, [id]: true }));
    try {
      const r = await call();
      if (r.error) {
        undo();
        setRowError(r.error);
      } else if (typeof r.xp === "number") {
        setMice((m) => ({ ...m, [id]: r.xp! }));
      }
    } catch {
      undo();
      setRowError("Saqlab bo'lmadi. Internetni tekshirib, qaytadan bosing.");
    } finally {
      setSaving((s) => ({ ...s, [id]: false }));
    }
  }

  function mark(id: string, value: "present" | "absent") {
    if (came[id] === value || saving[id]) return;
    const prevCame = came[id];
    const prevHw = homework[id];
    save(
      id,
      () => {
        setCame((c) => ({ ...c, [id]: value }));
        if (value === "absent")
          setHomework((h) => {
            const copy = { ...h };
            delete copy[id];
            return copy;
          });
      },
      () => {
        setCame((c) => {
          const copy = { ...c };
          if (prevCame) copy[id] = prevCame;
          else delete copy[id];
          return copy;
        });
        if (prevHw) setHomework((h) => ({ ...h, [id]: prevHw }));
      },
      () => markAttendanceLive(classId, date, id, value),
    );
  }

  function markHomework(id: string, value: "done" | "none") {
    if (homework[id] === value || saving[id]) return;
    const prev = homework[id];
    save(
      id,
      () => setHomework((h) => ({ ...h, [id]: value })),
      () =>
        setHomework((h) => {
          const copy = { ...h };
          if (prev) copy[id] = prev;
          else delete copy[id];
          return copy;
        }),
      () => markHomeworkLive(classId, date, id, value),
    );
  }

  const marked = active.filter((s) => came[s.id]).length;
  const presentCount = active.filter((s) => came[s.id] === "present").length;
  const absentList = active.filter((s) => came[s.id] === "absent");
  const allMarked = marked === active.length && active.length > 0;
  const busy = Object.values(saving).some(Boolean);

  function confirm() {
    setResult(null);
    startTransition(async () => {
      const r = await confirmLesson(classId, date, { lessonId: lessons?.length ? topic || null : null, homeworkText: task });
      if (r.error) {
        setResult({ ok: false, text: r.error });
        return;
      }
      setResult({
        ok: true,
        text: `Dars yakunlandi: ${r.present} ta keldi, ${r.absent} ta kelmadi, ${r.homeworkDone} ta uyga vazifani bajargan.${
          lessons?.length ? " Mavzu testi ochildi." : ""
        }`,
      });
      router.refresh();
    });
  }

  const cellBtn = (on: boolean, onCls: string) =>
    `flex h-9 w-9 items-center justify-center rounded-lg border text-base font-bold transition ${
      on ? onCls : "border-zinc-200 bg-surface text-zinc-400 hover:bg-zinc-50"
    }`;

  return (
    <div className="space-y-4">
      {previousHomework && (
        <p className="card px-5 py-3 text-[15px] text-zinc-700">
          🏠 <b>O'tgan darsdagi uyga vazifa:</b> {previousHomework}
        </p>
      )}

      <section className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-[15px]">
            <thead>
              <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                <th className="sticky left-0 z-10 bg-surface px-4 py-3 font-medium">O'quvchi</th>
                {historyDates.map((d) => (
                  <th key={d} className="px-1 py-3 text-center font-medium">
                    <Link href={`?date=${d}`} className="hover:text-zinc-900" title="Shu kunni ochish">
                      {short(d)}
                    </Link>
                  </th>
                ))}
                <th className="bg-primary-soft px-2 py-3 text-center font-bold text-primary-text">
                  {date === today ? "Bugun" : short(date)}
                  <div className="font-normal">keldi? · +{ATTENDANCE_XP.present} XP</div>
                </th>
                <th className="bg-primary-soft px-2 py-3 text-center font-bold text-primary-text">
                  Uy vazifasi
                  <div className="font-normal">bajardimi? · +{HOMEWORK_XP} XP</div>
                </th>
                <th className="px-2 py-3 text-center font-medium">⚡ XP</th>
                <th className="w-10" />
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {active.map((s) => {
                const c = came[s.id];
                return (
                  <tr key={s.id}>
                    <td className="sticky left-0 z-10 bg-surface px-4 py-2">
                      <StudentCard student={s} />
                    </td>
                    {historyDates.map((d) => {
                      const h = history[s.id]?.[d];
                      return (
                        <td key={d} className="px-1 py-2 text-center">
                          {h ? (
                            <span
                              className={`inline-flex h-7 min-w-7 items-center justify-center rounded-md px-1 text-xs font-bold ${
                                h.status === "absent" ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"
                              }`}
                              title={`${h.status === "absent" ? "Kelmadi" : "Keldi"}${h.homework ? ` · uy vazifasi: ${h.homework === "done" ? "bajargan" : "bajarmagan"}` : ""}`}
                            >
                              {h.status === "absent" ? "−" : "+"}
                              {h.homework === "done" ? "✓" : h.homework ? "✗" : ""}
                            </span>
                          ) : (
                            <span className="text-zinc-300">·</span>
                          )}
                        </td>
                      );
                    })}
                    <td className="bg-primary-soft/40 px-2 py-2">
                      <div className="flex justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => mark(s.id, "present")}
                          className={cellBtn(c === "present", "border-emerald-500 bg-emerald-500 text-white")}
                          aria-label="Keldi"
                          title={`Keldi (+${ATTENDANCE_XP.present} XP)`}
                        >
                          <Plus size={18} />
                        </button>
                        <button
                          type="button"
                          onClick={() => mark(s.id, "absent")}
                          className={cellBtn(c === "absent", "border-rose-500 bg-rose-500 text-white")}
                          aria-label="Kelmadi"
                          title="Kelmadi"
                        >
                          <Minus size={18} />
                        </button>
                      </div>
                    </td>
                    <td className="bg-primary-soft/40 px-2 py-2">
                      <div className={`flex justify-center gap-1.5 ${c === "present" ? "" : "pointer-events-none opacity-25"}`}>
                        <button
                          type="button"
                          onClick={() => markHomework(s.id, "done")}
                          className={cellBtn(homework[s.id] === "done", "border-emerald-500 bg-emerald-50 text-emerald-700")}
                          title={`Bajargan (+${HOMEWORK_XP} XP)`}
                        >
                          ✓
                        </button>
                        <button
                          type="button"
                          onClick={() => markHomework(s.id, "none")}
                          className={cellBtn(homework[s.id] === "none", "border-rose-500 bg-rose-50 text-rose-700")}
                          title="Bajarmagan"
                        >
                          ✗
                        </button>
                      </div>
                    </td>
                    <td className="px-2 py-2 text-center font-mono font-bold text-zinc-900">
                      {saving[s.id] ? <Loader2 size={16} className="mx-auto animate-spin text-zinc-400" /> : (mice[s.id] ?? "—")}
                    </td>
                    <td className="px-1 py-2">
                      <StudentMenu
                        student={{ id: s.id, full_name: s.full_name, status: s.status }}
                        classId={classId}
                        groups={groups}
                        onMice={(total) => typeof total === "number" && setMice((m) => ({ ...m, [s.id]: total }))}
                      />
                    </td>
                  </tr>
                );
              })}
              {frozen.map((s) => (
                <tr key={s.id} className="bg-sky-50/50 text-zinc-500">
                  <td className="sticky left-0 z-10 bg-sky-50 px-4 py-2">
                    ❄️ <StudentCard student={s} />
                  </td>
                  <td colSpan={historyDates.length + 2} className="px-2 py-2 text-center text-xs">
                    Muzlatilgan — davomatda qatnashmaydi
                  </td>
                  <td className="px-2 py-2 text-center font-mono">{mice[s.id] ?? "—"}</td>
                  <td className="px-1 py-2">
                    <StudentMenu student={{ id: s.id, full_name: s.full_name, status: s.status }} classId={classId} groups={groups} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {rowError && <p className="border-t border-zinc-100 bg-rose-50 px-5 py-2 text-sm font-medium text-rose-600">{rowError}</p>}
      </section>

      {/* Topic, homework text and finishing the lesson */}
      <section className="card space-y-4 p-5">
        <div className="grid gap-4 md:grid-cols-2">
          {lessons && lessons.length > 0 ? (
            <label className="block">
              <span className="label">📚 Bugungi mavzu</span>
              <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
                {lessons.map((l, i) => (
                  <option key={l.id} value={l.id}>
                    {i + 1}. {l.title}
                    {l.id === suggestedLessonId ? " — navbatdagi" : ""}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <p className="text-sm text-zinc-500">
              Guruhga kurs biriktirilmagan, shuning uchun mavzu va test yo'q.{" "}
              <Link href="?view=settings" className="font-semibold text-primary-text underline">
                Sozlamalar
              </Link>
            </p>
          )}
          <label className="block">
            <span className="label">🏠 Keyingi darsga uyga vazifa</span>
            <input
              className="input"
              value={task}
              maxLength={1000}
              onChange={(e) => setTask(e.target.value)}
              placeholder="Masalan: Word'da 1 sahifalik konspekt yozish"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center gap-4 rounded-xl bg-zinc-50 p-4">
          <div className="min-w-[200px] flex-1 text-sm text-zinc-600">
            Belgilandi: <b className="text-zinc-900">{marked} / {active.length}</b> · keldi {presentCount} · kelmadi {absentList.length}
            <br />
            <span className="text-xs">⚡ Kelgani +{ATTENDANCE_XP.present} XP, vazifa +{HOMEWORK_XP} XP — darhol beriladi.</span>
          </div>
          <button type="button" onClick={confirm} disabled={pending || busy || !allMarked} className="btn btn-primary btn-lg">
            <ShieldCheck size={18} /> {pending ? "Saqlanmoqda..." : session?.finished ? "Qayta tasdiqlash" : "Darsni tasdiqlash"}
          </button>
        </div>
        {!allMarked && active.length > 0 && (
          <p className="text-sm text-amber-700">Har bir o'quvchiga + yoki − qo'ying.</p>
        )}
        {session?.finished && !result && (
          <p className="flex items-center gap-1.5 text-sm text-emerald-700">
            <CheckCircle2 size={16} /> Bu dars tasdiqlangan. Belgini o'zgartirsangiz, u darhol saqlanadi.
          </p>
        )}
        {result && (
          <p className={`rounded-lg px-3 py-2 text-sm font-medium ${result.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>
            {result.text}
          </p>
        )}
      </section>

      {result?.ok && absentList.length > 0 && (
        <section className="card overflow-hidden">
          <h2 className="border-b border-zinc-200 px-5 py-3.5 text-base font-semibold text-zinc-900">
            Kelmaganlar <span className="badge bg-rose-50 text-rose-600">{absentList.length}</span>
          </h2>
          <ul className="divide-y divide-zinc-100">
            {absentList.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-2.5">
                <span><Avatar value={s.avatar} /></span>
                <span className="min-w-0 flex-1 truncate">{s.full_name}</span>
                {s.parent_phone ? (
                  <a href={`tel:${s.parent_phone.replace(/\s/g, "")}`} className="flex items-center gap-1.5 text-sm text-zinc-600 hover:text-zinc-900">
                    <Phone size={14} /> {s.parent_phone}
                  </a>
                ) : (
                  <span className="text-sm text-zinc-400">telefon yo'q</span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
