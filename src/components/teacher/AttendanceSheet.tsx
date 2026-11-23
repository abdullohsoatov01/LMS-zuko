"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BookOpenCheck, CheckCircle2, Flag, Pencil, Phone, Play, UserX } from "lucide-react";
import { finishSession, setAttendance, startSession } from "@/app/teacher/actions";
import type { AttendanceStatus } from "@/lib/db";

const OPTIONS: { status: AttendanceStatus; label: string; active: string }[] = [
  { status: "present", label: "Keldi", active: "border-emerald-500 bg-emerald-500 text-white" },
  { status: "late", label: "Kechikdi", active: "border-amber-500 bg-amber-500 text-white" },
  { status: "absent", label: "Kelmadi", active: "border-rose-500 bg-rose-500 text-white" },
];

type Student = { id: string; full_name: string; avatar: string; parent_phone: string | null };
type Lesson = { id: string; title: string; emoji: string };
type Session = { lesson_id: string; finished: boolean };

const SAVE_ERROR = "Saqlab bo'lmadi. Internetni tekshirib, qaytadan bosing.";

export function AttendanceSheet({
  classId,
  date,
  today,
  students,
  initial,
  lessons,
  session: initialSession,
  taught,
}: {
  classId: string;
  date: string;
  today: string;
  students: Student[];
  initial: Record<string, AttendanceStatus>;
  /** Lessons of the group's course in order; null when the group has no course. */
  lessons: Lesson[] | null;
  session: Session | null;
  /** Lessons already taught on other dates. */
  taught: string[];
}) {
  const router = useRouter();
  const [statuses, setStatuses] = useState(initial);
  const [session, setSession] = useState(initialSession);
  const [editingTopic, setEditingTopic] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const taughtSet = new Set(taught);
  const suggested = lessons?.find((l) => !taughtSet.has(l.id)) ?? lessons?.[lessons.length - 1];
  const [topic, setTopic] = useState(initialSession?.lesson_id ?? suggested?.id ?? "");

  function choose(studentId: string, status: AttendanceStatus) {
    const next = statuses[studentId] === status ? null : status;
    const previous = statuses;
    setStatuses((s) => {
      const copy = { ...s };
      if (next) copy[studentId] = next;
      else delete copy[studentId];
      return copy;
    });
    setError(null);
    startTransition(async () => {
      try {
        await setAttendance(classId, studentId, date, next);
      } catch {
        setStatuses(previous);
        setError(SAVE_ERROR);
      }
    });
  }

  function start() {
    if (!topic) return;
    setError(null);
    startTransition(async () => {
      try {
        const res = await startSession(classId, date, topic);
        if (res.error) return setError(res.error);
        setSession((s) => ({ lesson_id: topic, finished: s?.finished ?? false }));
        setEditingTopic(false);
        router.refresh();
      } catch {
        setError(SAVE_ERROR);
      }
    });
  }

  function finish() {
    setError(null);
    startTransition(async () => {
      try {
        const res = await finishSession(classId, date);
        if (res.error) return setError(res.error);
        setStatuses((s) => ({ ...s, ...Object.fromEntries((res.absent ?? []).map((id) => [id, "absent" as const])) }));
        setSession((s) => (s ? { ...s, finished: true } : s));
        router.refresh();
      } catch {
        setError(SAVE_ERROR);
      }
    });
  }

  const datePicker = (
    <label className="flex items-center gap-2 text-sm text-zinc-500" htmlFor="attendance-date">
      Sana
      <input
        id="attendance-date"
        type="date"
        className="input h-9 w-auto"
        value={date}
        max={today}
        onChange={(e) => e.target.value && router.push(`?tab=attendance&date=${e.target.value}`)}
      />
    </label>
  );
  const errorLine = error && <p className="bg-rose-50 px-5 py-2 text-sm font-medium text-rose-600">{error}</p>;

  // The group has no course: there is nothing to take the topic from.
  if (!lessons || lessons.length === 0) {
    return (
      <div className="card overflow-hidden">
        <div className="border-b border-zinc-200 px-5 py-4">{datePicker}</div>
        <div className="px-5 py-6 text-[15px] text-zinc-600">
          Yo'qlamadan oldin dars mavzusi tanlanadi, mavzular esa guruh kursidan olinadi. Avval guruhga kursni
          (metodikani) biriktiring.
          <div className="mt-3">
            <Link href="?tab=settings" className="btn btn-primary btn-sm">
              Sozlamalarga o'tish
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const indexOf = (id: string) => lessons.findIndex((l) => l.id === id);

  // Step 1: choose the topic of the lesson.
  if (!session || editingTopic) {
    return (
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-5 py-4">
          {datePicker}
          <span className="badge badge-gray px-2.5 py-1">1-qadam: dars mavzusi</span>
        </div>
        {errorLine}
        <div className="space-y-4 px-5 py-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-zinc-700">Bugun qaysi mavzu o'tiladi?</span>
            <select className="input" value={topic} onChange={(e) => setTopic(e.target.value)}>
              {lessons.map((l, i) => (
                <option key={l.id} value={l.id}>
                  {i + 1}. {l.title}
                  {taughtSet.has(l.id) ? " — o'tilgan ✓" : l.id === suggested?.id ? " — navbatdagi" : ""}
                </option>
              ))}
            </select>
          </label>
          <p className="text-sm text-zinc-500">
            Mavzular metodika bo'yicha ketma-ket. Navbatdagi mavzu avtomatik tanlandi.
          </p>
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={start} disabled={pending || !topic} className="btn btn-primary">
              <Play size={16} /> {session ? "Mavzuni saqlash" : "Yo'qlamani boshlash"}
            </button>
            {session && (
              <button type="button" onClick={() => setEditingTopic(false)} className="btn btn-outline">
                Bekor qilish
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Step 2: roll call; step 3: finish and see who is missing.
  const lessonIndex = indexOf(session.lesson_id);
  const lesson = lessons[lessonIndex];
  const counts = OPTIONS.map((o) => ({ ...o, n: Object.values(statuses).filter((s) => s === o.status).length }));
  const unmarked = students.filter((s) => !statuses[s.id]).length;
  const absent = students.filter((s) => statuses[s.id] === "absent");

  return (
    <div className="space-y-4">
      <div className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-5 py-4">
          {datePicker}
          <div className="flex min-w-0 flex-1 items-center gap-2 text-[15px]">
            <BookOpenCheck size={18} className="shrink-0 text-primary-text" />
            <span className="truncate font-semibold text-zinc-900">
              {lesson ? `${lessonIndex + 1}. ${lesson.emoji} ${lesson.title}` : "Mavzu topilmadi"}
            </span>
            <button
              type="button"
              onClick={() => setEditingTopic(true)}
              className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
              title="Mavzuni o'zgartirish"
            >
              <Pencil size={14} />
            </button>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            {counts.map((c) => (
              <span key={c.status} className="badge badge-gray px-2.5 py-1">
                {c.label}: <b className="ml-1 text-zinc-900">{c.n}</b>
              </span>
            ))}
            {unmarked > 0 && <span className="badge badge-amber px-2.5 py-1">Belgilanmagan: {unmarked}</span>}
          </div>
        </div>

        {errorLine}

        <ul className="divide-y divide-zinc-200">
          {students.map((s) => (
            <li key={s.id} className="flex flex-col gap-2 px-5 py-3 sm:flex-row sm:items-center">
              <span className="flex min-w-0 flex-1 items-center gap-2 text-[15px] text-zinc-900">
                <span>{s.avatar}</span>
                <span className="truncate">{s.full_name}</span>
              </span>
              <div className="flex gap-1.5">
                {OPTIONS.map((o) => (
                  <button
                    key={o.status}
                    type="button"
                    onClick={() => choose(s.id, o.status)}
                    className={`btn btn-sm border ${
                      statuses[s.id] === o.status ? o.active : "border-zinc-200 bg-surface text-zinc-600 hover:bg-zinc-50"
                    }`}
                  >
                    {o.label}
                  </button>
                ))}
              </div>
            </li>
          ))}
        </ul>

        <div className="flex flex-col gap-3 border-t border-zinc-200 px-5 py-4 sm:flex-row sm:items-center">
          <p className="flex-1 text-xs text-zinc-500">
            Keldi: +15 XP, kechikdi: +5 XP. Belgini qayta bossangiz, u olib tashlanadi.
            {!session.finished && " Yakunlaganda belgilanmaganlar «Kelmadi» bo'ladi va mavzu testi ochiladi."}
          </p>
          {session.finished ? (
            <span className="badge badge-green px-3 py-1.5">
              <CheckCircle2 size={15} className="mr-1" /> Dars yakunlangan · test ochiq
            </span>
          ) : (
            <button type="button" onClick={finish} disabled={pending} className="btn btn-primary">
              <Flag size={16} /> Darsni yakunlash
            </button>
          )}
        </div>
      </div>

      {session.finished && (
        <section className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4">
            <UserX size={18} className="text-rose-500" />
            <h2 className="text-lg font-semibold text-zinc-900">Kelmaganlar</h2>
            <span className="badge bg-rose-50 text-rose-600">{absent.length}</span>
          </div>
          {absent.length === 0 ? (
            <p className="px-5 py-5 text-[15px] text-zinc-600">Bugun hamma keldi 🎉</p>
          ) : (
            <ul className="divide-y divide-zinc-200">
              {absent.map((s) => (
                <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                  <span>{s.avatar}</span>
                  <span className="min-w-0 flex-1 truncate text-[15px] text-zinc-900">{s.full_name}</span>
                  {s.parent_phone ? (
                    <a
                      href={`tel:${s.parent_phone.replace(/\s/g, "")}`}
                      className="flex items-center gap-1.5 whitespace-nowrap text-sm text-zinc-600 hover:text-zinc-900"
                      title="Ota-onasiga qo'ng'iroq"
                    >
                      <Phone size={14} /> {s.parent_phone}
                    </a>
                  ) : (
                    <span className="text-sm text-zinc-400">telefon yo'q</span>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
