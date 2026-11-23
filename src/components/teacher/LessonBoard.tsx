"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { BookOpenCheck, CheckCircle2, Flag, Home, Minus, Pencil, Phone, Play, Plus, Save, UserX } from "lucide-react";
import {
  finishSession,
  giveMice,
  saveSessionHomework,
  setAttendance,
  setHomeworkMark,
  startSession,
  type HomeworkMark,
} from "@/app/teacher/actions";
import type { AttendanceStatus, StudentStatus } from "@/lib/db";
import { StudentCard, type StudentInfo } from "./StudentCard";
import { StudentMenu } from "./StudentMenu";

const ATTENDANCE: { status: AttendanceStatus; label: string; short: string; active: string }[] = [
  { status: "present", label: "Keldi", short: "✓", active: "border-emerald-500 bg-emerald-500 text-white" },
  { status: "late", label: "Kechikdi", short: "⏱", active: "border-amber-500 bg-amber-500 text-white" },
  { status: "absent", label: "Kelmadi", short: "✕", active: "border-rose-500 bg-rose-500 text-white" },
];

const HOMEWORK: { mark: HomeworkMark; label: string; emoji: string; active: string }[] = [
  { mark: "done", label: "Bajargan", emoji: "✅", active: "border-emerald-500 bg-emerald-50 text-emerald-700" },
  { mark: "partial", label: "Qisman", emoji: "🌓", active: "border-amber-500 bg-amber-50 text-amber-700" },
  { mark: "none", label: "Bajarmagan", emoji: "❌", active: "border-rose-500 bg-rose-50 text-rose-700" },
];

export type BoardStudent = {
  id: string;
  full_name: string;
  avatar: string;
  status: StudentStatus;
  parent_phone: string | null;
  mice: number;
  card: StudentInfo;
};
type Lesson = { id: string; title: string; emoji: string };
type Session = { lesson_id: string; finished: boolean; homework: string };

const SAVE_ERROR = "Saqlab bo'lmadi. Internetni tekshirib, qaytadan bosing.";

/**
 * The whole lesson on one screen: topic → roll call and homework check per student → today's
 * homework → finish. Every row also has the student's mice 🐭, their profile and the ⋮ menu.
 */
export function LessonBoard({
  classId,
  date,
  today,
  students,
  initial,
  initialHomework,
  lessons,
  session: initialSession,
  taught,
  previousHomework,
  groups,
}: {
  classId: string;
  date: string;
  today: string;
  students: BoardStudent[];
  initial: Record<string, AttendanceStatus>;
  initialHomework: Record<string, HomeworkMark>;
  /** Lessons of the group's course in order; null when the group has no course. */
  lessons: Lesson[] | null;
  session: Session | null;
  /** Lessons already taught on other dates. */
  taught: string[];
  /** Homework given at the previous lesson — what is being checked today. */
  previousHomework: string | null;
  groups: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [statuses, setStatuses] = useState(initial);
  const [homework, setHomework] = useState(initialHomework);
  const [mice, setMice] = useState<Record<string, number>>(() => Object.fromEntries(students.map((s) => [s.id, s.mice])));
  const [session, setSession] = useState(initialSession);
  const [editingTopic, setEditingTopic] = useState(false);
  const [task, setTask] = useState(initialSession?.homework ?? "");
  const [taskSaved, setTaskSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const taughtSet = new Set(taught);
  const suggested = lessons?.find((l) => !taughtSet.has(l.id)) ?? lessons?.[lessons.length - 1];
  const [topic, setTopic] = useState(initialSession?.lesson_id ?? suggested?.id ?? "");
  const active = students.filter((s) => s.status !== "frozen");
  const frozen = students.filter((s) => s.status === "frozen");
  const canMark = Boolean(session) && !editingTopic;

  function run(fn: () => Promise<{ error?: string } | void>, undo?: () => void) {
    setError(null);
    startTransition(async () => {
      try {
        const r = await fn();
        if (r && r.error) {
          undo?.();
          setError(r.error);
        }
      } catch {
        undo?.();
        setError(SAVE_ERROR);
      }
    });
  }

  function mark(studentId: string, status: AttendanceStatus) {
    const next = statuses[studentId] === status ? null : status;
    const previous = statuses;
    setStatuses((s) => {
      const copy = { ...s };
      if (next) copy[studentId] = next;
      else delete copy[studentId];
      return copy;
    });
    run(() => setAttendance(classId, studentId, date, next), () => setStatuses(previous));
  }

  function markHomework(studentId: string, value: HomeworkMark) {
    const next = homework[studentId] === value ? null : value;
    const previous = homework;
    setHomework((h) => {
      const copy = { ...h };
      if (next) copy[studentId] = next;
      else delete copy[studentId];
      return copy;
    });
    run(() => setHomeworkMark(classId, studentId, date, next), () => setHomework(previous));
  }

  function addMice(studentId: string, delta: number) {
    const before = mice[studentId] ?? 0;
    setMice((m) => ({ ...m, [studentId]: Math.max(0, before + delta) }));
    run(
      async () => {
        const r = await giveMice(studentId, delta);
        if (typeof r.mice === "number") setMice((m) => ({ ...m, [studentId]: r.mice! }));
        return r;
      },
      () => setMice((m) => ({ ...m, [studentId]: before })),
    );
  }

  function start() {
    if (!topic) return;
    run(async () => {
      const r = await startSession(classId, date, topic);
      if (!r.error) {
        setSession((s) => ({ lesson_id: topic, finished: s?.finished ?? false, homework: s?.homework ?? "" }));
        setEditingTopic(false);
        router.refresh();
      }
      return r;
    });
  }

  function saveTask() {
    run(async () => {
      const r = await saveSessionHomework(classId, date, task);
      if (!r.error) setTaskSaved(true);
      return r;
    });
  }

  function finish() {
    run(async () => {
      const r = await finishSession(classId, date);
      if (!r.error) {
        setStatuses((s) => ({ ...s, ...Object.fromEntries((r.absent ?? []).map((id) => [id, "absent" as const])) }));
        setSession((s) => (s ? { ...s, finished: true } : s));
        router.refresh();
      }
      return r;
    });
  }

  const datePicker = (
    <label className="flex items-center gap-2 text-sm text-zinc-500" htmlFor="lesson-date">
      Sana
      <input
        id="lesson-date"
        type="date"
        className="input h-9 w-auto"
        value={date}
        max={today}
        onChange={(e) => e.target.value && router.push(`?date=${e.target.value}`)}
      />
    </label>
  );

  const lessonIndex = session ? (lessons?.findIndex((l) => l.id === session.lesson_id) ?? -1) : -1;
  const lesson = lessonIndex >= 0 ? lessons![lessonIndex] : null;
  const counts = ATTENDANCE.map((o) => ({ ...o, n: active.filter((s) => statuses[s.id] === o.status).length }));
  const unmarked = active.filter((s) => !statuses[s.id]).length;
  const absent = active.filter((s) => statuses[s.id] === "absent");

  const row = (s: BoardStudent) => {
    const isFrozen = s.status === "frozen";
    const came = statuses[s.id] === "present" || statuses[s.id] === "late";
    return (
      <li key={s.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3 sm:px-5 ${isFrozen ? "bg-sky-50/50" : ""}`}>
        <div className="flex min-w-[180px] flex-1 items-center gap-1 text-[15px]">
          {isFrozen && <span title="Muzlatilgan">❄️</span>}
          <StudentCard student={s.card} />
        </div>

        {!isFrozen && (
          <div className="flex gap-1" title="Davomat">
            {ATTENDANCE.map((o) => (
              <button
                key={o.status}
                type="button"
                disabled={!canMark}
                onClick={() => mark(s.id, o.status)}
                title={o.label}
                className={`btn btn-sm border px-2.5 disabled:opacity-40 ${
                  statuses[s.id] === o.status ? o.active : "border-zinc-200 bg-surface text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                <span className="sm:hidden">{o.short}</span>
                <span className="hidden sm:inline">{o.label}</span>
              </button>
            ))}
          </div>
        )}

        {!isFrozen && (
          <div className="flex gap-1" title="Uyga vazifa">
            {HOMEWORK.map((h) => (
              <button
                key={h.mark}
                type="button"
                disabled={!canMark || !came}
                onClick={() => markHomework(s.id, h.mark)}
                title={`Uyga vazifa: ${h.label}`}
                className={`btn btn-sm border px-2 text-base disabled:opacity-30 ${
                  homework[s.id] === h.mark ? h.active : "border-zinc-200 bg-surface hover:bg-zinc-50"
                }`}
              >
                {h.emoji}
              </button>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1" title="Sichqonlar — o'quvchining valyutasi">
          <button
            type="button"
            onClick={() => addMice(s.id, -1)}
            disabled={pending || (mice[s.id] ?? 0) === 0}
            className="rounded-md p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30"
            aria-label="Bitta sichqon olish"
          >
            <Minus size={15} />
          </button>
          <span className="min-w-[52px] text-center font-mono text-[15px] font-bold text-zinc-900">🐭 {mice[s.id] ?? 0}</span>
          <button
            type="button"
            onClick={() => addMice(s.id, 1)}
            disabled={pending}
            className="rounded-md p-1 text-zinc-400 hover:bg-emerald-50 hover:text-emerald-600"
            aria-label="Bitta sichqon berish"
          >
            <Plus size={15} />
          </button>
        </div>

        <StudentMenu
          student={{ id: s.id, full_name: s.full_name, status: s.status }}
          classId={classId}
          groups={groups}
          onMice={(total) => typeof total === "number" && setMice((m) => ({ ...m, [s.id]: total }))}
        />
      </li>
    );
  };

  return (
    <div className="space-y-4">
      {/* 1. Topic */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-3 border-b border-zinc-200 px-5 py-4">
          {datePicker}
          {session && !editingTopic && (
            <div className="flex min-w-0 flex-1 items-center gap-2 text-[15px]">
              <BookOpenCheck size={18} className="shrink-0 text-primary-text" />
              <span className="truncate font-semibold text-zinc-900">
                {lesson ? `${lessonIndex + 1}. ${lesson.emoji} ${lesson.title}` : "Mavzu"}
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
          )}
          {session && !editingTopic && (
            <div className="flex flex-wrap gap-2 text-sm">
              {counts.map((c) => (
                <span key={c.status} className="badge badge-gray px-2.5 py-1">
                  {c.label}: <b className="ml-1 text-zinc-900">{c.n}</b>
                </span>
              ))}
              {unmarked > 0 && <span className="badge badge-amber px-2.5 py-1">Belgilanmagan: {unmarked}</span>}
            </div>
          )}
        </div>

        {!lessons || lessons.length === 0 ? (
          <div className="px-5 py-5 text-[15px] text-zinc-600">
            Yo'qlamadan oldin dars mavzusi tanlanadi, mavzular esa guruh kursidan olinadi. Avval guruhga kursni (metodikani)
            biriktiring.
            <div className="mt-3">
              <Link href="?view=settings" className="btn btn-primary btn-sm">
                Sozlamalarga o'tish
              </Link>
            </div>
          </div>
        ) : (!session || editingTopic) ? (
          <div className="space-y-3 px-5 py-5">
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
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={start} disabled={pending || !topic} className="btn btn-primary">
                <Play size={16} /> {session ? "Mavzuni saqlash" : "Darsni boshlash"}
              </button>
              {session && (
                <button type="button" onClick={() => setEditingTopic(false)} className="btn btn-outline">
                  Bekor qilish
                </button>
              )}
            </div>
          </div>
        ) : null}

        {error && <p className="bg-rose-50 px-5 py-2 text-sm font-medium text-rose-600">{error}</p>}
        {previousHomework && (
          <p className="border-t border-zinc-100 bg-zinc-50/60 px-5 py-2.5 text-sm text-zinc-600">
            <b className="text-zinc-800">O'tgan darsdagi uyga vazifa:</b> {previousHomework}
          </p>
        )}
      </section>

      {/* 2. Students: roll call, homework check, mice, profile, ⋮ */}
      <section className="card overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-zinc-200 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-zinc-400">
          <span className="flex-1">O'quvchi</span>
          <span>Davomat</span>
          <span className="flex items-center gap-1">
            <Home size={12} /> Uyga vazifa
          </span>
          <span>🐭 Sichqon</span>
          <span className="w-8" />
        </div>
        {!canMark && lessons && lessons.length > 0 && (
          <p className="border-b border-zinc-100 bg-amber-50 px-5 py-2 text-sm text-amber-800">
            Davomat uchun avval yuqorida mavzuni tanlab, «Darsni boshlash» ni bosing.
          </p>
        )}
        <ul className="divide-y divide-zinc-200">
          {active.map(row)}
          {frozen.map(row)}
        </ul>
      </section>

      {/* 3. Today's homework and finishing the lesson */}
      {session && !editingTopic && (
        <section className="card p-5">
          <label htmlFor="homework-text" className="mb-1.5 flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <Home size={16} className="text-primary-text" /> Bugungi uyga vazifa
          </label>
          <textarea
            id="homework-text"
            rows={2}
            className="input"
            maxLength={1000}
            value={task}
            placeholder="Masalan: Word'da 1 sahifalik konspekt yozib, PDF qilib yuboring"
            onChange={(e) => {
              setTask(e.target.value);
              setTaskSaved(false);
            }}
          />
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <button type="button" onClick={saveTask} disabled={pending} className="btn btn-outline btn-sm">
              <Save size={14} /> Saqlash
            </button>
            {taskSaved && <span className="text-sm text-emerald-600">Saqlandi — o'quvchilar bosh sahifasida ko'radi.</span>}
          </div>

          <div className="mt-5 flex flex-col gap-3 border-t border-zinc-100 pt-4 sm:flex-row sm:items-center">
            <p className="flex-1 text-xs text-zinc-500">
              Keldi: +15 XP, kechikdi: +5 XP. 🐭 — o'quvchi do'konda sovg'aga almashtiradi.
              {!session.finished && " Yakunlaganda belgilanmaganlar «Kelmadi» bo'ladi, mavzu testi ochiladi va ota-onalarga xabar ketadi."}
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
        </section>
      )}

      {session?.finished && absent.length > 0 && (
        <section className="card overflow-hidden">
          <div className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4">
            <UserX size={18} className="text-rose-500" />
            <h2 className="text-lg font-semibold text-zinc-900">Kelmaganlar</h2>
            <span className="badge bg-rose-50 text-rose-600">{absent.length}</span>
          </div>
          <ul className="divide-y divide-zinc-200">
            {absent.map((s) => (
              <li key={s.id} className="flex items-center gap-3 px-5 py-3">
                <span>{s.avatar}</span>
                <span className="min-w-0 flex-1 truncate text-[15px] text-zinc-900">{s.full_name}</span>
                {s.parent_phone ? (
                  <a
                    href={`tel:${s.parent_phone.replace(/\s/g, "")}`}
                    className="flex items-center gap-1.5 whitespace-nowrap text-sm text-zinc-600 hover:text-zinc-900"
                  >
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
