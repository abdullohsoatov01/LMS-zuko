import { randomBytes } from "crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BookOpen, CalendarCheck, CreditCard, History, KeyRound, Send, UserRound, Zap } from "lucide-react";
import { telegramBotUsername } from "@/lib/telegram";
import { TelegramLinkBox } from "@/components/teacher/TelegramLinkBox";
import { requireTeacher } from "@/lib/auth";
import { eventLine, getLedgers } from "@/lib/billing";
import { getCourses } from "@/lib/courses";
import {
  db,
  USER_COLUMNS,
  type AttendanceRow,
  type ClassSessionRow,
  type ProgressRow,
  type StudentStatus,
  type User,
} from "@/lib/db";
import { getLevel, liveStreak } from "@/lib/gamification";
import { formatSum } from "@/lib/payments";
import { getTeacherClasses } from "@/lib/queries";
import { attendanceRate, formatDateTime, formatShortDate } from "@/lib/schedule";
import { decryptPassword } from "@/lib/session";
import { StudentCredentials } from "@/components/teacher/StudentCard";
import { StudentInfoEditor } from "@/components/teacher/StudentInfoEditor";
import { phoneLogin } from "@/lib/credentials";
import { StudentMenu } from "@/components/teacher/StudentMenu";
import { Avatar } from "@/components/Avatar";

const STATUS: Record<StudentStatus, { label: string; cls: string }> = {
  active: { label: "Faol", cls: "badge-green" },
  frozen: { label: "❄️ Muzlatilgan", cls: "bg-sky-100 text-sky-700" },
  left: { label: "Chiqib ketgan", cls: "badge-gray" },
};

const MARK = {
  present: { label: "Keldi", cls: "bg-emerald-100 text-emerald-700" },
  late: { label: "Kechikdi", cls: "bg-amber-100 text-amber-700" },
  absent: { label: "Kelmadi", cls: "bg-rose-100 text-rose-700" },
} as const;

const HW: Record<string, string> = { done: "✅ bajargan", partial: "🌓 qisman", none: "❌ bajarmagan" };

function formatPhone(phone: string | null) {
  const m = phone?.match(/^\+998(\d{2})(\d{3})(\d{2})(\d{2})$/);
  return m ? `+998 ${m[1]} ${m[2]} ${m[3]} ${m[4]}` : (phone ?? "—");
}

function formatDate(date: string | null) {
  if (!date) return "—";
  const [y, m, d] = date.slice(0, 10).split("-");
  return `${d}.${m}.${y}`;
}

function Section({ icon, title, children, aside }: { icon: React.ReactNode; title: string; children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-3.5 text-base font-semibold text-zinc-900">
        {icon} <span className="flex-1">{title}</span>
        {aside}
      </h2>
      {children}
    </section>
  );
}

/**
 * The parent's personal bot link t.me/<bot>?start=<parent_token> and how many chats are linked.
 * A student added before tokens existed gets one now. null when the bot isn't set up.
 */
async function getTelegramLink(studentId: string) {
  const bot = await telegramBotUsername();
  if (!bot) return null;
  const [{ data: row }, { count }] = await Promise.all([
    db().from("users").select("parent_token").eq("id", studentId).single(),
    db().from("telegram_links").select("chat_id", { count: "exact", head: true }).eq("user_id", studentId),
  ]);
  let token = row?.parent_token as string | null;
  if (!token) {
    token = randomBytes(18).toString("base64url");
    await db().from("users").update({ parent_token: token }).eq("id", studentId);
  }
  return { url: `https://t.me/${bot}?start=${token}`, linked: count ?? 0 };
}

/** One student, on a page of its own (opened from any list of students). */
export default async function StudentPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ edit?: string }> }) {
  const { id } = await params;
  const { edit } = await searchParams;
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);

  const { data } = await db()
    .from("users")
    .select(`${USER_COLUMNS}, password_enc, birth_year`)
    .eq("id", id)
    .eq("role", "student")
    .maybeSingle();
  const student = data as (User & { password_enc: string | null; birth_year: number | null }) | null;
  const group = classes.find((c) => c.id === student?.class_id);
  if (!student || !group) notFound();

  const [{ data: attData }, { data: progData }, { data: miceRow }, { data: miceData }, { data: sessData }, courses, ledgers] =
    await Promise.all([
      db().from("attendance").select("*").eq("user_id", id).order("date", { ascending: false }),
      db().from("lesson_progress").select("*").eq("user_id", id),
      db().from("users").select("mice").eq("id", id).maybeSingle(),
      db().from("mouse_events").select("amount, reason, created_at").eq("user_id", id).order("created_at", { ascending: false }).limit(15),
      db().from("class_sessions").select("*").eq("class_id", group.id),
      getCourses(),
      getLedgers([student], classes),
    ]);
  const attendance = (attData ?? []) as (AttendanceRow & { homework?: string | null })[];
  const progress = (progData ?? []) as ProgressRow[];
  const sessions = (sessData ?? []) as ClassSessionRow[];
  const mice = (miceRow?.mice as number | undefined) ?? 0;
  const miceEvents = (miceData ?? []) as { amount: number; reason: string; created_at: string }[];
  const entry = ledgers.get(id);
  const rate = attendanceRate(attendance);
  const level = getLevel(student.xp);
  const streak = liveStreak(student);
  const groupName = (gid: string | null) => classes.find((c) => c.id === gid)?.name;
  const course = group.course_id ? courses.find((c) => c.id === group.course_id) : undefined;
  const topicOn = (date: string) => {
    const s = sessions.find((x) => x.date === date);
    const i = s && course ? course.lessons.findIndex((l) => l.id === s.lesson_id) : -1;
    return i >= 0 ? `${i + 1}. ${course!.lessons[i].title}` : null;
  };
  const thisYear = new Date().getFullYear();
  const balance = entry?.ledger.balance ?? 0;
  const telegram = await getTelegramLink(student.id);

  const details: [string, string][] = [
    ["Guruh", group.name],
    ["Telefon", formatPhone(student.phone)],
    ["Ota-onasining telefoni", formatPhone(student.parent_phone)],
    ["Yoshi", student.birth_year ? `${thisYear - student.birth_year} yosh` : "—"],
    ["Seriya", streak > 0 ? `🔥 ${streak} kun (eng uzuni ${student.best_streak})` : "—"],
    ["Oxirgi faollik", formatDate(student.last_active)],
    ["Qo'shilgan sana", formatDate(student.created_at)],
  ];

  return (
    <div className="mx-auto max-w-5xl">
      <div className="mb-4 flex flex-wrap gap-4 text-sm">
        <Link href={`/teacher/groups/${group.id}`} className="inline-flex items-center gap-1.5 text-zinc-500 hover:text-zinc-900">
          <ArrowLeft size={16} /> {group.name}
        </Link>
        <Link href="/teacher/students" className="text-zinc-500 hover:text-zinc-900">
          Barcha o'quvchilar
        </Link>
      </div>

      {/* Header */}
      <section className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
        <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-3xl bg-primary-soft text-5xl"><Avatar value={student.avatar} /></span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-2xl font-bold text-zinc-900 sm:text-[28px]">{student.full_name}</h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
            <span className={`badge ${STATUS[student.status].cls}`}>{STATUS[student.status].label}</span>
            <span className="badge badge-blue">{group.name}</span>
            <span className="badge bg-primary text-white">
              {level.level}-daraja · {student.xp} XP
            </span>
            <span className="badge badge-amber">🐭 {mice} sichqon</span>
            {rate && <span className="badge badge-gray">Davomat {rate.percent}%</span>}
          </div>
        </div>
        <StudentMenu
          student={{ id: student.id, full_name: student.full_name, status: student.status }}
          classId={group.id}
          groups={classes.map((c) => ({ id: c.id, name: c.name }))}
        />
      </section>

      {/* minmax(0,1fr) on phones too: an implicit column grows to its longest word (the Telegram link) and pushes the page sideways. */}
      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
        <div className="space-y-4">
          <Section icon={<KeyRound size={17} className="text-primary-text" />} title="Kirish ma'lumotlari">
            <div className="p-5">
              <StudentCredentials
                student={{
                  id: student.id,
                  full_name: student.full_name,
                  username: student.username,
                  password: decryptPassword(student.password_enc),
                  group: group.name,
                }}
              />
            </div>
          </Section>

          <Section icon={<Send size={17} className="text-sky-600" />} title="Ota-ona uchun Telegram havola">
            {telegram ? (
              <TelegramLinkBox url={telegram.url} linked={telegram.linked} studentName={student.full_name} groupName={group.name} />
            ) : (
              <p className="px-5 py-4 text-sm text-zinc-500">
                Telegram bot hali ulanmagan.{" "}
                <Link href="/teacher/telegram" className="font-medium text-primary-text underline">
                  Botni ulash
                </Link>
              </p>
            )}
          </Section>

          <Section icon={<UserRound size={17} className="text-primary-text" />} title="Ma'lumotlar">
            <StudentInfoEditor
              startEditing={edit === "1"}
              studentId={student.id}
              details={details}
              initial={{
                first_name: student.full_name.split(" ")[0] ?? "",
                last_name: student.full_name.split(" ").slice(1).join(" "),
                phone: student.phone ? phoneLogin(student.phone) : "",
                parent_phone: student.parent_phone ? phoneLogin(student.parent_phone) : "",
                birth_year: student.birth_year ? String(student.birth_year) : "",
                username: student.username,
              }}
            />
          </Section>

          {group.monthly_fee > 0 && entry && (
            <Section
              icon={<CreditCard size={17} className="text-primary-text" />}
              title="To'lov"
              aside={
                <Link href={`/teacher/payments?class=${group.id}`} className="text-sm font-medium text-primary-text hover:underline">
                  To'lovlar →
                </Link>
              }
            >
              <div className="px-5 py-4">
                {balance > 0 ? (
                  <span className="badge bg-rose-50 px-3 py-1 text-rose-600">Qarz: {formatSum(balance)}</span>
                ) : (
                  <span className="badge badge-green px-3 py-1">{balance < 0 ? `Oldindan: ${formatSum(-balance)}` : "Qarz yo'q"}</span>
                )}
                <span className="ml-2 text-sm text-zinc-500">Jami to'lagan: {formatSum(entry.ledger.paid)}</span>
              </div>
            </Section>
          )}

          {entry && entry.events.length > 0 && (
            <Section icon={<History size={17} className="text-primary-text" />} title="Tarix">
              <ol className="space-y-1.5 border-l-2 border-zinc-200 py-4 pl-4 pr-5 text-sm text-zinc-600 ml-5">
                {[...entry.events].reverse().map((e) => (
                  <li key={e.id}>{eventLine(e, groupName)}</li>
                ))}
              </ol>
            </Section>
          )}
        </div>

        <div className="space-y-4">
          <Section icon={<CalendarCheck size={17} className="text-primary-text" />} title="Davomat va uyga vazifa">
            {attendance.length === 0 ? (
              <p className="px-5 py-4 text-sm text-zinc-500">Hali belgilanmagan.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {attendance.slice(0, 15).map((a) => (
                  <li key={a.date} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                    <span className="w-16 shrink-0 text-zinc-500">{formatShortDate(a.date)}</span>
                    <span className="min-w-0 flex-1 truncate text-zinc-700">
                      {topicOn(a.date) ?? ""}
                      {a.homework ? <span className="ml-2 text-xs text-zinc-500">· uyga vazifa {HW[a.homework]}</span> : null}
                    </span>
                    <span className={`badge ${MARK[a.status].cls}`}>{MARK[a.status].label}</span>
                  </li>
                ))}
              </ul>
            )}
          </Section>

          {course && (
            <Section icon={<BookOpen size={17} className="text-primary-text" />} title={`Mavzu testlari · ${course.title}`}>
              <ul className="max-h-[420px] divide-y divide-zinc-100 overflow-y-auto">
                {course.lessons.map((l, i) => {
                  const p = progress.find((x) => x.course_id === course.id && x.lesson_id === l.id);
                  const taught = sessions.some((s) => s.lesson_id === l.id && s.finished_at);
                  return (
                    <li key={l.id} className="flex items-center gap-3 px-5 py-2 text-sm">
                      <span className="min-w-0 flex-1 truncate text-zinc-800">
                        {i + 1}. {l.title}
                      </span>
                      {p ? (
                        <span className={`badge ${p.score === p.max_score ? "badge-green" : "badge-blue"}`}>
                          {p.score} / {p.max_score}
                        </span>
                      ) : taught ? (
                        <span className="badge badge-amber">Yechilmagan</span>
                      ) : (
                        <span className="text-xs text-zinc-400">o'tilmagan</span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </Section>
          )}

          <Section icon={<Zap size={17} className="text-amber-500" />} title="🐭 Sichqonlar tarixi" aside={<span className="font-mono text-sm">{mice}</span>}>
            {miceEvents.length === 0 ? (
              <p className="px-5 py-4 text-sm text-zinc-500">Hali sichqon berilmagan. Tepadagi ⋮ menyudan berish mumkin.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {miceEvents.map((m, i) => (
                  <li key={i} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                    <span className="w-32 shrink-0 text-zinc-500">{formatDateTime(m.created_at)}</span>
                    <span className="min-w-0 flex-1 truncate text-zinc-700">{m.reason || "—"}</span>
                    <b className={m.amount > 0 ? "text-emerald-600" : "text-rose-600"}>
                      {m.amount > 0 ? "+" : ""}
                      {m.amount}
                    </b>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        </div>
      </div>
    </div>
  );
}
