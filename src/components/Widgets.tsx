import Link from "next/link";
import { Award, BookOpen, Zap } from "lucide-react";
import type { Course } from "@/content/types";
import { frameClass, nameClass, type Wear } from "@/lib/wardrobe-items";
import { maxScore } from "@/content";
import type { User } from "@/lib/db";
import { getLevel, lessonXp } from "@/lib/gamification";
import { Avatar } from "@/components/Avatar";

export function ProgressBar({ value, className = "" }: { value: number; className?: string }) {
  return (
    <div className={`h-2 overflow-hidden rounded-full bg-zinc-100 ${className}`}>
      <div className="zk-fill h-full rounded-full bg-gradient-to-r from-[#ffad73] to-primary transition-all" style={{ width: `${Math.min(100, value * 100)}%` }} />
    </div>
  );
}

export function XpBar({ xp }: { xp: number }) {
  const level = getLevel(xp);
  return (
    <div>
      <div className="mb-2 flex justify-between text-sm">
        <span className="font-semibold text-zinc-900">
          {level.level}-daraja <span className="font-normal text-zinc-500">· {level.name}</span>
        </span>
        <span className="text-zinc-500">
          {level.current} / {level.needed} XP
        </span>
      </div>
      <ProgressBar value={level.progress} />
    </div>
  );
}

export function CourseCard({ course, done, draft = false }: { course: Course; done: number; draft?: boolean }) {
  const total = course.lessons.length;
  const totalXp = course.lessons.reduce((n, l) => n + (course.testXp ?? lessonXp(maxScore(l))), 0);
  const status = draft ? (
    <span className="badge badge-amber">Qoralama</span>
  ) : total > 0 && done === total ? (
      <span className="badge badge-green">Tugatildi</span>
    ) : done > 0 ? (
      <span className="badge badge-blue">Jarayonda</span>
    ) : (
      <span className="badge badge-gray">Boshlanmagan</span>
    );

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-20px_rgb(29_27_75/0.35)]">
      {/* Phones get a compact card (short band, 2-line description, stats in one row) so a shelf of courses isn't endless. */}
      <div className="relative flex items-start justify-between gap-3 bg-hero bg-[radial-gradient(16rem_9rem_at_100%_0%,rgb(255_106_19/0.45),transparent_70%)] px-4 py-3 sm:px-5 sm:pb-5 sm:pt-4">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#fff5eb] text-xl shadow-[0_3px_0_#ff6a13] transition group-hover:rotate-[-6deg] sm:h-12 sm:w-12 sm:text-2xl">
          {course.emoji}
        </span>
        {status}
      </div>
      <div className="flex flex-1 flex-col p-4 pt-3 sm:p-5 sm:pt-4">
      <h3 className="font-display text-lg font-bold text-zinc-900">{course.title}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-zinc-500 sm:line-clamp-none">{course.description}</p>
      <div className="my-3 border-t border-dashed border-zinc-300 sm:my-4" />
      <ul className="flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-zinc-700 sm:block sm:space-y-2 sm:text-[15px]">
        <li className="flex items-center gap-2.5">
          <BookOpen size={16} className="text-zinc-400" />
          {done} / {total} dars
        </li>
        <li className="flex items-center gap-2.5">
          <Zap size={16} className="text-zinc-400" />
          {totalXp} XP gacha{course.testXp ? ` · har test ${course.testXp} XP` : ""}
        </li>
        {course.daily && (
          <li className="flex items-center gap-2.5 font-semibold text-primary-text">📅 Har kuni bitta<span className="hidden sm:inline"> yangi dars</span></li>
        )}
        <li className="hidden items-center gap-2.5 sm:flex">
          <Award size={16} className="text-zinc-400" />
          Nishon: {course.badge.emoji} {course.badge.name}
        </li>
      </ul>
      <div className="h-3 sm:h-4" />
      <ProgressBar value={total ? done / total : 0} className="mt-auto" />
      <Link href={`/courses/${course.id}`} className="btn btn-primary mt-4 w-full">
        {done === 0 ? "Boshlash" : done === total ? "Ko'rish" : "Davom etish"}
      </Link>
      </div>
    </div>
  );
}

const GRADE_STYLE: Record<number, string> = {
  5: "bg-emerald-100 text-emerald-700",
  4: "bg-sky-100 text-sky-700",
  3: "bg-amber-100 text-amber-700",
  2: "bg-rose-100 text-rose-700",
  1: "bg-rose-100 text-rose-700",
};

/** A school grade 1–5 as a colored square. */
export function GradePill({ grade, title, size = "md" }: { grade: number; title?: string; size?: "sm" | "md" }) {
  return (
    <span
      title={title}
      className={`inline-flex items-center justify-center rounded-md font-bold ${GRADE_STYLE[grade] ?? "bg-zinc-100"} ${
        size === "sm" ? "h-7 w-7 text-sm" : "h-9 w-9 text-base"
      }`}
    >
      {grade}
    </span>
  );
}

const MEDALS = ["🥇", "🥈", "🥉"];

export function LeaderboardList({
  users,
  currentUserId,
  wears = {},
}: {
  users: User[];
  currentUserId: string;
  /** Wardrobe frames and name colours by user id. */
  wears?: Record<string, Wear>;
}) {
  if (users.length === 0) {
    return <p className="py-6 text-center text-sm text-zinc-500">Hali hech kim yo'q</p>;
  }
  return (
    <ol className="divide-y divide-zinc-200">
      {users.map((u, i) => {
        const me = u.id === currentUserId;
        return (
          <li key={u.id} className={`flex items-center gap-3 px-4 py-3 ${me ? "bg-primary-soft" : ""}`}>
            <span className="w-7 text-center text-sm font-semibold text-zinc-400">{MEDALS[i] ?? i + 1}</span>
            <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg ${frameClass(wears[u.id])}`}>
              <Avatar value={u.avatar} />
            </span>
            <Link href={`/students/${u.id}`} className="min-w-0 flex-1 truncate text-[15px] font-medium text-zinc-900 hover:underline">
              <span className={nameClass(wears[u.id])}>{u.full_name}</span>
              {me && <span className="ml-1.5 text-primary-text">(sen)</span>}
            </Link>
            <span className="hidden text-sm text-zinc-500 sm:inline">{getLevel(u.xp).level}-daraja</span>
            <span className="flex items-center gap-1 text-sm font-semibold text-zinc-900">
              <Zap size={14} className="text-amber-500" />
              {u.xp}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
