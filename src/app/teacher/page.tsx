import Link from "next/link";
import { BookOpen, CalendarDays, ChevronRight, Clock, GraduationCap, MapPin, Plus, Users, Zap } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { countLessons, getCourses } from "@/lib/courses";
import { db, type ClassRow } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { formatDays, formatLongDate, meetsOn, timeRange, todayState } from "@/lib/schedule";
import { EmptyState, Hero, StatTile } from "@/components/AppShell";
import { Mascot } from "@/components/Mascot";
import { getEconomy } from "@/lib/economy";
import { miceEarnedThisMonth } from "@/lib/mice-watch";
import { getTestStudentIds } from "@/lib/test-students";
import { monthStar, prevMonth } from "@/lib/month-star";
import { formatMonth } from "@/lib/payments";
import { prepTargets } from "@/lib/lesson-prep";
import { LessonPrepPanel } from "@/components/teacher/LessonPrep";

export default async function TeacherHome() {
  const teacher = await requireTeacher();
  const { data } = await db().from("classes").select("*").eq("teacher_id", teacher.id).order("created_at");
  const classes = (data ?? []) as ClassRow[];

  const { data: studentData } = classes.length
    ? await db()
        .from("users")
        .select("id, class_id, xp, full_name")
        .eq("role", "student")
        .neq("status", "left")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
    : { data: [] };
  const students = (studentData ?? []) as { id: string; class_id: string; xp: number; full_name: string }[];

  // Students past the monthly mice limit (trial accounts left out).
  const [econ, earned, testIds] = await Promise.all([
    getEconomy(),
    miceEarnedThisMonth(students.map((s) => s.id)),
    getTestStudentIds(students.map((s) => s.id)),
  ]);
  const overLimit = students
    .filter((s) => !testIds.has(s.id) && (earned.get(s.id) ?? 0) > econ.monthlyWarn)
    .map((s) => ({ ...s, earned: earned.get(s.id) ?? 0 }))
    .sort((a, b) => b.earned - a.earned);

  // Last month's «Oy o'quvchisi» of every group.
  const lastMonth = prevMonth(todayString().slice(0, 7));
  const stars = (await Promise.all(classes.map(async (c) => ({ group: c.name, star: await monthStar(c.id, lastMonth) })))).filter((x) => x.star);

  const { data: progressData } = students.length
    ? await db()
        .from("lesson_progress")
        .select("user_id")
        .in(
          "user_id",
          students.map((s) => s.id),
        )
    : { data: [] };
  const lessonsByUser = new Map<string, number>();
  for (const row of (progressData ?? []) as { user_id: string }[]) {
    lessonsByUser.set(row.user_id, (lessonsByUser.get(row.user_id) ?? 0) + 1);
  }

  const courses = await getCourses();
  const totalLessons = countLessons(courses);
  const courseTitle = new Map(courses.map((c) => [c.id, `${c.emoji} ${c.title}`]));
  const statsFor = (classId: string) => {
    const list = students.filter((s) => s.class_id === classId);
    const avg = (f: (s: (typeof list)[number]) => number) =>
      list.length ? Math.round(list.reduce((n, s) => n + f(s), 0) / list.length) : 0;
    return { count: list.length, avgXp: avg((s) => s.xp), avgLessons: avg((s) => lessonsByUser.get(s.id) ?? 0) };
  };
  const avgXpAll = students.length ? Math.round(students.reduce((n, s) => n + s.xp, 0) / students.length) : 0;

  const today = todayString();
  // AI lesson briefs for each group's next lesson (today or later this week).
  const prep = await prepTargets(teacher.id).catch(() => []);
  const todays = classes
    .filter((c) => meetsOn(c, today))
    .sort((a, b) => (a.start_time ?? "99").localeCompare(b.start_time ?? "99"));

  return (
    <>
      <Hero
        eyebrow={<>🎓 Ustoz paneli · {formatLongDate(today)}</>}
        title={`Salom, ${teacher.full_name}!`}
        subtitle=""
        pose="lie"
        face="proud"
        actions={
          <Link href="/teacher/groups/new" className="btn btn-primary btn-lg">
            <Plus size={16} /> Yangi guruh ochish
          </Link>
        }
      />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<GraduationCap size={18} />} label="Guruhlar" value={classes.length} />
        <StatTile icon={<Users size={18} />} label="O'quvchilar" value={students.length} />
        <StatTile icon={<Zap size={18} />} label="O'rtacha XP" value={avgXpAll} />
        <StatTile icon={<BookOpen size={18} />} label="Kurslar" value={courses.length} />
      </div>

      {stars.length > 0 && (
        <section className="card mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 bg-gradient-to-r from-amber-100 to-orange-50 p-4 dark:from-amber-500/15 dark:to-orange-500/5">
          <span className="font-semibold text-amber-900 dark:text-amber-200">🏆 {formatMonth(lastMonth)} oyining o'quvchilari:</span>
          {stars.map((s) => (
            <span key={s.group} className="text-sm text-zinc-800">
              <b>{s.star!.full_name}</b> <span className="text-zinc-500">({s.group})</span>
            </span>
          ))}
        </section>
      )}

      {overLimit.length > 0 && (
        <Link href="/teacher/shop/report" className="card mt-4 flex items-start gap-3 border-amber-300 bg-amber-50 p-4 transition hover:bg-amber-100 dark:bg-amber-500/10">
          <span className="text-2xl">⚠️</span>
          <div className="min-w-0 flex-1 text-sm">
            <div className="font-semibold text-amber-900 dark:text-amber-200">
              {overLimit.length} ta o'quvchi bu oy {econ.monthlyWarn} 🐭 chegarasidan oshdi
            </div>
            <div className="mt-0.5 text-amber-800/80 dark:text-amber-200/70">
              {overLimit
                .slice(0, 5)
                .map((s) => `${s.full_name} (${s.earned} 🐭)`)
                .join(", ")}
              {overLimit.length > 5 ? " …" : ""}
            </div>
          </div>
          <ChevronRight size={18} className="mt-1 shrink-0 text-amber-700" />
        </Link>
      )}

      <LessonPrepPanel targets={prep} />

      <section className="card mt-4 overflow-hidden">
        <div className="border-b border-zinc-200 px-5 py-4">
          <h2 className="text-lg font-semibold text-zinc-900">Bugungi darslar</h2>
          <p className="text-sm text-zinc-500">{formatLongDate(today)}</p>
        </div>
        {todays.length === 0 ? (
          <div className="flex items-center gap-3 px-5 py-5">
            <Mascot pose="head" face="kind" className="w-12" />
            <p className="text-sm text-zinc-500">
              Bugun dars yo'q — dam oling 😌
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200">
            {todays.map((c) => {
              const state = todayState(c);
              return (
                <li key={c.id}>
                  <Link
                    href={`/teacher/groups/${c.id}?tab=attendance`}
                    className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-zinc-50"
                  >
                    <div className="w-20 shrink-0">
                      <div className="font-mono text-[15px] font-bold text-zinc-900">{c.start_time ?? "—"}</div>
                      <div className="text-xs text-zinc-500">{c.duration_min ?? 90} daqiqa</div>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-medium text-zinc-900">{c.name}</div>
                      <div className="truncate text-sm text-zinc-500">
                        {statsFor(c.id).count} ta o'quvchi{c.room ? ` · ${c.room}` : ""}
                      </div>
                    </div>
                    {state === "live" && <span className="badge badge-green">Hozir</span>}
                    {state === "finished" && <span className="badge badge-gray">Tugadi</span>}
                    <span className="hidden text-sm font-medium text-primary-text sm:inline">Davomat</span>
                    <ChevronRight size={18} className="text-zinc-400" />
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <div className="mb-3 mt-8 flex items-center justify-between gap-3">
        <h2 className="text-lg font-semibold text-zinc-900">Mening guruhlarim</h2>
        <Link href="/teacher/groups/new" className="btn btn-primary btn-sm">
          <Plus size={14} /> Yangi guruh
        </Link>
      </div>
      {classes.length === 0 ? (
        <EmptyState
          pose="sit"
          face="happy"
          action={
            <Link href="/teacher/groups/new" className="btn btn-primary btn-sm">
              <Plus size={14} /> Birinchi guruhni ochish
            </Link>
          }
        >
          Hali guruh yo'q — birinchisini oching!
        </EmptyState>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {classes.map((c) => {
            const s = statsFor(c.id);
            return (
              <div key={c.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="text-lg font-semibold text-zinc-900">{c.name}</h3>
                  <span className={`badge ${s.count > 0 ? "badge-green" : "badge-gray"}`}>
                    {s.count > 0 ? "Faol" : "Bo'sh"}
                  </span>
                </div>
                <div className="my-4 border-t border-zinc-200" />
                <ul className="space-y-2 text-[15px] text-zinc-700">
                  <li className="flex items-center gap-2.5">
                    <Users size={16} className="text-zinc-400" /> {s.count} ta o'quvchi
                  </li>
                  <li className="flex items-center gap-2.5">
                    <CalendarDays size={16} className="text-zinc-400" /> {formatDays(c.days) ?? "Jadval kiritilmagan"}
                  </li>
                  {timeRange(c) && (
                    <li className="flex items-center gap-2.5">
                      <Clock size={16} className="text-zinc-400" /> {timeRange(c)}
                    </li>
                  )}
                  {c.room && (
                    <li className="flex items-center gap-2.5">
                      <MapPin size={16} className="text-zinc-400" /> {c.room}
                    </li>
                  )}
                  {c.course_id && courseTitle.get(c.course_id) && (
                    <li className="flex items-center gap-2.5">
                      <GraduationCap size={16} className="text-zinc-400" /> {courseTitle.get(c.course_id)}
                    </li>
                  )}
                  <li className="flex items-center gap-2.5">
                    <Zap size={16} className="text-zinc-400" /> O'rtacha: {s.avgXp} XP
                  </li>
                  <li className="flex items-center gap-2.5">
                    <BookOpen size={16} className="text-zinc-400" /> O'rtacha: {s.avgLessons} / {totalLessons} dars
                  </li>
                </ul>
                <Link href={`/teacher/groups/${c.id}`} className="btn btn-primary mt-5 w-full">
                  Batafsil
                </Link>
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}
