import type { Metadata } from "next";
import Script from "next/script";
import { notFound } from "next/navigation";
import { TelegramInit } from "./TelegramInit";
import { PayByCard } from "./PayByCard";
import { paymentCard } from "@/lib/payment-card";
import { BookOpen, CalendarCheck, CreditCard, Send, ShieldCheck } from "lucide-react";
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
import { KIND_LABEL } from "@/lib/grades";
import { telegramBotUsername } from "@/lib/telegram";
import { METHOD_LABEL, formatMonth, formatSum } from "@/lib/payments";
import { attendanceRate, formatDays, formatShortDate, nextSession, timeRange } from "@/lib/schedule";
import { Mascot } from "@/components/Mascot";
import { Avatar } from "@/components/Avatar";
import { Portfolio } from "@/components/Portfolio";
import { shownPortfolio } from "@/lib/portfolio";

export const metadata: Metadata = { title: "Ota-ona kabineti — Zuko", robots: { index: false, follow: false } };

type Attendance = AttendanceRow & { homework?: "done" | "partial" | "none" | null };

const MARK = {
  present: { label: "Keldi", dot: "bg-emerald-500", cls: "bg-emerald-50 text-emerald-700" },
  late: { label: "Kechikdi", dot: "bg-amber-400", cls: "bg-amber-50 text-amber-700" },
  absent: { label: "Kelmadi", dot: "bg-rose-500", cls: "bg-rose-50 text-rose-600" },
} as const;

const fmt = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

function Section({ icon, title, aside, children }: { icon: React.ReactNode; title: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="card overflow-hidden">
      <h2 className="flex items-center gap-2 px-4 pb-2 pt-4 text-[15px] font-bold text-zinc-900">
        {icon} <span className="flex-1">{title}</span>
        {aside}
      </h2>
      {children}
    </section>
  );
}

function Bar({ ratio }: { ratio: number }) {
  return (
    <div className="h-2.5 overflow-hidden rounded-full bg-zinc-100">
      <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.round(Math.max(0, Math.min(1, ratio)) * 100)}%` }} />
    </div>
  );
}

export default async function ParentCabinet({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!isConfigured() || !/^[A-Za-z0-9_-]{16,64}$/.test(token)) notFound();
  const { data } = await db().from("users").select(USER_COLUMNS).eq("parent_token", token).eq("role", "student").maybeSingle();
  const child = data as unknown as User | null;
  if (!child) notFound();

  const [
    { data: groupData },
    { data: attData },
    { data: gradeData },
    { data: progData },
    { data: miceData },
    { data: eventData },
    { count: linkedChats },
    courses,
    bot,
  ] = await Promise.all([
    child.class_id ? db().from("classes").select("*").eq("id", child.class_id).maybeSingle() : Promise.resolve({ data: null }),
    db().from("attendance").select("*").eq("user_id", child.id).order("date", { ascending: false }),
    db().from("grades").select("*").eq("user_id", child.id).order("date", { ascending: false }).limit(10),
    db().from("lesson_progress").select("*").eq("user_id", child.id).order("completed_at", { ascending: false }),
    db().from("users").select("mice").eq("id", child.id).maybeSingle(),
    db().from("mouse_events").select("amount, reason, created_at").eq("user_id", child.id).order("created_at", { ascending: false }).limit(5),
    db().from("telegram_links").select("chat_id", { count: "exact", head: true }).eq("user_id", child.id),
    getCourses(),
    telegramBotUsername(),
  ]);
  const portfolio = await shownPortfolio(child.id);
  const group = groupData as ClassRow | null;
  const attendance = (attData ?? []) as Attendance[];
  const grades = (gradeData ?? []) as GradeRow[];
  const progress = (progData ?? []) as ProgressRow[];
  const mice = (miceData?.mice as number | undefined) ?? 0;
  const miceEvents = (eventData ?? []) as { amount: number; reason: string; created_at: string }[];
  const rate = attendanceRate(attendance);
  const next = group ? nextSession(group) : null;
  const level = getLevel(child.xp);

  const { data: sessionData } = group ? await db().from("class_sessions").select("*").eq("class_id", group.id) : { data: [] };
  const sessions = (sessionData ?? []) as ClassSessionRow[];
  const course = group?.course_id ? courses.find((c) => c.id === group.course_id) : undefined;
  const lessonTitle = (courseId: string, lessonId: string) => {
    const c = courses.find((x) => x.id === courseId);
    const i = c?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
    return c && i >= 0 ? `${i + 1}. ${c.lessons[i].title}` : null;
  };
  const sessionOn = (date: string) => sessions.find((x) => x.date === date);

  // Tests: only lessons already taught matter to a parent; the rest is just a count.
  const taught = course ? course.lessons.filter((l) => sessions.some((s) => s.lesson_id === l.id && s.finished_at)) : [];
  const resultOf = (lessonId: string) => progress.find((p) => p.course_id === course?.id && p.lesson_id === lessonId);
  const solved = taught.filter((l) => resultOf(l.id)).length;
  const upcoming = course ? course.lessons.length - taught.length : 0;

  const ledger = group ? (await getLedgers([child], [group])).get(child.id) : undefined;
  const balance = ledger?.ledger.balance ?? 0;
  const card = paymentCard();
  const homeworkDone = attendance.filter((a) => a.homework === "done").length;

  return (
    <main className="light-scope min-h-screen overflow-x-hidden bg-page px-3 pb-10 pt-3 sm:px-4 sm:pt-8">
      <Script src="https://telegram.org/js/telegram-web-app.js" strategy="afterInteractive" />
      <TelegramInit />
      <div className="mx-auto w-full max-w-xl space-y-3">
        {/* Header */}
        <header className="hero relative overflow-hidden p-4 sm:p-5">
          <div className="relative flex items-center gap-3">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white/15 text-3xl"><Avatar value={child.avatar} /></span>
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-bold uppercase tracking-wide text-[#ffcfa8]">Ota-ona kabineti</div>
              <h1 className="truncate font-display text-xl font-bold leading-tight sm:text-2xl">{child.full_name}</h1>
              <p className="truncate text-[13px] text-[#fff5eb]/80">
                {group ? group.name : "Guruhsiz"}
                {child.status === "frozen" && " · ❄️ muzlatilgan"}
              </p>
            </div>
            <Mascot pose="head" face="happy" className="w-14 shrink-0 sm:w-16" />
          </div>
          {next && group && (
            <div className="relative mt-3 rounded-xl bg-white/10 px-3 py-2 text-[13px] text-[#fff5eb]">
              📅 Keyingi dars: <b className="text-white">{next.label}</b>
              {timeRange(group) ? `, ${timeRange(group)}` : ""}
              {group.room ? ` · ${group.room}` : ""}
            </div>
          )}
        </header>

        {/* Key numbers */}
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { emoji: "📅", label: "Davomat", value: rate ? `${rate.percent}%` : "—", sub: rate ? `${rate.attended} / ${rate.total} dars` : "hali dars yo'q" },
            { emoji: "📝", label: "Testlar", value: course ? `${solved} / ${taught.length}` : String(progress.length), sub: "yechilgan" },
            { emoji: "🐭", label: "Sichqonlar", value: fmt(mice), sub: "rag'bat tangasi" },
            { emoji: "🏅", label: "Daraja", value: `${level.level}-daraja`, sub: `${fmt(child.xp)} XP` },
          ].map((t) => (
            <div key={t.label} className="card min-w-0 p-3.5">
              <div className="text-[12px] font-semibold text-zinc-500">
                {t.emoji} {t.label}
              </div>
              <div className="mt-0.5 truncate font-display text-xl font-bold text-zinc-900">{t.value}</div>
              <div className="truncate text-[12px] text-zinc-400">{t.sub}</div>
            </div>
          ))}
        </div>

        {/* Payment status first: it is what parents look for most */}
        {ledger && group && group.monthly_fee > 0 && (
          <Section icon={<CreditCard size={17} className="text-primary-text" />} title="To'lov">
            <div className="px-4 pb-4">
              <div className={`rounded-xl px-4 py-3 ${balance > 0 ? "bg-rose-50" : "bg-emerald-50"}`}>
                <div className={`text-[13px] font-semibold ${balance > 0 ? "text-rose-600" : "text-emerald-700"}`}>
                  {balance > 0 ? "To'lanishi kerak" : balance < 0 ? "Oldindan to'langan" : "Qarz yo'q"}
                </div>
                <div className={`font-display text-2xl font-bold ${balance > 0 ? "text-rose-600" : "text-emerald-700"}`}>
                  {balance === 0 ? "✅ Hammasi joyida" : formatSum(Math.abs(balance))}
                </div>
                <div className="mt-0.5 text-[13px] text-zinc-600">
                  Oylik to'lov: <b>{formatSum(ledger.ledger.months.at(-1)?.charge ?? group.monthly_fee)}</b>
                </div>
              </div>
              {card && <PayByCard number={card.number} digits={card.digits} holder={card.holder} bot={bot} />}
              {ledger.payments.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {ledger.payments.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex items-center gap-2 text-[13px]">
                      <span className="text-emerald-600">✓</span>
                      <span className="min-w-0 flex-1 truncate text-zinc-600">
                        {formatShortDate(p.paid_at.slice(0, 10))} · {formatMonth(p.month)} · {METHOD_LABEL[p.method]}
                      </span>
                      <b className="text-zinc-900">{formatSum(p.amount)}</b>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </Section>
        )}

        {/* Attendance */}
        <Section
          icon={<CalendarCheck size={17} className="text-primary-text" />}
          title="Davomat"
          aside={rate ? <span className="text-[13px] font-semibold text-emerald-600">{rate.percent}%</span> : null}
        >
          {attendance.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-zinc-500">Hali davomat belgilanmagan.</p>
          ) : (
            <>
              <div className="px-4 pb-2">
                <Bar ratio={rate ? rate.percent / 100 : 0} />
                <p className="mt-1.5 text-[12px] text-zinc-500">
                  {rate?.attended} ta darsga keldi · uyga vazifa {homeworkDone} marta bajarildi
                </p>
              </div>
              <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
                {attendance.slice(0, 8).map((a) => {
                  const s = sessionOn(a.date);
                  const topic = s ? lessonTitle(s.course_id, s.lesson_id) : null;
                  return (
                    <li key={a.date} className="flex items-center gap-3 px-4 py-2.5">
                      <span className={`size-2.5 shrink-0 rounded-full ${MARK[a.status].dot}`} />
                      <div className="min-w-0 flex-1">
                        <div className="truncate text-[13px] text-zinc-800">{topic ?? "Dars"}</div>
                        <div className="text-[12px] text-zinc-400">
                          {formatShortDate(a.date)}
                          {a.homework === "done" ? " · 🏠 vazifa bajarilgan" : a.homework === "none" ? " · 🏠 vazifa bajarilmagan" : ""}
                        </div>
                      </div>
                      <span className={`badge shrink-0 ${MARK[a.status].cls}`}>{MARK[a.status].label}</span>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </Section>

        {/* Topic tests: only the taught ones */}
        <Section
          icon={<BookOpen size={17} className="text-primary-text" />}
          title="Mavzu testlari"
          aside={course && taught.length ? <span className="text-[13px] font-semibold text-zinc-500">{solved} / {taught.length}</span> : null}
        >
          {course ? (
            taught.length === 0 ? (
              <p className="px-4 pb-4 text-sm text-zinc-500">Hali mavzu o'tilmagan.</p>
            ) : (
              <>
                <div className="px-4 pb-2">
                  <Bar ratio={solved / taught.length} />
                </div>
                <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
                  {[...taught].reverse().map((l) => {
                    const p = resultOf(l.id);
                    const n = course.lessons.indexOf(l) + 1;
                    return (
                      <li key={l.id} className="flex items-center gap-3 px-4 py-2.5">
                        <span className="min-w-0 flex-1 truncate text-[13px] text-zinc-800">
                          {n}. {l.title}
                        </span>
                        {p ? (
                          <span className={`badge shrink-0 ${p.score === p.max_score ? "badge-green" : "badge-blue"}`}>
                            {p.score === p.max_score ? "🌟 " : ""}
                            {p.score} / {p.max_score}
                          </span>
                        ) : (
                          <span className="badge badge-amber shrink-0">Yechilmagan</span>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {upcoming > 0 && <p className="border-t border-zinc-100 px-4 py-2.5 text-[12px] text-zinc-400">Yana {upcoming} ta mavzu oldinda 🚀</p>}
              </>
            )
          ) : progress.length === 0 ? (
            <p className="px-4 pb-4 text-sm text-zinc-500">Hali test yechilmagan.</p>
          ) : (
            <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
              {progress.slice(0, 10).map((p) => (
                <li key={`${p.course_id}/${p.lesson_id}`} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <span className="min-w-0 flex-1 truncate">{lessonTitle(p.course_id, p.lesson_id) ?? p.lesson_id}</span>
                  <span className="badge badge-blue shrink-0">
                    {p.score} / {p.max_score}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {/* Mice explained */}
        <Section icon={<span className="text-base">🐭</span>} title="Sichqonlar" aside={<b className="text-[15px] text-zinc-900">{fmt(mice)}</b>}>
          <p className="px-4 pb-3 text-[13px] leading-relaxed text-zinc-600">
            Darsga kelgani ✅, vazifa 🏠 va faollik ⭐ uchun beriladi — <b>sovg'aga</b> almashtiriladi 🎁
          </p>
          {miceEvents.length > 0 && (
            <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
              {miceEvents.map((e, i) => (
                <li key={i} className="flex items-center gap-3 px-4 py-2 text-[13px]">
                  <b className={`w-12 shrink-0 ${e.amount > 0 ? "text-emerald-600" : "text-rose-500"}`}>
                    {e.amount > 0 ? "+" : "−"}
                    {Math.abs(e.amount)}
                  </b>
                  <span className="min-w-0 flex-1 truncate text-zinc-700">{e.reason || "—"}</span>
                  <span className="shrink-0 text-[12px] text-zinc-400">{formatShortDate(e.created_at.slice(0, 10))}</span>
                </li>
              ))}
            </ul>
          )}
        </Section>

        {grades.length > 0 && (
          <Section icon={<span className="text-base">⭐</span>} title="Baholar">
            <ul className="divide-y divide-zinc-100 border-t border-zinc-100">
              {grades.map((g) => (
                <li key={g.id} className="flex items-center gap-3 px-4 py-2.5 text-[13px]">
                  <span className="w-12 shrink-0 text-zinc-400">{formatShortDate(g.date)}</span>
                  <span className="min-w-0 flex-1 truncate text-zinc-700">{g.title || KIND_LABEL[g.kind]}</span>
                  <span className={`badge shrink-0 ${g.grade >= 4 ? "badge-green" : g.grade === 3 ? "badge-amber" : "bg-rose-50 text-rose-600"}`}>{g.grade}</span>
                </li>
              ))}
            </ul>
          </Section>
        )}

        <div id="portfolio" className="scroll-mt-4">
          <h2 className="mb-2 px-1 font-display text-lg font-bold text-zinc-900">
            🎨 Portfolio <span className="text-sm font-semibold text-zinc-400">{portfolio.length}</span>
          </h2>
          <Portfolio items={portfolio} />
        </div>

        {group && (
          <p className="px-1 text-center text-[12px] text-zinc-400">
            🗓 {formatDays(group.days) ?? ""}
            {timeRange(group) ? `, ${timeRange(group)}` : ""}
          </p>
        )}

        {/* Only for parents who haven't joined the bot yet (inside Telegram they already have) */}
        {bot && !linkedChats && (
          <a
            href={`https://t.me/${bot}?start=${token}`}
            target="_blank"
            rel="noopener noreferrer"
            className="card flex items-center gap-3 border-sky-200 bg-sky-50 px-4 py-3.5 transition hover:bg-sky-100"
          >
            <Send size={20} className="shrink-0 text-sky-600" />
            <span className="min-w-0 flex-1 text-[14px] text-zinc-800">
              <b>Telegram botga ulaning</b> — darsga kelgani, testlar va to'lovlar haqida darhol xabar olasiz.
            </span>
          </a>
        )}

        <p className="flex items-center justify-center gap-1.5 pt-1 text-[12px] text-zinc-400">
          <ShieldCheck size={13} /> Bu sahifa faqat siz uchun — havolani begonalarga bermang.
        </p>
      </div>
    </main>
  );
}
