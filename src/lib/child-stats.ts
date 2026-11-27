import { db, type AttendanceStatus } from "./db";
import { getLevel, todayString } from "./gamification";

/** The little numbers that make a parent's message feel like progress: month, streaks, level, place. */
export type ChildStats = {
  monthPresent: number;
  monthLessons: number;
  /** Lessons in a row the child came to (the latest first). */
  presentStreak: number;
  /** Homework done in a row (the latest lessons the child came to). */
  homeworkStreak: number;
  xp: number;
  level: ReturnType<typeof getLevel>;
  mice: number;
  /** Place in the group by XP and the group size (null without a group). */
  rank: number | null;
  groupSize: number;
};

export async function childStats(userId: string): Promise<ChildStats | undefined> {
  try {
    const [{ data: me }, { data: att }] = await Promise.all([
      db().from("users").select("xp, mice, class_id").eq("id", userId).single(),
      db().from("attendance").select("date, status, homework").eq("user_id", userId).order("date", { ascending: false }).limit(120),
    ]);
    if (!me) return undefined;
    const rows = (att ?? []) as { date: string; status: AttendanceStatus; homework: string | null }[];
    const month = todayString().slice(0, 7);
    const inMonth = rows.filter((r) => r.date.startsWith(month));
    let presentStreak = 0;
    for (const r of rows) {
      if (r.status === "absent") break;
      presentStreak++;
    }
    let homeworkStreak = 0;
    for (const r of rows.filter((x) => x.status !== "absent")) {
      if (r.homework !== "done") break;
      homeworkStreak++;
    }
    let rank: number | null = null;
    let groupSize = 0;
    if (me.class_id) {
      const { data: mates } = await db().from("users").select("id, xp").eq("class_id", me.class_id).eq("role", "student").eq("status", "active");
      const list = (mates ?? []) as { id: string; xp: number }[];
      groupSize = list.length;
      rank = 1 + list.filter((m) => m.id !== userId && m.xp > (me.xp as number)).length;
    }
    return {
      monthPresent: inMonth.filter((r) => r.status !== "absent").length,
      monthLessons: inMonth.length,
      presentStreak,
      homeworkStreak,
      xp: me.xp as number,
      level: getLevel(me.xp as number),
      mice: (me.mice as number | null) ?? 0,
      rank,
      groupSize,
    };
  } catch {
    return undefined;
  }
}
