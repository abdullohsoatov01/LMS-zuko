import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowRight,
  Award,
  CalendarCheck,
  ChevronRight,
  Flame,
  Keyboard,
  MapPin,
  Megaphone,
  Pin,
  Play,
  Zap,
} from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { db, type AnnouncementRow } from "@/lib/db";
import { allBadges, getBadge, getLevel, liveStreak } from "@/lib/gamification";
import {
  getAttendance,
  getBadgeIds,
  getClassmates,
  getGroup,
  getLessonGate,
  getProgress,
  lessonStates,
  progressKey,
  progressMap,
  taughtFor,
} from "@/lib/queries";
import { attendanceRate, formatDateTime, formatShortDate, localDate, meetsOn, nextSession, timeRange } from "@/lib/schedule";
import { todayString } from "@/lib/gamification";
import { DailyGoals, type Goal } from "@/components/DailyGoals";
import { Hero, StatTile } from "@/components/AppShell";
import { LeaderboardList, XpBar } from "@/components/Widgets";
import { MonthStarCard } from "@/components/MonthStarCard";
import { Markdown } from "@/components/Markdown";
import { MediaView } from "@/components/MediaView";
import { showBody, signMedia } from "@/lib/attachments";
import { Mascot } from "@/components/Mascot";

async function getAnnouncements(classId: string | null) {
  if (!classId) return [];
  const { data } = await db()
    .from("announcements")
    .select("*")
    .eq("class_id", classId)
    .order("pinned", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(3);
  return (data ?? []) as AnnouncementRow[];
}

/** The student's mice 🐭 and the homework given at the group's latest lesson. Both may be missing before the SQL update. */
async function getMiceAndHomework(userId: string, classId: string | null) {
  const [{ data: me }, { data: last }] = await Promise.all([
    db().from("users").select("mice").eq("id", userId).maybeSingle(),
    classId
      ? db()
          .from("class_sessions")
          .select("date, homework")
          .eq("class_id", classId)
          .not("homework", "is", null)
          .order("date", { ascending: false })
          .limit(1)
          .maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  return {
    mice: (me?.mice as number | undefined) ?? 0,
    homework: last ? { date: last.date as string, text: last.homework as string } : null,
  };
}

/** Whether the student already typed today (typing_results may be missing before its SQL). */
async function typedToday(userId: string, today: string) {
  const { data } = await db()
    .from("typing_results")
    .select("created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(1);
  const last = (data ?? [])[0]?.created_at as string | undefined;
  return last ? localDate(last) === today : false;
}

/** Entry to the daily spin wheel; says whether today's free spin is still waiting. */
async function WheelCard({ userId, today }: { userId: string; today: string }) {
  const { data } = await db().from("achievements").select("badge_id").eq("user_id", userId).eq("badge_id", `sys:spin:${today}`).maybeSingle();
  const free = !data;
  return (
    <Link
      href="/wheel"
      className="card mb-4 flex items-center gap-3 border-2 border-amber-300 bg-gradient-to-r from-amber-50 to-pink-50 p-3.5 dark:from-amber-500/10 dark:to-pink-500/10"
    >
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-hero text-2xl ${free ? "motion-safe:animate-spin [animation-duration:6s]" : ""}`}>
        🎡
      </span>
      <div className="min-w-0 flex-1">
        <div className="font-semibold text-zinc-900">{free ? "Kunlik baraban — bepul aylantirish!" : "Kunlik baraban"}</div>
        <div className="truncate text-sm text-zinc-500">{free ? "Sichqon, XP yoki noyob buyum yut 🎁" : "Bugungisi aylantirildi · ertaga yana bepul"}</div>
      </div>
      <ChevronRight size={18} className="shrink-0 text-zinc-400" />
    </Link>
  );
}

export default async function DashboardPage() {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher");

  const today = todayString();
  const [progress, badgeRows, classmates, group, attendance, courses, announcements, gate, extra, typed] = await Promise.all([
    getProgress(user.id),
    getBadgeIds(user.id),
    user.class_id ? getClassmates(user.class_id) : Promise.resolve([]),
    user.class_id ? getGroup(user.class_id) : Promise.resolve(null),
    getAttendance(user.id),
    getCourses(),
    getAnnouncements(user.class_id),
    getLessonGate(user),
    getMiceAndHomework(user.id, user.class_id),
    typedToday(user.id, today),
  ]);
  const annUrls = await signMedia(announcements.map((a) => a.body ?? ""));
  const next = group ? nextSession(group) : null;
  const rate = attendanceRate(attendance);
  const map = progressMap(progress);
  const streak = liveStreak(user);
  const level = getLevel(user.xp);

  // The group's course first, then courses already started, then the rest (order of the catalogue).
  const rank = (c: (typeof courses)[number]) =>
    c.id === gate?.courseId ? 0 : c.lessons.some((l) => map.has(progressKey(c.id, l.id))) ? 1 : 2;
  const upNext = courses
    .flatMap((course) => {
      const current = lessonStates(course, map, false, taughtFor(course, gate)).find((s) => s.state === "current");
      return current ? [{ course, lesson: current.lesson, index: course.lessons.indexOf(current.lesson) }] : [];
    })
    .sort((a, b) => rank(a.course) - rank(b.course));
  // The home page shows a short list; the full catalogue is one tap away.
  const UP_NEXT_SHOWN = 4;

  const badges = badgeRows
    .sort((a, b) => b.earned_at.localeCompare(a.earned_at))
    .map((r) => getBadge(r.badge_id, courses))
    .filter((b) => b !== undefined);

  // Today's goals. "Come to class" only on the group's lesson days.
  const learnedToday = progress.some((p) => localDate(p.completed_at) === today);
  const markToday = attendance.find((a) => a.date === today);
  const lessonDay = group ? meetsOn(group, today) : false;
  const goals: Goal[] = [
    {
      id: "learn",
      emoji: "📚",
      title: "Bitta test yech",
      hint: learnedToday ? "Bajarildi — +XP olding" : upNext[0] ? `${upNext[0].lesson.title}` : "Eski darsni takrorla",
      done: learnedToday,
      href: upNext[0] ? `/learn/${upNext[0].course.id}/${upNext[0].lesson.id}` : "/courses",
    },
    {
      id: "typing",
      emoji: "⌨️",
      title: "Tez yozish testi",
      hint: typed ? "Bajarildi" : "Kunning birinchi testi +10 XP",
      done: typed,
      href: "/typing",
    },
    lessonDay
      ? {
          id: "class",
          emoji: "🎒",
          title: "Darsga kel",
          hint: markToday
            ? markToday.status === "absent"
              ? "Bugun kelmading 😿"
              : "Keldin — barakalla!"
            : group && timeRange(group)
              ? `Bugun ${timeRange(group)}`
              : "Bugun dars bor",
          done: markToday ? markToday.status !== "absent" : false,
        }
      : {
          id: "streak",
          emoji: "🔥",
          title: "Seriyani saqla",
          hint: streak > 0 ? `${streak} kun — uzma!` : "Bugun boshlasang, ertaga 2 kun bo'ladi",
          done: learnedToday || typed,
        },
  ];

  return (
    <>
      <Hero
        eyebrow={
          <>
            <Flame size={13} /> {level.level}-daraja · {level.name}
          </>
        }
        title={`Salom, ${user.full_name.split(" ")[0]}! 👋`}
        face={streak > 0 ? "happy" : "kind"}
        subtitle={streak > 0 ? `${streak} kunlik seriya — uzma! 🔥` : "Bugun bitta dars — seriyani boshla."}
        actions={
          <>
            {upNext[0] ? (
              <Link href={`/learn/${upNext[0].course.id}/${upNext[0].lesson.id}`} className="btn btn-primary btn-lg">
                <Play size={16} /> Davom etish
              </Link>
            ) : (
              <Link href="/typing" className="btn btn-primary btn-lg">
                <Keyboard size={16} /> Tez yozish
              </Link>
            )}
            <Link href="/shop" className="btn btn-lg border border-white/20 bg-white/10 text-white hover:bg-white/20">
              🐭 {extra.mice} · Do'kon
            </Link>
          </>
        }
      />

      <WheelCard userId={user.id} today={today} />

      <DailyGoals goals={goals} />

      {(next || rate) && (
        <div className="card mb-4 flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
            <CalendarCheck size={18} />
          </span>
          {next && group ? (
            <div className="min-w-0 flex-1">
              <div className="eyebrow">Keyingi jonli dars · {group.name}</div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[15px] font-semibold text-zinc-900">
                <span>
                  {next.label}
                  {timeRange(group) ? `, ${timeRange(group)}` : ""}
                </span>
                {group.room && (
                  <span className="flex items-center gap-1 font-normal text-zinc-500">
                    <MapPin size={14} /> {group.room}
                  </span>
                )}
                {next.live && <span className="badge badge-green">Hozir ketmoqda</span>}
              </div>
            </div>
          ) : (
            <div className="flex-1 text-[15px] text-zinc-500">Guruh jadvali hali kiritilmagan.</div>
          )}
          {rate && (
            <div className="text-sm text-zinc-500 sm:text-right">
              Davomat: <b className="text-zinc-900">{rate.percent}%</b>
              <div className="text-xs">
                {rate.attended} / {rate.total} dars
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<Zap size={18} />} label="Tajriba" value={`${user.xp} XP`} />
        <StatTile icon={<span className="text-lg">🐭</span>} label="Sichqonlar" value={extra.mice} />
        <StatTile icon={<Flame size={18} />} label="Seriya" value={`${streak} kun`} />
        <StatTile icon={<Award size={18} />} label="Nishonlar" value={`${badges.length} / ${allBadges(courses).length}`} />
      </div>

      {extra.homework && (
        <section className="card mt-4 flex items-start gap-3 border-primary/30 p-5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xl">🏠</span>
          <div className="min-w-0">
            <div className="eyebrow">Uyga vazifa · {formatShortDate(extra.homework.date)} darsidan</div>
            <p className="mt-1 whitespace-pre-wrap text-[15px] text-zinc-800">{extra.homework.text}</p>
          </div>
        </section>
      )}

      {announcements.length > 0 && (
        <section className="card mt-4 overflow-hidden">
          <div className="flex items-center gap-2 border-b border-zinc-200 px-5 py-4">
            <Megaphone size={18} className="text-primary-text" />
            <h2 className="text-lg font-semibold text-zinc-900">E'lonlar</h2>
          </div>
          <ul className="divide-y divide-zinc-200">
            {announcements.map((a) => (
              <li key={a.id} className="px-5 py-4">
                <div className="flex flex-wrap items-center gap-2">
                  {a.pinned && <Pin size={14} className="text-primary-text" />}
                  <span className="font-semibold text-zinc-900">{a.title}</span>
                  <span className="text-xs text-zinc-400">{formatDateTime(a.created_at)}</span>
                </div>
                {(() => {
                  const shown = showBody(a.body ?? "", annUrls);
                  return (
                    <>
                      {shown.text && <Markdown className="mt-1 !text-[15px]">{shown.text}</Markdown>}
                      <MediaView items={shown.attachments} />
                    </>
                  );
                })()}
              </li>
            ))}
          </ul>
        </section>
      )}

      <div className="card mt-4 flex flex-col items-center gap-4 p-5 sm:flex-row">
        <Mascot pose="lie" face={streak >= 3 ? "cool" : streak > 0 ? "proud" : "sleep"} className="w-44" />
        <div className="w-full min-w-0 flex-1">
          <p className="mb-4 rounded-2xl rounded-tl-sm bg-primary-soft px-4 py-2.5 text-[15px] text-zinc-800">
            {streak >= 3
              ? `${streak} kun ketma-ket! Men aytgandim, sen zukosan. 😎`
              : streak > 0
                ? "Zo'r boshlading — ertaga ham kel!"
                : "Men shu yerda dam olyapman. Bitta dars o'tamizmi?"}
          </p>
          <XpBar xp={user.xp} />
          <Link href="/wardrobe" className="btn btn-primary btn-sm mt-4 w-full sm:w-auto">
            🐱 Zukoni boqish va kiyintirish <ArrowRight size={14} />
          </Link>
        </div>
      </div>

      {user.class_id && <MonthStarCard classId={user.class_id} userId={user.id} />}

      <section className="card mt-4 overflow-hidden">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">Keyingi darslar</h2>
          </div>
          <Link href="/courses" className="btn btn-outline btn-sm">
            Barcha kurslar <ArrowRight size={14} />
          </Link>
        </div>
        {upNext.length === 0 ? (
          <div className="px-5 py-8 text-center">
            <div className="text-4xl">🏆</div>
            <div className="mt-2 font-semibold">Ochiq testlarning hammasi yechildi!</div>
            <p className="text-sm text-zinc-500">
              Keyingisi darsda yangi mavzu o'tilgach ochiladi.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-200">
            {upNext.slice(0, UP_NEXT_SHOWN).map(({ course, lesson, index }) => (
              <li key={course.id}>
                <Link
                  href={`/learn/${course.id}/${lesson.id}`}
                  className="flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-50"
                >
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-2xl">
                    {lesson.emoji}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-zinc-900">
                      {index + 1}. {lesson.title}
                    </div>
                    <div className="truncate text-sm text-zinc-500">{course.title}</div>
                  </div>
                  <ChevronRight size={18} className="text-zinc-400" />
                </Link>
              </li>
            ))}
            {upNext.length > UP_NEXT_SHOWN && (
              <li>
                <Link href="/courses" className="flex items-center justify-center gap-1.5 px-5 py-3.5 text-sm font-semibold text-primary-text transition hover:bg-zinc-50">
                  Yana {upNext.length - UP_NEXT_SHOWN} ta kurs <ArrowRight size={14} />
                </Link>
              </li>
            )}
          </ul>
        )}
      </section>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-zinc-900">Nishonlarim</h2>
            <Link href="/profile" className="btn btn-outline btn-sm">
              Hammasi <ArrowRight size={14} />
            </Link>
          </div>
          {badges.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-zinc-500">Birinchi darsni tugatib, birinchi nishoningni ol 🎯</p>
          ) : (
            <div className="grid grid-cols-3 gap-3 p-5 sm:grid-cols-4">
              {badges.slice(0, 8).map((b) => (
                <div key={b.id} title={b.description} className="flex flex-col items-center text-center">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-2xl">{b.emoji}</span>
                  <span className="mt-1.5 text-xs font-medium leading-tight text-zinc-600">{b.name}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="card overflow-hidden">
          <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
            <h2 className="text-lg font-semibold text-zinc-900">Guruh reytingi</h2>
            <Link href="/leaderboard" className="btn btn-outline btn-sm">
              Hammasi <ArrowRight size={14} />
            </Link>
          </div>
          <LeaderboardList users={classmates.slice(0, 5)} currentUserId={user.id} />
        </section>
      </div>
    </>
  );
}
