"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { frameClass, nameClass, type Wear } from "@/lib/wardrobe-items";
import { Avatar } from "@/components/Avatar";

export type BoardStudent = {
  id: string;
  name: string;
  avatar: string;
  classId: string;
  group: string;
  frozen: boolean;
  wear: Wear;
  xp: number;
  wpm: number | null;
  accuracy: number | null;
  typingLessons: number;
  attendance: number | null;
  attended: number;
  lessonsTotal: number;
  tests: number;
  testAvg: number | null;
  streak: number;
  bestStreak: number;
  mice: number;
  strength: number;
  petStage: string;
};

type Board = {
  id: string;
  label: string;
  emoji: string;
  /** Sort key (higher is better); null = no result, listed at the end. */
  value: (s: BoardStudent) => number | null;
  main: (s: BoardStudent) => string;
  sub: (s: BoardStudent) => string;
  hint: string;
};

const fmt = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

const BOARDS: Board[] = [
  { id: "xp", label: "XP", emoji: "⚡", value: (s) => s.xp, main: (s) => `${fmt(s.xp)} XP`, sub: () => "", hint: "Testlar, darslar va faollik uchun to'plangan XP" },
  {
    id: "typing",
    label: "Tez yozish",
    emoji: "⌨️",
    value: (s) => s.wpm,
    main: (s) => (s.wpm === null ? "—" : `${s.wpm} so'z/daq`),
    sub: (s) => [s.accuracy !== null ? `${s.accuracy}% aniqlik` : "", s.typingLessons ? `${s.typingLessons} dars` : ""].filter(Boolean).join(" · "),
    hint: "Eng yaxshi test natijasi (aniqlik 85% dan yuqori)",
  },
  {
    id: "attendance",
    label: "Davomat",
    emoji: "📅",
    value: (s) => (s.attendance === null ? null : s.attendance * 1000 + s.attended),
    main: (s) => (s.attendance === null ? "—" : `${s.attendance}%`),
    sub: (s) => (s.lessonsTotal ? `${s.attended} / ${s.lessonsTotal} dars` : ""),
    hint: "Kelgan darslar ulushi (kechikkan ham kelgan hisoblanadi)",
  },
  {
    id: "tests",
    label: "Testlar",
    emoji: "📝",
    value: (s) => (s.tests ? s.tests * 1000 + (s.testAvg ?? 0) : null),
    main: (s) => `${s.tests} ta`,
    sub: (s) => (s.testAvg !== null ? `o'rtacha ${s.testAvg}%` : ""),
    hint: "Yechilgan mavzu testlari soni, teng bo'lsa — o'rtacha natija",
  },
  {
    id: "streak",
    label: "Seriya",
    emoji: "🔥",
    value: (s) => s.streak * 1000 + s.bestStreak,
    main: (s) => `${s.streak} kun`,
    sub: (s) => `rekord ${s.bestStreak}`,
    hint: "Ketma-ket kunlar (hozirgi), teng bo'lsa — rekord",
  },
  { id: "mice", label: "Sichqonlar", emoji: "🐭", value: (s) => s.mice, main: (s) => `${fmt(s.mice)} 🐭`, sub: () => "", hint: "Hozirgi sichqonlar" },
  {
    id: "zuko",
    label: "Zuko kuchi",
    emoji: "💪",
    value: (s) => (s.strength ? s.strength : null),
    main: (s) => `${s.strength} kuch`,
    sub: (s) => s.petStage,
    hint: "Garderobda Zukoni zalda mashq qildirish",
  },
];

const MEDAL = ["🥇", "🥈", "🥉"];

export function TeacherBoards({ rows, groups }: { rows: BoardStudent[]; groups: { id: string; name: string }[] }) {
  const [board, setBoard] = useState(BOARDS[0].id);
  const [groupId, setGroupId] = useState<string>("all");
  const b = BOARDS.find((x) => x.id === board)!;

  const ranked = useMemo(() => {
    const list = rows.filter((r) => groupId === "all" || r.classId === groupId);
    const withValue = list.filter((r) => b.value(r) !== null).sort((x, y) => (b.value(y) ?? 0) - (b.value(x) ?? 0) || x.name.localeCompare(y.name));
    const without = list.filter((r) => b.value(r) === null).sort((x, y) => x.name.localeCompare(y.name));
    return { withValue, without };
  }, [rows, groupId, b]);

  // Same value → same place.
  const places: number[] = [];
  ranked.withValue.forEach((r, i) => {
    places.push(i > 0 && b.value(r) === b.value(ranked.withValue[i - 1]) ? places[i - 1] : i + 1);
  });

  return (
    <div>
      <div className="mb-3 flex gap-2 overflow-x-auto pb-1">
        {BOARDS.map((x) => (
          <button
            key={x.id}
            type="button"
            onClick={() => setBoard(x.id)}
            className={`shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition ${
              board === x.id ? "border-primary bg-primary text-white" : "border-zinc-200 bg-surface text-zinc-700 hover:border-primary/40"
            }`}
          >
            {x.emoji} {x.label}
          </button>
        ))}
      </div>

      {groups.length > 1 && (
        <select value={groupId} onChange={(e) => setGroupId(e.target.value)} className="input mb-3 h-10 w-full sm:w-64">
          <option value="all">Hamma guruhlar</option>
          {groups.map((g) => (
            <option key={g.id} value={g.id}>
              {g.name}
            </option>
          ))}
        </select>
      )}
      <p className="mb-4 text-sm text-zinc-500">{b.hint}</p>

      {/* Podium */}
      {ranked.withValue.length >= 3 && (
        <div className="card mb-4 flex items-end justify-center gap-2 px-3 pt-6 sm:gap-4">
          {[1, 0, 2].map((i) => {
            const s = ranked.withValue[i];
            return (
              <Link key={s.id} href={`/teacher/students/${s.id}`} className="flex w-[30%] max-w-[9rem] flex-col items-center">
                <span className={`flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-2xl ${frameClass(s.wear)}`}><Avatar value={s.avatar} /></span>
                <span className={`mt-1.5 w-full truncate text-center text-sm font-semibold text-zinc-900 ${nameClass(s.wear)}`}>{s.name.split(" ")[0]}</span>
                <span className="text-xs font-semibold text-zinc-500">{b.main(s)}</span>
                <div
                  className={`mt-2 flex w-full items-start justify-center rounded-t-lg pt-2 text-2xl ${i === 0 ? "h-24 bg-primary text-white" : i === 1 ? "h-16 bg-primary-soft" : "h-12 bg-primary-soft"}`}
                >
                  {MEDAL[i]}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="card overflow-hidden">
        {ranked.withValue.length + ranked.without.length === 0 ? (
          <p className="p-6 text-center text-sm text-zinc-500">O'quvchilar yo'q.</p>
        ) : (
          <ol className="divide-y divide-zinc-100">
            {ranked.withValue.map((s, i) => (
              <li key={s.id}>
                <Link href={`/teacher/students/${s.id}`} className={`flex items-center gap-3 px-4 py-3 transition hover:bg-zinc-50 ${s.frozen ? "opacity-60" : ""}`}>
                  <span className="w-7 text-center text-sm font-bold text-zinc-400">{places[i] <= 3 ? MEDAL[places[i] - 1] : places[i]}</span>
                  <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg ${frameClass(s.wear)}`}><Avatar value={s.avatar} /></span>
                  <div className="min-w-0 flex-1">
                    <div className={`truncate text-[15px] font-medium text-zinc-900 ${nameClass(s.wear)}`}>{s.name}</div>
                    <div className="truncate text-xs text-zinc-500">
                      {s.group}
                      {b.sub(s) ? ` · ${b.sub(s)}` : ""}
                    </div>
                  </div>
                  <span className="shrink-0 font-display text-[15px] font-bold text-zinc-900">{b.main(s)}</span>
                </Link>
              </li>
            ))}
            {ranked.without.length > 0 && (
              <li className="bg-zinc-50 px-4 py-2 text-xs font-semibold text-zinc-500">Hali natija yo'q ({ranked.without.length})</li>
            )}
            {ranked.without.map((s) => (
              <li key={s.id}>
                <Link href={`/teacher/students/${s.id}`} className="flex items-center gap-3 px-4 py-2.5 text-zinc-500 transition hover:bg-zinc-50">
                  <span className="w-7 text-center text-sm">—</span>
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100"><Avatar value={s.avatar} /></span>
                  <span className="min-w-0 flex-1 truncate text-sm">{s.name}</span>
                  <span className="text-xs">{s.group}</span>
                </Link>
              </li>
            ))}
          </ol>
        )}
      </div>
    </div>
  );
}
