import { db } from "./db";
import { todayString } from "./gamification";
import { notifyParents } from "./notify";
import { nextMonth } from "./payments";
import { TEST_FLAG } from "./test-students";
import { monthStarText } from "./tg-messages";

/**
 * «Oy o'quvchisi»: in every group, the student with the most points in a month. Points = XP from topic tests
 * finished that month + XP for coming to lessons + 10 for each homework done. Trial accounts don't take part.
 * The winner is remembered as achievements «motm:YYYY-MM» (also what makes awarding idempotent).
 */

export type StarRow = { id: string; full_name: string; avatar: string; points: number };

export const prevMonth = (month: string) => {
  const [y, m] = month.split("-").map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, "0")}`;
};

/** Standings of one group for a month, best first. */
export async function monthStandings(classId: string, month: string): Promise<StarRow[]> {
  const { data: studentData } = await db().from("users").select("id, full_name, avatar").eq("class_id", classId).eq("role", "student").eq("status", "active");
  const students = (studentData ?? []) as { id: string; full_name: string; avatar: string }[];
  if (students.length === 0) return [];
  const ids = students.map((s) => s.id);
  const from = `${month}-01`;
  const to = `${nextMonth(month)}-01`;
  const [{ data: tests }, { data: att }, { data: flags }] = await Promise.all([
    db().from("lesson_progress").select("user_id, xp").in("user_id", ids).gte("completed_at", `${from}T00:00:00+05:00`).lt("completed_at", `${to}T00:00:00+05:00`),
    db().from("attendance").select("user_id, xp, homework").in("user_id", ids).gte("date", from).lt("date", to),
    db().from("achievements").select("user_id").in("user_id", ids).eq("badge_id", TEST_FLAG),
  ]);
  const test = new Set((flags ?? []).map((f) => f.user_id as string));
  const points = new Map<string, number>();
  const add = (id: string, n: number) => points.set(id, (points.get(id) ?? 0) + n);
  for (const t of tests ?? []) add(t.user_id as string, (t.xp as number) ?? 0);
  for (const a of att ?? []) add(a.user_id as string, ((a.xp as number) ?? 0) + (a.homework === "done" ? 10 : 0));
  return students
    .filter((s) => !test.has(s.id))
    .map((s) => ({ ...s, points: points.get(s.id) ?? 0 }))
    .sort((a, b) => b.points - a.points || a.full_name.localeCompare(b.full_name));
}

/** The awarded star of a group for a month (null if none yet). */
export async function monthStar(classId: string, month: string): Promise<{ id: string; full_name: string; avatar: string } | null> {
  const { data: students } = await db().from("users").select("id, full_name, avatar").eq("class_id", classId).eq("role", "student");
  const ids = (students ?? []).map((s) => s.id as string);
  if (ids.length === 0) return null;
  const { data } = await db().from("achievements").select("user_id").in("user_id", ids).eq("badge_id", `motm:${month}`).limit(1);
  const winner = data?.[0]?.user_id as string | undefined;
  return winner ? ((students ?? []).find((s) => s.id === winner) as { id: string; full_name: string; avatar: string }) : null;
}

/**
 * Awards last month's star in every group that doesn't have one yet and congratulates the parents.
 * Safe to call every day (the daily cron does).
 */
export async function awardLastMonthStars() {
  const month = prevMonth(todayString().slice(0, 7));
  const { data: classes } = await db().from("classes").select("id, name");
  const awarded: string[] = [];
  for (const c of classes ?? []) {
    if (await monthStar(c.id as string, month)) continue;
    const standings = await monthStandings(c.id as string, month);
    const top = standings[0];
    if (!top || top.points <= 0) continue;
    const { error } = await db().from("achievements").insert({ user_id: top.id, badge_id: `motm:${month}` });
    if (error) continue;
    awarded.push(`${c.name}: ${top.full_name}`);
    await notifyParents([{ userId: top.id, ...monthStarText(top.full_name, month, top.points, c.name as string) }]);
  }
  return { month, awarded };
}
