import Link from "next/link";
import { getEconomy } from "@/lib/economy";
import { notFound } from "next/navigation";
import { ArrowLeft, BarChart3, CalendarRange, Settings, Table2, UserPlus } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { countLessons, getCourses } from "@/lib/courses";
import {
  db,
  type AttendanceRow,
  type AttendanceStatus,
  type ClassRow,
  type ClassSessionRow,
  type ProgressRow,
  type StudentStatus,
  type User,
  USER_COLUMNS,
} from "@/lib/db";
import { getLevel, liveStreak, todayString } from "@/lib/gamification";
import { attendanceRate, formatDays, formatShortDate, timeRange, todayState, meetsOn } from "@/lib/schedule";
import { getClassmates, getTeacherClasses, progressKey } from "@/lib/queries";
import { extraMembers } from "@/lib/extra-groups";
import { eventLine, getLedgers } from "@/lib/billing";
import { formatSum } from "@/lib/payments";
import { decryptPassword } from "@/lib/session";
import type { HomeworkMark } from "@/app/teacher/actions";
import { EmptyState } from "@/components/AppShell";
import { DeleteClassButton } from "@/components/teacher/TeacherForms";
import { StudentMenu } from "@/components/teacher/StudentMenu";
import { ImportStudents } from "@/components/teacher/ImportStudents";
import { GroupSettingsForm } from "@/components/teacher/GroupSettingsForm";
import { StudentCard, type StudentInfo } from "@/components/teacher/StudentCard";
import { StudentRow } from "@/components/teacher/StudentRow";
import { LessonJournal } from "@/components/teacher/LessonJournal";
import { Avatar } from "@/components/Avatar";

type View = "lesson" | "table" | "progress" | "history" | "settings";
const VIEWS: View[] = ["lesson", "table", "progress", "history", "settings"];

const STATUS_LABEL: Record<StudentStatus, string> = { active: "Faol", frozen: "Muzlatilgan", left: "Chiqib ketgan" };

const MARK: Record<AttendanceStatus, { sign: string; cls: string; label: string }> = {
  present: { sign: "✓", cls: "bg-emerald-100 text-emerald-700", label: "Keldi" },
  late: { sign: "⏱", cls: "bg-amber-100 text-amber-700", label: "Kechikdi" },
  absent: { sign: "✕", cls: "bg-rose-100 text-rose-700", label: "Kelmadi" },
};

function balanceText(balance: number) {
  if (balance > 0) return `Qarz: ${formatSum(balance)}`;
  if (balance < 0) return `Oldindan: ${formatSum(-balance)}`;
  return "Qarz yo'q";
}

function cellClass(ratio: number) {
  if (ratio >= 1) return "bg-emerald-500 text-white";
  if (ratio >= 0.7) return "bg-emerald-100 text-emerald-700";
  return "bg-amber-100 text-amber-700";
}

/** "+998937654321" → "+998 93 765 43 21" */
function formatPhone(phone: string | null) {
  const m = phone?.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : (phone ?? "—");
}

function formatDate(date: string | null) {
  if (!date) return "—";
  const [y, m, d] = date.split("-");
  return `${d}.${m}.${y}`;
}

export default async function ClassPage({
  params,
  searchParams,
}: {
  params: Promise<{ classId: string }>;
  searchParams: Promise<{ view?: string; tab?: string; date?: string }>;
}) {
  const econ = await getEconomy();
  const { classId } = await params;
  const { view: viewParam, tab: legacyTab, date: dateParam } = await searchParams;
  const teacher = await requireTeacher();
  const { data: cls } = await db().from("classes").select("*").eq("id", classId).eq("teacher_id", teacher.id).maybeSingle();
  if (!cls) notFound();
  const classRow = cls as ClassRow;

  // Old links used ?tab=attendance / ?tab=students; they land on the lesson view / table now.
  const requested = viewParam ?? (legacyTab === "students" ? "table" : legacyTab === "settings" ? "settings" : legacyTab === "progress" ? "progress" : undefined);
  const view: View = VIEWS.includes(requested as View) ? (requested as View) : "lesson";
  const today = todayString();
  const date = dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && dateParam <= today ? dateParam : today;

  const [primaryStudents, extraStudents, groups, { data: archivedData }, { data: attendanceData }, COURSES] = await Promise.all([
    getClassmates(classId),
    extraMembers(classId),
    getTeacherClasses(teacher.id),
    db().from("users").select(USER_COLUMNS).eq("class_id", classId).eq("role", "student").eq("status", "left"),
    db().from("attendance").select("*").eq("class_id", classId),
    getCourses(),
  ]);
  // Extra members («qo'shimcha») are marked here too, but billed and tested in their own primary group.
  const extraIds = new Set(extraStudents.map((s) => s.id));
  const students = [...primaryStudents, ...extraStudents];
  const archived = (archivedData ?? []) as unknown as User[];
  const groupName = (id: string | null) => groups.find((g) => g.id === id)?.name;
  const groupOptions = groups.map((g) => ({ id: g.id, name: g.name }));
  const attendance = (attendanceData ?? []) as (AttendanceRow & { homework?: HomeworkMark | null })[];
  const attendanceOf = (studentId: string) => attendance.filter((a) => a.user_id === studentId);
  const ids = students.map((s) => s.id);

  const [{ data: progressData }, { data: secrets }, { data: years }, { data: miceData }, { data: sessionData }, ledgers] =
    await Promise.all([
      ids.length ? db().from("lesson_progress").select("*").in("user_id", ids) : Promise.resolve({ data: [] }),
      ids.length ? db().from("users").select("id, password_enc").in("id", ids) : Promise.resolve({ data: [] }),
      // Read separately: these columns were added later, and a missing column must not break the page.
      ids.length ? db().from("users").select("id, birth_year").in("id", ids) : Promise.resolve({ data: [] }),
      ids.length ? db().from("users").select("id, mice").in("id", ids) : Promise.resolve({ data: [] }),
      db().from("class_sessions").select("*").eq("class_id", classId).order("date"),
      getLedgers([...primaryStudents, ...archived], groups),
    ]);

  const byStudent = new Map<string, Map<string, ProgressRow>>();
  for (const row of (progressData ?? []) as ProgressRow[]) {
    if (!byStudent.has(row.user_id)) byStudent.set(row.user_id, new Map());
    byStudent.get(row.user_id)!.set(progressKey(row.course_id, row.lesson_id), row);
  }
  const totalLessons = countLessons(COURSES);
  const passwords = new Map((secrets ?? []).map((r) => [r.id as string, decryptPassword(r.password_enc)]));
  const thisYear = new Date().getFullYear();
  const ages = new Map(
    ((years ?? []) as { id: string; birth_year: number | null }[]).map((r) => [r.id, r.birth_year ? `${thisYear - r.birth_year} yosh` : "—"]),
  );
  const miceOf = new Map(((miceData ?? []) as { id: string; mice: number }[]).map((r) => [r.id, r.mice ?? 0]));

  // Lesson topics come from the group's course; each taught date stores the chosen one.
  const groupCourse = classRow.course_id ? COURSES.find((c) => c.id === classRow.course_id) : undefined;
  const sessions = ((sessionData ?? []) as ClassSessionRow[]).filter((s) => s.course_id === groupCourse?.id);
  const sessionOnDate = sessions.find((s) => s.date === date);
  const previousHomework = [...sessions].reverse().find((s) => s.date < date && s.homework)?.homework ?? null;
  const topicOf = (d: string) => {
    const s = sessions.find((x) => x.date === d);
    const i = s ? (groupCourse?.lessons.findIndex((l) => l.id === s.lesson_id) ?? -1) : -1;
    return i >= 0 ? `${i + 1}. ${groupCourse!.lessons[i].title}` : null;
  };

  const cardOf = (s: User): StudentInfo => {
    const done = byStudent.get(s.id)?.size ?? 0;
    const streak = liveStreak(s);
    const rate = attendanceRate(attendanceOf(s.id));
    const entry = ledgers.get(s.id);
    return {
      id: s.id,
      avatar: s.avatar,
      full_name: s.full_name,
      username: s.username,
      password: passwords.get(s.id) ?? null,
      group: extraIds.has(s.id) ? `${groupName(s.class_id) ?? "—"} (asosiy) · bu guruhda qo'shimcha` : classRow.name,
      phone: formatPhone(s.phone),
      parent_phone: formatPhone(s.parent_phone),
      age: ages.get(s.id) ?? "—",
      xp: s.xp,
      level: getLevel(s.xp).level,
      lessons: `${done} / ${totalLessons}`,
      attendance: rate ? `${rate.percent}% (${rate.attended} / ${rate.total} dars)` : "—",
      streak: streak > 0 ? `🔥 ${streak} kun` : "—",
      last_active: formatDate(s.last_active),
      created_at: formatDate(s.created_at.slice(0, 10)),
      status: `${STATUS_LABEL[s.status]} · 🐭 ${miceOf.get(s.id) ?? 0} sichqon`,
      balance: classRow.monthly_fee && !extraIds.has(s.id) ? balanceText(entry?.ledger.balance ?? 0) : undefined,
      history: [...(entry?.events ?? [])].reverse().map((e) => eventLine(e, groupName)),
    };
  };

  const schedule = [formatDays(classRow.days), timeRange(classRow), classRow.room].filter(Boolean).join(" · ");
  const live = meetsOn(classRow, today) && todayState(classRow) === "live";
  const historyDates = [...new Set(attendance.map((a) => a.date))].sort().slice(-12);

  // The journal shows the last 8 lessons before the open date, then the open date itself.
  const journalDates = [...new Set(attendance.map((a) => a.date))].filter((d) => d < date).sort().slice(-8);
  const journalHistory: Record<string, Record<string, { status: AttendanceStatus; homework: string | null }>> = {};
  for (const a of attendance) {
    if (!journalDates.includes(a.date)) continue;
    (journalHistory[a.user_id] ??= {})[a.date] = { status: a.status, homework: a.homework ?? null };
  }
  const taughtBefore = new Set(sessions.filter((s) => s.finished_at && s.date !== date).map((s) => s.lesson_id));
  const suggestedLesson = groupCourse?.lessons.find((l) => !taughtBefore.has(l.id)) ?? groupCourse?.lessons.at(-1);
  const todayTopic = sessionOnDate && groupCourse ? groupCourse.lessons.findIndex((l) => l.id === sessionOnDate.lesson_id) : -1;
  const activeCount = students.filter((s) => s.status !== "frozen").length;
  const groupRate = attendanceRate(attendance);
  const viewLink = (v: View, label: string, Icon: typeof Settings) => (
    <Link
      key={v}
      href={v === "lesson" ? "?" : `?view=${v}`}
      className={`btn btn-sm ${view === v ? "btn-primary" : "btn-outline"}`}
    >
      <Icon size={14} /> {label}
    </Link>
  );

  return (
    <>
      <Link href="/teacher" className="no-print mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Guruhlar
      </Link>
      {/* Group info: everything the teacher needs at a glance when the lesson starts */}
      <section className="hero no-print mb-4 p-5 sm:p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2">
              <h1 className="font-display text-2xl font-bold sm:text-[30px]">{classRow.name}</h1>
              {live && <span className="rounded-full bg-emerald-500 px-2.5 py-0.5 text-xs font-bold text-white">● Hozir dars</span>}
            </div>
            <p className="text-[15px] text-[#fff5eb]/80">{schedule || "Jadval kiritilmagan"}</p>
          </div>
          <Link href={`/teacher/groups/${classRow.id}/new`} className="btn btn-primary self-start">
            <UserPlus size={16} /> O'quvchi qo'shish
          </Link>
        </div>
        <dl className="mt-5 grid grid-cols-2 gap-3 text-sm sm:grid-cols-3 lg:grid-cols-5">
          {[
            ["O'quvchilar", `${activeCount} ta${students.length > activeCount ? ` (+${students.length - activeCount} ❄️)` : ""}`],
            ["Ustoz", teacher.full_name],
            ["Kurs", groupCourse ? `${groupCourse.emoji} ${groupCourse.title}` : "—"],
            [
              date === today ? "Bugungi mavzu" : "Shu kungi mavzu",
              todayTopic >= 0
                ? `${todayTopic + 1}. ${groupCourse!.lessons[todayTopic].title}`
                : suggestedLesson
                  ? `${groupCourse!.lessons.indexOf(suggestedLesson) + 1}. ${suggestedLesson.title}`
                  : "—",
            ],
            ["Davomat", groupRate ? `${groupRate.percent}%` : "—"],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl bg-white/10 px-3 py-2">
              <dt className="text-xs uppercase tracking-wide text-[#ffcfa8]">{label}</dt>
              <dd className="truncate font-semibold" title={value}>
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="no-print mb-5 flex flex-wrap gap-2">
        {viewLink("lesson", "Dars", CalendarRange)}
        {viewLink("table", "Jadval", Table2)}
        {viewLink("progress", "Progress", BarChart3)}
        {viewLink("history", "Davomat tarixi", CalendarRange)}
        {viewLink("settings", "Sozlamalar", Settings)}
      </div>

      {view === "settings" && (
        <div className="space-y-4">
          <GroupSettingsForm group={classRow} courses={COURSES.map((c) => ({ id: c.id, title: c.title, emoji: c.emoji }))} />
          <DeleteClassButton classId={classRow.id} name={classRow.name} students={primaryStudents.length} />
        </div>
      )}

      {view !== "settings" && students.length === 0 && (
        <EmptyState
          pose="sit"
          face="happy"
          action={
            <Link href={`/teacher/groups/${classRow.id}/new`} className="btn btn-primary btn-sm">
              <UserPlus size={14} /> O'quvchi qo'shish
            </Link>
          }
        >
          Guruhda hali o'quvchi yo'q. Birinchi o'quvchini qo'shamizmi?
        </EmptyState>
      )}

      {view === "lesson" && students.length > 0 && (
        <LessonJournal
          key={date}
          mice={{ coming: econ.miceComing, homework: econ.miceHomework }}
          classId={classRow.id}
          date={date}
          today={today}
          groups={groupOptions}
          students={students.map((s) => ({
            id: s.id,
            full_name: s.full_name,
            avatar: s.avatar,
            status: s.status,
            parent_phone: s.parent_phone ? formatPhone(s.parent_phone) : null,
            mice: miceOf.get(s.id) ?? 0,
            xp: s.xp,
          }))}
          historyDates={journalDates}
          history={journalHistory}
          initial={Object.fromEntries(
            attendance.filter((a) => a.date === date).map((a) => [a.user_id, { status: a.status, homework: a.homework ?? null }]),
          )}
          lessons={groupCourse ? groupCourse.lessons.map((l) => ({ id: l.id, title: l.title, emoji: l.emoji })) : null}
          suggestedLessonId={suggestedLesson?.id ?? null}
          session={
            sessionOnDate
              ? { lesson_id: sessionOnDate.lesson_id, finished: Boolean(sessionOnDate.finished_at), homework: sessionOnDate.homework ?? "" }
              : null
          }
          previousHomework={previousHomework}
        />
      )}

      {(view === "lesson" || view === "table") && (
        <div className="mt-4">
          <ImportStudents classId={classRow.id} />
        </div>
      )}

      {view === "table" && students.length > 0 && (
        <div className="card mt-4 overflow-x-auto">
          <table className="w-full min-w-[980px] text-left text-[15px]">
            <thead>
              <tr className="border-b border-zinc-200 text-zinc-500">
                <th className="px-4 py-3 font-medium">F.I.O</th>
                <th className="px-4 py-3 font-medium">Login</th>
                <th className="px-4 py-3 font-medium">Telefon</th>
                <th className="px-4 py-3 font-medium">Ota-onasi</th>
                <th className="px-4 py-3 font-medium">🐭</th>
                <th className="px-4 py-3 font-medium">XP</th>
                <th className="px-4 py-3 font-medium">Testlar</th>
                <th className="px-4 py-3 font-medium">Davomat</th>
                <th className="px-4 py-3 font-medium">To'lov</th>
                <th className="px-4 py-3 text-right font-medium">Amal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200">
              {students.map((s) => {
                const done = byStudent.get(s.id)?.size ?? 0;
                const balance = ledgers.get(s.id)?.ledger.balance ?? 0;
                return (
                  <StudentRow key={s.id} studentId={s.id} className={s.status === "frozen" ? "bg-sky-50/50" : ""}>
                    <td className="px-4 py-2.5">
                      {s.status === "frozen" && <span className="mr-1">❄️</span>}
                      <StudentCard student={cardOf(s)} />
                      {extraIds.has(s.id) && (
                        <span className="badge badge-gray ml-1.5" title={`Asosiy guruhi: ${groupName(s.class_id) ?? "—"}`}>
                          qo&apos;shimcha
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[13px] text-zinc-600">{s.username}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-zinc-600">{formatPhone(s.phone)}</td>
                    <td className="whitespace-nowrap px-4 py-2.5 text-zinc-600">{formatPhone(s.parent_phone)}</td>
                    <td className="px-4 py-2.5 font-mono font-bold">{miceOf.get(s.id) ?? 0}</td>
                    <td className="px-4 py-2.5 font-medium">{s.xp}</td>
                    <td className="px-4 py-2.5">
                      <span className={`badge ${done > 0 ? "badge-blue" : "badge-gray"}`}>
                        {done} / {totalLessons}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">{attendanceCell(attendanceOf(s.id))}</td>
                    <td className="whitespace-nowrap px-4 py-2.5">
                      {!classRow.monthly_fee || extraIds.has(s.id) ? (
                        <span className="text-zinc-400">—</span>
                      ) : balance > 0 ? (
                        <span className="badge bg-rose-50 text-rose-600">−{formatSum(balance)}</span>
                      ) : (
                        <span className="badge badge-green">{balance < 0 ? `+${formatSum(-balance)}` : "To'langan"}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {/* Menu actions (move, freeze…) work on the student's primary group. */}
                      <StudentMenu student={{ id: s.id, full_name: s.full_name, status: s.status }} classId={extraIds.has(s.id) ? (s.class_id ?? classRow.id) : classRow.id} groups={groupOptions} />
                    </td>
                  </StudentRow>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {(view === "lesson" || view === "table") && archived.length > 0 && (
        <details className="card mt-4 overflow-hidden">
          <summary className="cursor-pointer px-5 py-4 text-base font-semibold text-zinc-900">
            Arxiv: chiqib ketganlar <span className="badge badge-gray ml-1">{archived.length}</span>
          </summary>
          <ul className="divide-y divide-zinc-200 border-t border-zinc-200">
            {archived.map((s) => {
              const entry = ledgers.get(s.id);
              const left = [...(entry?.events ?? [])].reverse().find((e) => e.kind === "left");
              const balance = entry?.ledger.balance ?? 0;
              return (
                <li key={s.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                  <span><Avatar value={s.avatar} /></span>
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-zinc-900">{s.full_name}</div>
                    <div className="text-sm text-zinc-500">
                      {left ? eventLine(left, groupName) : "Chiqib ketgan"} · {s.xp} XP
                    </div>
                  </div>
                  {balance > 0 && <span className="badge bg-rose-50 text-rose-600">Qarz: {formatSum(balance)}</span>}
                  <StudentMenu student={{ id: s.id, full_name: s.full_name, status: "left" }} classId={classRow.id} groups={groupOptions} />
                </li>
              );
            })}
          </ul>
        </details>
      )}

      {view === "history" && students.length > 0 && (
        <section className="card overflow-hidden">
          <h2 className="border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">Davomat tarixi</h2>
          {historyDates.length === 0 ? (
            <p className="px-5 py-5 text-sm text-zinc-500">Hali davomat yo'q.</p>
          ) : (
            <div className="overflow-x-auto p-3">
              <table className="w-full text-left text-[15px]">
                <thead>
                  <tr className="text-xs text-zinc-500">
                    <th className="px-3 py-2 font-medium" />
                    {historyDates.map((d) => (
                      <th key={d} className="px-1 py-2 text-center font-medium">
                        <Link href={`?date=${d}`} className="hover:text-zinc-900" title={topicOf(d) ?? "Mavzu belgilanmagan"}>
                          {formatShortDate(d)}
                        </Link>
                      </th>
                    ))}
                    <th className="px-3 py-2 text-right font-medium">Jami</th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((s) => (
                    <tr key={s.id} className="border-t border-zinc-100">
                      <td className="whitespace-nowrap px-3 py-1.5 text-zinc-900">{s.full_name}</td>
                      {historyDates.map((d) => {
                        const mark = attendance.find((a) => a.user_id === s.id && a.date === d);
                        const hw = mark?.homework === "done" ? "✅" : mark?.homework === "partial" ? "🌓" : mark?.homework === "none" ? "❌" : "";
                        return (
                          <td key={d} className="px-1 py-1.5 text-center">
                            <span
                              title={`${mark ? MARK[mark.status].label : "Belgilanmagan"}${hw ? ` · uyga vazifa ${hw}` : ""}`}
                              className={`inline-flex h-8 min-w-10 items-center justify-center gap-0.5 rounded-md px-1 text-sm font-semibold ${
                                mark ? MARK[mark.status].cls : "bg-zinc-50 text-zinc-300"
                              }`}
                            >
                              {mark ? MARK[mark.status].sign : "·"}
                              {hw && <span className="text-[10px]">{hw}</span>}
                            </span>
                          </td>
                        );
                      })}
                      <td className="px-3 py-1.5 text-right">{attendanceCell(attendanceOf(s.id))}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <p className="border-t border-zinc-100 px-5 py-2.5 text-xs text-zinc-400">Sanani bossangiz, o'sha kungi dars ochiladi.</p>
        </section>
      )}

      {view === "progress" && students.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-zinc-500">Katakda — to'g'ri javoblar. Yashil — a'lo, sariq — takrorlash.</p>
          {(groupCourse ? [groupCourse] : COURSES).map((course) => (
            <section key={course.id} className="card overflow-hidden">
              <h2 className="border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">
                {course.emoji} {course.title}
              </h2>
              <div className="overflow-x-auto p-3">
                <table className="w-full text-left text-[15px]">
                  <thead>
                    <tr>
                      <th className="px-3 py-2" />
                      {course.lessons.map((l, i) => (
                        <th key={l.id} className="px-1 py-2 text-center font-normal" title={l.title}>
                          <div className="text-lg">{l.emoji}</div>
                          <div className="text-xs text-zinc-400">{i + 1}</div>
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {students.map((s) => (
                      <tr key={s.id} className="border-t border-zinc-100">
                        <td className="whitespace-nowrap px-3 py-1.5 text-zinc-900">{s.full_name}</td>
                        {course.lessons.map((l) => {
                          const row = byStudent.get(s.id)?.get(progressKey(course.id, l.id));
                          return (
                            <td key={l.id} className="px-1 py-1.5 text-center">
                              {row ? (
                                <span
                                  title={`${l.title}: ${row.score}/${row.max_score}, urinishlar: ${row.attempts}`}
                                  className={`inline-flex h-8 w-12 items-center justify-center rounded-md text-xs font-semibold ${cellClass(
                                    row.max_score ? row.score / row.max_score : 1,
                                  )}`}
                                >
                                  {row.score}/{row.max_score}
                                </span>
                              ) : (
                                <span className="inline-flex h-8 w-12 items-center justify-center rounded-md bg-zinc-50 text-zinc-300">·</span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function attendanceCell(rows: AttendanceRow[]) {
  const rate = attendanceRate(rows);
  if (!rate) return <span className="text-zinc-400">—</span>;
  const cls = rate.percent >= 85 ? "badge-green" : rate.percent >= 60 ? "badge-amber" : "bg-rose-50 text-rose-600";
  return (
    <span className={`badge ${cls}`} title={`${rate.attended} / ${rate.total} dars`}>
      {rate.percent}%
    </span>
  );
}
