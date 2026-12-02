import Link from "next/link";
import { redirect } from "next/navigation";
import { Keyboard, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db, USER_COLUMNS, type User } from "@/lib/db";
import { getLevel } from "@/lib/gamification";
import { getTestStudentIds } from "@/lib/test-students";
import { getWears } from "@/lib/wardrobe";
import { frameClass, nameClass } from "@/lib/wardrobe-items";
import { PageHeader } from "@/components/AppShell";
import { Avatar } from "@/components/Avatar";

type Board = "xp" | "typing";
type Scope = "group" | "all";
type Row = { user: User; value: number; group: string };

// Podium columns in display order: 2nd, 1st, 3rd
const PODIUM = [
  { rank: 1, height: "h-20", medal: "🥈" },
  { rank: 0, height: "h-28", medal: "🥇" },
  { rank: 2, height: "h-14", medal: "🥉" },
];
const MEDALS = ["🥇", "🥈", "🥉"];
const SHOWN = 50;

/** Best typing speed per student: any run (speed test or typing lesson) with ≥ 85% accuracy. */
async function bestWpm(ids: string[]) {
  const best = new Map<string, number>();
  for (let i = 0; i < ids.length; i += 200) {
    const { data } = await db().from("typing_results").select("user_id, wpm").in("user_id", ids.slice(i, i + 200)).gte("accuracy", 85);
    for (const r of (data ?? []) as { user_id: string; wpm: number }[]) best.set(r.user_id, Math.max(best.get(r.user_id) ?? 0, Math.round(r.wpm)));
  }
  return best;
}

export default async function LeaderboardPage({ searchParams }: { searchParams: Promise<{ board?: string; scope?: string }> }) {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher/leaderboard");
  const sp = await searchParams;
  const board: Board = sp.board === "typing" ? "typing" : "xp";
  const scope: Scope = sp.scope === "all" || !user.class_id ? "all" : "group";

  let query = db().from("users").select(USER_COLUMNS).eq("role", "student").neq("status", "left");
  if (scope === "group") query = query.eq("class_id", user.class_id!);
  const [{ data: studentData }, { data: classData }] = await Promise.all([query, db().from("classes").select("id, name")]);
  let students = (studentData ?? []) as User[];
  // Trial accounts stay out of the whole-centre table (except for themselves).
  if (scope === "all") {
    const tests = await getTestStudentIds(students.map((s) => s.id));
    students = students.filter((s) => !tests.has(s.id) || s.id === user.id);
  }
  const groupName = new Map(((classData ?? []) as { id: string; name: string }[]).map((c) => [c.id, c.name]));

  const wpm = board === "typing" ? await bestWpm(students.map((s) => s.id)) : null;
  const rows: Row[] = students
    .map((s) => ({ user: s, value: wpm ? (wpm.get(s.id) ?? 0) : s.xp, group: (s.class_id && groupName.get(s.class_id)) || "" }))
    .filter((r) => board === "xp" || r.value > 0 || r.user.id === user.id)
    .sort((a, b) => b.value - a.value || a.user.full_name.localeCompare(b.user.full_name));
  const myIndex = rows.findIndex((r) => r.user.id === user.id);
  const me = myIndex >= 0 ? rows[myIndex] : null;
  const shown = rows.slice(0, SHOWN);
  const wears = Object.fromEntries(await getWears([...shown.map((r) => r.user.id), ...(me ? [me.user.id] : [])]));
  const top = rows.slice(0, 3);

  const unit = board === "typing" ? "so'z/daq" : "XP";
  const href = (b: Board, s: Scope) => `/leaderboard?board=${b}&scope=${s}`;
  const ahead = myIndex > 0 ? rows[myIndex - 1] : null;

  const tab = (active: boolean) =>
    `flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-sm font-semibold transition ${active ? "bg-primary text-white shadow-sm" : "text-zinc-600 hover:bg-zinc-100"}`;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Reyting" mascot="cool" subtitle={scope === "all" ? `Butun markaz · ${rows.length} ta o'quvchi` : `${groupName.get(user.class_id ?? "") ?? "Guruh"} · ${rows.length} ta o'quvchi`} />

      {/* What and among whom */}
      <div className="card mb-3 space-y-2 p-2">
        <div className="flex gap-1">
          <Link href={href("xp", scope)} className={tab(board === "xp")}>
            <Zap size={16} /> XP
          </Link>
          <Link href={href("typing", scope)} className={tab(board === "typing")}>
            <Keyboard size={16} /> Tez yozish
          </Link>
        </div>
        {user.class_id && (
          <div className="flex gap-1 rounded-xl bg-zinc-50 p-1">
            <Link href={href(board, "group")} className={tab(scope === "group")}>👥 Guruhim</Link>
            <Link href={href(board, "all")} className={tab(scope === "all")}>🌍 Hamma guruhlar</Link>
          </div>
        )}
      </div>

      {/* My place */}
      {me && (
        <div className="card mb-4 flex items-center gap-3 border-primary/30 bg-primary-soft px-4 py-3">
          <span className="font-display text-3xl font-bold text-primary-text">{myIndex + 1}</span>
          <div className="min-w-0 flex-1 text-sm">
            <p className="font-semibold text-zinc-900">
              Sen {myIndex + 1}-o'rindasan <span className="font-normal text-zinc-500">/ {rows.length}</span>
            </p>
            <p className="truncate text-zinc-600">
              {myIndex === 0
                ? "Sen birinchisan! 🏆"
                : ahead
                  ? `${ahead.user.full_name.split(" ")[0]}ni quvib o'tish uchun yana ${ahead.value - me.value + 1} ${unit}`
                  : ""}
            </p>
          </div>
          <span className="shrink-0 font-display text-lg font-bold text-zinc-900">
            {me.value} <span className="text-xs font-semibold text-zinc-500">{unit}</span>
          </span>
        </div>
      )}

      {top.length >= 3 && (
        <div className="card mb-4 flex items-end justify-center gap-3 px-4 pt-6">
          {PODIUM.map(({ rank, height, medal }) => {
            const r = top[rank];
            return (
              <Link key={r.user.id} href={`/students/${r.user.id}`} className="flex w-28 flex-col items-center">
                <span className={`flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-2xl ${frameClass(wears[r.user.id])}`}>
                  <Avatar value={r.user.avatar} />
                </span>
                <span className={`mt-1.5 w-full truncate text-center text-sm font-semibold text-zinc-900 ${nameClass(wears[r.user.id])}`}>
                  {r.user.full_name.split(" ")[0]}
                </span>
                <span className="text-sm text-zinc-500">
                  {r.value} {board === "typing" ? "so'z" : "XP"}
                </span>
                {scope === "all" && <span className="w-full truncate text-center text-[11px] text-zinc-400">{r.group}</span>}
                <div className={`mt-2 flex w-full items-start justify-center rounded-t-lg pt-2 text-2xl ${height} ${rank === 0 ? "bg-primary text-white" : "bg-primary-soft"}`}>{medal}</div>
              </Link>
            );
          })}
        </div>
      )}

      <div className="card overflow-hidden">
        {rows.length === 0 ? (
          <p className="py-6 text-center text-sm text-zinc-500">{board === "typing" ? "Hali hech kim tez yozish testini topshirmagan ⌨️" : "Hali hech kim yo'q"}</p>
        ) : (
          <ol className="divide-y divide-zinc-200">
            {[...shown, ...(me && myIndex >= SHOWN ? [me] : [])].map((r) => {
              const i = rows.indexOf(r);
              const mine = r.user.id === user.id;
              return (
                <li key={r.user.id} className={`flex items-center gap-3 px-4 py-3 ${mine ? "bg-primary-soft" : ""} ${i >= SHOWN ? "border-t-4 border-dashed border-zinc-200" : ""}`}>
                  <span className="w-7 text-center text-sm font-semibold text-zinc-400">{MEDALS[i] ?? i + 1}</span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-zinc-100 text-lg ${frameClass(wears[r.user.id])}`}>
                    <Avatar value={r.user.avatar} />
                  </span>
                  <Link href={`/students/${r.user.id}`} className="min-w-0 flex-1 hover:underline">
                    <span className={`block truncate text-[15px] font-medium text-zinc-900 ${nameClass(wears[r.user.id])}`}>
                      {r.user.full_name}
                      {mine && <span className="ml-1.5 text-primary-text">(sen)</span>}
                    </span>
                    {scope === "all" && r.group && <span className="block truncate text-xs text-zinc-500">👥 {r.group}</span>}
                  </Link>
                  {board === "xp" && <span className="hidden text-sm text-zinc-500 sm:inline">{getLevel(r.user.xp).level}-daraja</span>}
                  <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-zinc-900">
                    {board === "typing" ? <Keyboard size={14} className="text-sky-500" /> : <Zap size={14} className="text-amber-500" />}
                    {r.value}
                    {board === "typing" && <span className="text-xs font-normal text-zinc-500">so'z/daq</span>}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </div>
      <p className="mt-4 text-center text-sm text-zinc-500">
        {board === "typing" ? "Eng yaxshi tezlik · kamida 85% aniqlik bilan · «Tez yozish» bo'limida oshir ⌨️" : "To'g'ri javob +10 XP · dars +20 XP"}
      </p>
    </div>
  );
}
