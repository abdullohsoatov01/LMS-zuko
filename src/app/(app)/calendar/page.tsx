import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, type AssignmentRow, type ClassRow, type ExamRow } from "@/lib/db";
import { addDays, todayString } from "@/lib/gamification";
import { getTeacherClasses } from "@/lib/queries";
import { WEEKDAYS, formatLongDate, isoWeekday, localDate, meetsOn } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { Mascot } from "@/components/Mascot";

type EventKind = "lesson" | "homework" | "exam";
type CalEvent = { date: string; kind: EventKind; title: string; time?: string; href?: string };

const KIND_STYLE: Record<EventKind, string> = {
  lesson: "bg-primary-soft text-primary-text",
  homework: "bg-sky-100 text-sky-700",
  exam: "bg-rose-100 text-rose-700",
};
const KIND_LABEL: Record<EventKind, string> = { lesson: "Dars", homework: "Vazifa muddati", exam: "Imtihon" };

const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];

function shiftMonth(month: string, delta: number) {
  const [y, m] = month.split("-").map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return d.toISOString().slice(0, 7);
}

function timeOf(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: process.env.APP_TIMEZONE || "Asia/Tashkent",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(new Date(iso));
}

export default async function CalendarPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const user = await requireUser();
  const { m } = await searchParams;
  const today = todayString();
  const month = m && /^\d{4}-\d{2}$/.test(m) ? m : today.slice(0, 7);
  const first = `${month}-01`;
  const last = addDays(`${shiftMonth(month, 1)}-01`, -1);

  let classes: ClassRow[] = [];
  if (user.role === "teacher") classes = await getTeacherClasses(user.id);
  else if (user.class_id) {
    const { data } = await db().from("classes").select("*").eq("id", user.class_id).maybeSingle();
    if (data) classes = [data as ClassRow];
  }
  const ids = classes.map((c) => c.id);
  const multi = classes.length > 1;

  // Students only see their live lessons; homework and exams are teacher-side for now.
  const isTeacher = user.role === "teacher";
  const kinds: EventKind[] = isTeacher ? ["lesson", "homework", "exam"] : ["lesson"];

  const [{ data: hw }, { data: ex }] = ids.length && isTeacher
    ? await Promise.all([
        db().from("assignments").select("*").in("class_id", ids).not("due_at", "is", null),
        db().from("exams").select("*").in("class_id", ids),
      ])
    : [{ data: [] }, { data: [] }];

  const events: CalEvent[] = [];
  for (let d = first; d <= last; d = addDays(d, 1)) {
    for (const c of classes.filter((cls) => meetsOn(cls, d))) {
      events.push({
        date: d,
        kind: "lesson",
        title: multi ? c.name : "Jonli dars",
        time: c.start_time ?? undefined,
        href: user.role === "teacher" ? `/teacher/groups/${c.id}?tab=attendance&date=${d}` : undefined,
      });
    }
  }
  for (const a of (hw ?? []) as AssignmentRow[]) {
    const d = localDate(a.due_at!);
    if (d >= first && d <= last) {
      events.push({
        date: d,
        kind: "homework",
        title: a.title,
        time: timeOf(a.due_at!),
        href: `/teacher/homework/${a.id}`,
      });
    }
  }
  for (const e of (ex ?? []) as ExamRow[]) {
    const at = e.opens_at ?? e.closes_at;
    if (!at) continue;
    const d = localDate(at);
    if (d >= first && d <= last) {
      events.push({
        date: d,
        kind: "exam",
        title: e.title,
        time: timeOf(at),
        href: `/teacher/exams/${e.id}`,
      });
    }
  }
  events.sort((a, b) => a.date.localeCompare(b.date) || (a.time ?? "").localeCompare(b.time ?? ""));

  // Grid: Monday-first weeks covering the month.
  const gridStart = addDays(first, -(isoWeekday(first) - 1));
  const gridEnd = addDays(last, 7 - isoWeekday(last));
  const days: string[] = [];
  for (let d = gridStart; d <= gridEnd; d = addDays(d, 1)) days.push(d);
  const [y, mo] = month.split("-").map(Number);
  const upcoming = events.filter((e) => e.date >= today).slice(0, 12);

  return (
    <>
      <PageHeader
        title="Kalendar"
        mascot="think"
        subtitle={isTeacher ? "Darslar, uy vazifasi muddatlari va imtihonlar" : "Jonli darslar jadvali"}
        actions={
          <div className="flex items-center gap-1">
            <Link href={`?m=${shiftMonth(month, -1)}`} className="btn btn-outline btn-sm px-2" aria-label="Oldingi oy">
              <ChevronLeft size={16} />
            </Link>
            <Link href="/calendar" className="btn btn-outline btn-sm">
              Bugun
            </Link>
            <Link href={`?m=${shiftMonth(month, 1)}`} className="btn btn-outline btn-sm px-2" aria-label="Keyingi oy">
              <ChevronRight size={16} />
            </Link>
          </div>
        }
      />

      {classes.length === 0 ? (
        <EmptyState>{user.role === "teacher" ? "Avval guruh yarating." : "Sen hali guruhga qo'shilmagansan."}</EmptyState>
      ) : (
        <div className="grid gap-4 xl:grid-cols-[1fr_300px]">
          <section className="card overflow-hidden">
            <h2 className="border-b border-zinc-200 px-5 py-3 font-display text-lg font-bold text-zinc-900">
              {MONTHS[mo - 1]} {y}
            </h2>
            <div className="grid grid-cols-7 border-b border-zinc-200 text-center text-xs font-semibold text-zinc-500">
              {WEEKDAYS.map((w) => (
                <div key={w.n} className="py-2">
                  {w.short}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map((d) => {
                const inMonth = d.slice(0, 7) === month;
                const list = events.filter((e) => e.date === d);
                return (
                  <div
                    key={d}
                    className={`min-h-[76px] border-b border-r border-zinc-100 p-1 sm:min-h-[104px] sm:p-1.5 ${inMonth ? "" : "bg-zinc-50/70"}`}
                  >
                    <div
                      className={`mb-1 flex h-6 w-6 items-center justify-center rounded-full text-xs font-semibold ${
                        d === today ? "bg-primary text-white" : inMonth ? "text-zinc-700" : "text-zinc-300"
                      }`}
                    >
                      {Number(d.slice(8))}
                    </div>
                    <div className="space-y-0.5">
                      {list.slice(0, 3).map((e, i) => {
                        const chip = (
                          <span
                            className={`block truncate rounded px-1 py-0.5 text-[10px] font-medium leading-tight sm:text-[11px] ${KIND_STYLE[e.kind]}`}
                            title={`${KIND_LABEL[e.kind]}: ${e.title}${e.time ? `, ${e.time}` : ""}`}
                          >
                            <span className="hidden sm:inline">{e.time ? `${e.time} ` : ""}</span>
                            {e.title}
                          </span>
                        );
                        return e.href ? (
                          <Link key={i} href={e.href} className="block hover:opacity-80">
                            {chip}
                          </Link>
                        ) : (
                          <div key={i}>{chip}</div>
                        );
                      })}
                      {list.length > 3 && <span className="block px-1 text-[10px] text-zinc-400">+{list.length - 3}</span>}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 px-5 py-3 text-xs">
              {kinds.map((k) => (
                <span key={k} className={`rounded px-2 py-0.5 font-medium ${KIND_STYLE[k]}`}>
                  {KIND_LABEL[k]}
                </span>
              ))}
            </div>
          </section>

          <section className="card self-start overflow-hidden">
            <div className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3">
              <Mascot pose="head" face="happy" className="w-9" />
              <h2 className="font-semibold text-zinc-900">Yaqin kunlarda</h2>
            </div>
            {upcoming.length === 0 ? (
              <p className="px-4 py-5 text-sm text-zinc-500">Bu oyda boshqa reja yo'q.</p>
            ) : (
              <ul className="divide-y divide-zinc-100">
                {upcoming.map((e, i) => (
                  <li key={i} className="px-4 py-2.5">
                    <div className="text-xs text-zinc-500">
                      {formatLongDate(e.date)}
                      {e.time ? `, ${e.time}` : ""}
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`rounded px-1.5 py-0.5 text-[11px] font-medium ${KIND_STYLE[e.kind]}`}>{KIND_LABEL[e.kind]}</span>
                      {e.href ? (
                        <Link href={e.href} className="truncate text-[15px] font-medium text-zinc-900 hover:underline">
                          {e.title}
                        </Link>
                      ) : (
                        <span className="truncate text-[15px] font-medium text-zinc-900">{e.title}</span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      )}
    </>
  );
}
