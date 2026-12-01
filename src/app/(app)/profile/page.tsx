import Link from "next/link";
import {
  Award,
  BookOpen,
  CalendarCheck,
  Flame,
  Gem,
  GraduationCap,
  Keyboard,
  KeyRound,
  Mountain,
  Palette,
  Star,
  TrendingUp,
  Zap,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { db, type GradeRow } from "@/lib/db";
import { allBadges, getLevel, liveStreak } from "@/lib/gamification";
import { KIND_LABEL, average } from "@/lib/grades";
import { getAttendance, getBadgeIds, getProgress, progressKey } from "@/lib/queries";
import { attendanceRate, formatShortDate } from "@/lib/schedule";
import { StatTile } from "@/components/AppShell";
import { AvatarPicker } from "@/components/AvatarPicker";
import { Mascot } from "@/components/Mascot";
import { PasswordForm } from "@/components/profile/PasswordForm";
import { XpExchange } from "@/components/XpExchange";
import { spendableXp } from "@/lib/xp-exchange";
import { getEconomy } from "@/lib/economy";
import { GradePill, ProgressBar, XpBar } from "@/components/Widgets";
import { Avatar } from "@/components/Avatar";
import { Portfolio } from "@/components/Portfolio";
import { shownPortfolio } from "@/lib/portfolio";

const MARK = {
  present: { cls: "bg-emerald-500", label: "Keldi" },
  late: { cls: "bg-amber-400", label: "Kechikdi" },
  absent: { cls: "bg-rose-500", label: "Kelmadi" },
} as const;

/** Columns added later (mice) or kept in other tables; a missing one just shows nothing. */
async function getExtras(userId: string, classId: string | null) {
  const [{ data: me }, { data: group }, { data: grades }, { data: typing }, { data: certs }] = await Promise.all([
    db().from("users").select("mice").eq("id", userId).maybeSingle(),
    classId
      ? db().from("classes").select("name, teacher_id").eq("id", classId).maybeSingle()
      : Promise.resolve({ data: null }),
    db().from("grades").select("*").eq("user_id", userId).order("date", { ascending: false }).limit(50),
    db().from("typing_results").select("wpm").eq("user_id", userId).in("lang", ["uz", "en"]).gte("accuracy", 85).order("wpm", { ascending: false }).limit(1),
    db().from("certificates").select("course_id").eq("user_id", userId),
  ]);
  const { data: teacher } = group?.teacher_id
    ? await db().from("users").select("full_name").eq("id", group.teacher_id as string).maybeSingle()
    : { data: null };
  return {
    mice: (me?.mice as number | undefined) ?? null,
    groupName: (group?.name as string | undefined) ?? null,
    teacherName: (teacher?.full_name as string | undefined) ?? null,
    grades: (grades ?? []) as GradeRow[],
    bestWpm: ((typing ?? [])[0]?.wpm as number | undefined) ?? null,
    certificates: new Set((certs ?? []).map((c) => c.course_id as string)),
  };
}

export default async function ProfilePage() {
  const econ = await getEconomy();
  const user = await requireUser();
  const [progress, badgeRows, attendance, courses, extra, portfolio] = await Promise.all([
    getProgress(user.id),
    getBadgeIds(user.id),
    getAttendance(user.id),
    getCourses(),
    getExtras(user.id, user.class_id),
    user.role === "student" ? shownPortfolio(user.id) : Promise.resolve([]),
  ]);
  const level = getLevel(user.xp);
  const rate = attendanceRate(attendance);
  const owned = new Set(badgeRows.map((b) => b.badge_id));
  const BADGES = allBadges(courses);
  const done = new Set(progress.map((p) => progressKey(p.course_id, p.lesson_id)));
  const perfect = progress.filter((p) => p.score === p.max_score).length;
  const totalLessons = courses.reduce((n, c) => n + c.lessons.length, 0);
  const avg = average(extra.grades);
  const streak = liveStreak(user);
  const isStudent = user.role === "student";

  const courseRows = courses
    .map((c) => {
      const finished = c.lessons.filter((l) => done.has(progressKey(c.id, l.id))).length;
      return { course: c, finished, total: c.lessons.length };
    })
    .sort((a, b) => b.finished / (b.total || 1) - a.finished / (a.total || 1));
  const recentMarks = attendance.slice(0, 16).reverse();

  return (
    <div className="mx-auto max-w-5xl">
      {/* ── Cover ── */}
      <section className="card overflow-hidden">
        <div className="hero relative h-32 rounded-none sm:h-40">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              backgroundImage:
                "radial-gradient(rgb(255 255 255 / .35) 1.5px, transparent 2px), radial-gradient(rgb(255 106 19 / .5) 1.5px, transparent 2px)",
              backgroundSize: "26px 26px",
              backgroundPosition: "0 0, 13px 13px",
            }}
          />
          {/* Positioned by a wrapper: the Mascot root is `relative`, which would beat `absolute` here. */}
          <div className="pointer-events-none absolute bottom-0 right-6 hidden w-28 sm:block lg:right-10 lg:w-32">
            <Mascot pose="sit" face={streak >= 3 ? "cool" : "happy"} className="pointer-events-auto w-full" />
          </div>
        </div>
        <div className="relative px-5 pb-5 sm:px-6">
          {/* Only the avatar overlaps the banner; name and the mice badge start below it. */}
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-start">
            <span className="flex h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-surface text-6xl shadow-card ring-4 ring-surface sm:h-28 sm:w-28">
              <Avatar value={user.avatar} />
            </span>
            <div className="min-w-0 flex-1 sm:pt-16">
              <h1 className="truncate font-display text-2xl font-bold text-zinc-900 sm:text-[28px]">{user.full_name}</h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm text-zinc-500">
                <span className="badge bg-primary text-white">
                  {level.level}-daraja · {level.name}
                </span>
                {extra.groupName && (
                  <span className="badge badge-blue">
                    <GraduationCap size={12} className="mr-1" /> {extra.groupName}
                  </span>
                )}
                {extra.teacherName && <span>Ustoz: {extra.teacherName}</span>}
                <span className="font-mono">Login: {user.username}</span>
              </div>
            </div>
            {isStudent && extra.mice !== null && (
              <Link
                href="/shop"
                className="flex items-center gap-2 self-start rounded-2xl bg-[#1d1b4b] px-4 py-2.5 text-white shadow-[0_3px_0_#ff6a13] transition hover:-translate-y-0.5 sm:mt-16"
              >
                <span className="text-2xl">🐭</span>
                <span>
                  <span className="block font-display text-xl font-bold leading-none">{extra.mice}</span>
                  <span className="text-xs text-white/70">sichqon · do'kon</span>
                </span>
              </Link>
            )}
          </div>
          <div className="mt-5">
            <XpBar xp={user.xp} />
          </div>
        </div>
      </section>

      {/* ── Numbers ── */}
      <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
        <StatTile icon={<Zap size={18} />} label="Tajriba" value={`${user.xp} XP`} />
        <StatTile icon={<TrendingUp size={18} />} label="Daraja" value={level.level} />
        <StatTile icon={<BookOpen size={18} />} label="Darslar" value={`${progress.length} / ${totalLessons}`} />
        <StatTile icon={<Gem size={18} />} label="Xatosiz darslar" value={perfect} />
        <StatTile icon={<Star size={18} />} label="O'rtacha baho" value={avg ?? "—"} />
        <StatTile icon={<Flame size={18} />} label="Seriya" value={`${streak} kun`} />
        <StatTile icon={<Mountain size={18} />} label="Eng uzun seriya" value={`${user.best_streak} kun`} />
        <StatTile icon={<CalendarCheck size={18} />} label="Davomat" value={rate ? `${rate.percent}%` : "—"} />
        <StatTile icon={<Keyboard size={18} />} label="Tez yozish" value={extra.bestWpm ? `${extra.bestWpm} WPM` : "—"} />
        <StatTile icon={<Award size={18} />} label="Nishonlar" value={`${owned.size} / ${BADGES.length}`} />
      </div>

      {isStudent && extra.mice !== null && (
        <div className="mt-4">
          <XpExchange spendable={spendableXp(user)} mice={extra.mice} xpPerPack={econ.xpPerPack} micePerPack={econ.micePerPack} />
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* ── Courses ── */}
        <section className="card overflow-hidden">
          <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">
            <BookOpen size={18} className="text-primary-text" /> Kurslarim
          </h2>
          {courseRows.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-500">Hali kurs yo'q.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {courseRows.map(({ course, finished, total }) => {
                const complete = total > 0 && finished === total;
                return (
                  <li key={course.id} className="flex items-center gap-4 px-5 py-3.5">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-2xl">
                      {course.emoji}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <Link href={`/courses/${course.id}`} className="tap-area truncate font-medium text-zinc-900 hover:text-primary-text">
                          {course.title}
                        </Link>
                        <span className="shrink-0 text-sm text-zinc-500">
                          {finished} / {total}
                        </span>
                      </div>
                      <ProgressBar value={total ? finished / total : 0} className="mt-2" />
                    </div>
                    {complete && (
                      <Link
                        href={`/certificate/${course.id}`}
                        className="btn btn-sm shrink-0 bg-amber-100 text-amber-700 hover:bg-amber-200"
                        title="Sertifikat"
                      >
                        🏆 {extra.certificates.has(course.id) ? "Sertifikat" : "Olish"}
                      </Link>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="space-y-4">
          {/* ── Attendance ── */}
          <section className="card p-5">
            <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-zinc-900">
              <CalendarCheck size={18} className="text-primary-text" /> Davomat
            </h2>
            {rate ? (
              <>
                <p className="text-sm text-zinc-500">
                  {rate.attended} / {rate.total} darsga kelgansan · {rate.percent}%
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {recentMarks.map((a) => (
                    <span
                      key={a.date}
                      title={`${formatShortDate(a.date)} — ${MARK[a.status].label}`}
                      className={`h-6 w-6 rounded-md ${MARK[a.status].cls}`}
                    />
                  ))}
                </div>
                <div className="mt-3 flex gap-3 text-xs text-zinc-500">
                  {Object.values(MARK).map((m) => (
                    <span key={m.label} className="flex items-center gap-1">
                      <span className={`h-2.5 w-2.5 rounded-sm ${m.cls}`} /> {m.label}
                    </span>
                  ))}
                </div>
              </>
            ) : (
              <p className="text-sm text-zinc-500">Hali davomat belgilanmagan.</p>
            )}
          </section>

          {/* ── Grades ── */}
          <section className="card overflow-hidden">
            <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
                <Star size={18} className="text-primary-text" /> Oxirgi baholar
              </h2>
              {avg !== null && <span className="badge badge-blue">O'rtacha: {avg}</span>}
            </div>
            {extra.grades.length === 0 ? (
              <p className="px-5 py-5 text-sm text-zinc-500">Hali baho yo'q.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {extra.grades.slice(0, 10).map((g) => (
                  <li key={g.id} className="flex items-center gap-3 px-5 py-2.5">
                    <GradePill grade={g.grade} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium text-zinc-900">{g.title || KIND_LABEL[g.kind]}</div>
                      <div className="text-xs text-zinc-500">
                        {KIND_LABEL[g.kind]} · {formatShortDate(g.date)}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {/* ── Portfolio ── */}
      {isStudent && (
        <section id="portfolio" className="mt-4 scroll-mt-20">
          <div className="mb-3 flex items-baseline gap-2">
            <h2 className="font-display text-xl font-bold text-zinc-900">🎨 Portfolio</h2>
            <span className="badge badge-gray">{portfolio.length}</span>
            <span className="ml-auto hidden text-xs text-zinc-500 sm:inline">Ota-onangiz Telegramda ko'radi</span>
          </div>
          <Portfolio items={portfolio} editable />
        </section>
      )}

      {/* ── Badges ── */}
      <section className="card mt-4 p-5">
        <div className="mb-4 flex items-center gap-2">
          <Award size={18} className="text-primary-text" />
          <h2 className="text-lg font-semibold text-zinc-900">Nishonlar</h2>
          <span className="badge badge-gray">
            {owned.size} / {BADGES.length}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {BADGES.map((b) => {
            const has = owned.has(b.id);
            return (
              <div
                key={b.id}
                className={`rounded-2xl border p-4 text-center transition ${
                  has
                    ? "border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50 hover:-translate-y-0.5"
                    : "border-dashed border-zinc-200 bg-zinc-50"
                }`}
              >
                <div className={`text-4xl ${has ? "drop-shadow-sm" : "opacity-30 grayscale"}`}>{has ? b.emoji : "🔒"}</div>
                <div className={`mt-1.5 text-sm font-semibold ${has ? "text-zinc-900" : "text-zinc-400"}`}>{b.name}</div>
                <div className="text-xs text-zinc-500">{b.description}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Settings ── */}
      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section className="card p-5">
          <h2 className="mb-1 text-lg font-semibold text-zinc-900">Avatar tanla</h2>
          <p className="mb-4 text-sm text-zinc-500">Bosing — darhol saqlanadi.</p>
          <AvatarPicker current={user.avatar} />
          <Link href="/settings" className="btn btn-outline mt-4 w-full">
            <Palette size={16} /> Rejim va fon (oboy) — Sozlamalar
          </Link>
        </section>
        <section className="card p-5">
          <h2 className="mb-1 flex items-center gap-2 text-lg font-semibold text-zinc-900">
            <KeyRound size={18} className="text-primary-text" /> Parolni o'zgartirish
          </h2>
          <p className="mb-4 text-sm text-zinc-500">
            {isStudent ? "Boshlang'ich parol 1234. O'zingga eslab qoladigan parol qo'y." : "Hisobingiz parolini yangilang."}
          </p>
          <PasswordForm />
        </section>
      </div>
    </div>
  );
}
