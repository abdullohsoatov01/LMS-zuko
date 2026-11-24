import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { TelegramInit } from "./TelegramInit";
import { BookOpen, CalendarCheck, CreditCard, Send, Star, TrendingUp, Zap } from "lucide-react";
import { getLedgers } from "@/lib/billing";
import { getCourses } from "@/lib/courses";
import {
  db,
  isConfigured,
  USER_COLUMNS,
  type AttendanceRow,
  type ClassRow,
  type ClassSessionRow,
  type GradeRow,
  type ProgressRow,
  type User,
} from "@/lib/db";
import { getLevel } from "@/lib/gamification";
import { KIND_LABEL, average } from "@/lib/grades";
import { telegramBotUsername } from "@/lib/telegram";
import { METHOD_LABEL, formatMonth, formatSum } from "@/lib/payments";
import { attendanceRate, formatDays, formatShortDate, nextSession, timeRange } from "@/lib/schedule";
import { Mascot } from "@/components/Mascot";

export const metadata: Metadata = { title: "Ota-ona kabineti — Zukko", robots: { index: false, follow: false } };

const MARK = {
  present: { label: "Keldi", cls: "bg-emerald-100 text-emerald-700" },
  late: { label: "Kechikdi", cls: "bg-amber-100 text-amber-700" },
  absent: { label: "Kelmadi", cls: "bg-rose-100 text-rose-700" },
} as const;

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-3.5 text-base font-semibold text-zinc-900">
        {icon} {title}
      </h2>
      {children}
    </section>
  );
}

export default async function ParentCabinet({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isConfigured() || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) notFound();
  const { data } = await db().from("users").select(USER_COLUMNS).eq("parent_token", token).eq("role", "student").maybeSingle();
  const child = data as unknown as User | null;
  if (!child) notFound();

  const [{ data: groupData }, { data: attData }, { data: gradeData }, { data: progData }, courses, bot] = await Promise.all([
    child.class_id ? db().from("classes").select("*").eq("id", child.class_id).maybeSingle() : Promise.resolve({ data: null }),
    db().from("attendance").select("*").eq("user_id", child.id).order("date", { ascending: false }),
    db().from("grades").select("*").eq("user_id", child.id).order("date", { ascending: false }).limit(30),
    db().from("lesson_progress").select("*").eq("user_id", child.id).order("completed_at", { ascending: false }),
    getCourses(),
    telegramBotUsername(),
  ]);
  const group = groupData as ClassRow | null;
  const attendance = (attData ?? []) as AttendanceRow[];
  const grades = (gradeData ?? []) as GradeRow[];
  const progress = (progData ?? []) as ProgressRow[];
  const rate = attendanceRate(attendance);
  const next = group ? nextSession(group) : null;
  const level = getLevel(child.xp);

  const { data: sessionData } = group
    ? await db().from("class_sessions").select("*").eq("class_id", group.id)
    : { data: [] };
  const sessions = (sessionData ?? []) as ClassSessionRow[];
  const lessonTitle = (courseId: string, lessonId: string) => {
    const c = courses.find((x) => x.id === courseId);
    const i = c?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
    return c && i >= 0 ? `${i + 1}. ${c.lessons[i].title}` : null;
  };
  const topicOn = (date: string) => {
    const s = sessions.find((x) => x.date === date);
    return s ? lessonTitle(s.course_id, s.lesson_id) : null;
  };
  const groupCourse = group?.course_id ? courses.find((c) => c.id === group.course_id) : undefined;

  const ledger = group ? (await getLedgers([child], [group])).get(child.id) : undefined;
  const avg = average(grades);

  return (
    <main className="light-scope min-h-screen bg-page px-4 py-6 sm:py-10">
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
      <TelegramInit />
      <div className="mx-auto max-w-3xl space-y-4">
        <header className="hero flex items-center gap-4 p-5 sm:p-6">
          <div className="relative min-w-0 flex-1">
            <div className="mb-1 text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">Ota-ona kabineti · Zukko</div>
            <h1 className="font-display text-2xl font-bold sm:text-3xl">
              {child.avatar} {child.full_name}
            </h1>
            <p className="mt-1 text-[15px] text-[#fff5eb]/80">
              {group ? group.name : "Guruhsiz"}
              {group && formatDays(group.days) ? ` · ${formatDays(group.days)}` : ""}
              {group && timeRange(group) ? `, ${timeRange(group)}` : ""}
              {child.status === "frozen" && " · ❄️ muzlatilgan"}
            </p>
          </div>
          <Mascot pose="sit" face="proud" className="relative hidden w-28 shrink-0 sm:block" />
        </header>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { icon: <CalendarCheck size={16} />, label: "Davomat", value: rate ? `${rate.percent}%` : "—" },
            { icon: <Star size={16} />, label: "O'rtacha baho", value: avg ?? "—" },
            { icon: <BookOpen size={16} />, label: "Yechilgan testlar", value: progress.length },
            { icon: <TrendingUp size={16} />, label: "Daraja", value: `${level.level} · ${child.xp} XP` },
          ].map((t) => (
            <div key={t.label} className="card p-4">
              <div className="eyebrow flex items-center gap-1.5">
                {t.icon} {t.label}
              </div>
              <div className="mt-1 font-display text-lg font-bold text-zinc-900">{t.value}</div>
            </div>
          ))}
        </div>

        {next && group && (
          <p className="card px-5 py-3.5 text-[15px] text-zinc-700">
            📅 Keyingi dars: <b className="text-zinc-900">{next.label}</b>
            {timeRange(group) ? `, ${timeRange(group)}` : ""}
            {group.room ? ` · ${group.room}` : ""}
          </p>
        )}

        {bot && (
          <a
            href={`https://t.me/${bot}?start=${token}`}
            target="_blank"
            rel="noopener noreferrer"
            className="card flex items-center gap-3 border-sky-200 bg-sky-50 px-5 py-4 transition hover:bg-sky-100"
          >
            <Send size={20} className="text-sky-600" />
            <span className="flex-1 text-[15px] text-zinc-800">
              <b>Telegram'ga ulaning</b> — farzandingiz darsga kelgani, test natijalari va to'lovlar haqida xabar olasiz.
            </span>
          </a>
        )}

        <Section icon={<CalendarCheck size={17} className="text-primary-text" />} title="Davomat">
          {attendance.length === 0 ? (
            <p className="px-5 py-4 text-sm text-zinc-500">Hali belgilanmagan.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {attendance.slice(0, 12).map((a) => (
                <li key={a.date} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="w-16 shrink-0 text-zinc-500">{formatShortDate(a.date)}</span>
                  <span className="min-w-0 flex-1 truncate text-zinc-700">{topicOn(a.date) ?? ""}</span>
                  <span className={`badge ${MARK[a.status].cls}`}>{MARK[a.status].label}</span>
                </li>
              ))}
            </ul>
          )}
          {rate && (
            <p className="border-t border-zinc-100 px-5 py-2.5 text-xs text-zinc-500">
              Jami: {rate.attended} / {rate.total} dars
            </p>
          )}
        </Section>

        <Section icon={<BookOpen size={17} className="text-primary-text" />} title="Mavzu testlari">
          {groupCourse ? (
            <ul className="divide-y divide-zinc-100">
              {groupCourse.lessons.map((l, i) => {
                const p = progress.find((x) => x.course_id === groupCourse.id && x.lesson_id === l.id);
                const taught = sessions.some((s) => s.lesson_id === l.id && s.finished_at);
                return (
                  <li key={l.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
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
                      <span className="text-xs text-zinc-400">hali o'tilmagan</span>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : progress.length === 0 ? (
            <p className="px-5 py-4 text-sm text-zinc-500">Hali test yechilmagan.</p>
          ) : (
            <ul className="divide-y divide-zinc-100">
              {progress.slice(0, 15).map((p) => (
                <li key={`${p.course_id}/${p.lesson_id}`} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="min-w-0 flex-1 truncate">{lessonTitle(p.course_id, p.lesson_id) ?? p.lesson_id}</span>
                  <span className="badge badge-blue">
                    {p.score} / {p.max_score}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {grades.length > 0 && (
          <Section icon={<Star size={17} className="text-primary-text" />} title="Baholar">
            <ul className="divide-y divide-zinc-100">
              {grades.slice(0, 12).map((g) => (
                <li key={g.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                  <span className="w-16 shrink-0 text-zinc-500">{formatShortDate(g.date)}</span>
                  <span className="min-w-0 flex-1 truncate text-zinc-700">
                    {g.title || KIND_LABEL[g.kind]}
                  </span>
                  <span className={`badge ${g.grade >= 4 ? "badge-green" : g.grade === 3 ? "badge-amber" : "bg-rose-50 text-rose-600"}`}>
                    {g.grade}
                  </span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {ledger && group && group.monthly_fee > 0 && (
          <Section icon={<CreditCard size={17} className="text-primary-text" />} title="To'lovlar">
            <div className="flex flex-wrap items-center gap-3 px-5 py-4">
              <span className="text-[15px] text-zinc-700">
                Oylik: <b className="text-zinc-900">{formatSum(ledger.ledger.months.at(-1)?.charge ?? group.monthly_fee)}</b>
              </span>
              {ledger.ledger.balance > 0 ? (
                <span className="badge bg-rose-50 px-3 py-1 text-rose-600">Qarz: {formatSum(ledger.ledger.balance)}</span>
              ) : (
                <span className="badge badge-green px-3 py-1">
                  {ledger.ledger.balance < 0 ? `Oldindan to'langan: ${formatSum(-ledger.ledger.balance)}` : "Qarz yo'q ✅"}
                </span>
              )}
            </div>
            {ledger.payments.length > 0 && (
              <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
                {ledger.payments.slice(0, 12).map((p) => (
                  <li key={p.id} className="flex items-center gap-3 px-5 py-2.5 text-sm">
                    <span className="w-24 shrink-0 text-zinc-500">{formatShortDate(p.paid_at.slice(0, 10))}</span>
                    <span className="flex-1 text-zinc-700">
                      {formatMonth(p.month)} · {METHOD_LABEL[p.method]}
                    </span>
                    <b className="text-zinc-900">{formatSum(p.amount)}</b>
                  </li>
                ))}
              </ul>
            )}
          </Section>
        )}

        <p className="flex items-center justify-center gap-1.5 pt-2 text-xs text-zinc-400">
          <Zap size={12} /> Bu havola faqat siz uchun. Uni begonalarga bermang.
        </p>
      </div>
    </main>
  );
}
