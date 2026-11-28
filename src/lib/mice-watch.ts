import { db } from "./db";
import { getEconomy } from "./economy";
import { todayString } from "./gamification";
import { pushToUsers } from "./notify";
import { TEST_FLAG } from "./test-students";

/** Mice a student got this month (lessons, homework, exchange, teacher) — refunds don't count. */
export async function miceEarnedThisMonth(userIds: string[]) {
  const month = todayString().slice(0, 7);
  const out = new Map<string, number>();
  if (userIds.length === 0) return out;
  const { data } = await db()
    .from("mouse_events")
    .select("user_id, amount, reason")
    .in("user_id", userIds)
    .gt("amount", 0)
    .gte("created_at", `${month}-01`);
  for (const e of data ?? []) {
    if (e.reason === "Xarid bekor qilindi") continue;
    out.set(e.user_id as string, (out.get(e.user_id as string) ?? 0) + (e.amount as number));
  }
  return out;
}

/**
 * Called after a student gains mice. The first time this month's total passes the teacher's limit,
 * the teacher gets a push notification (once a month per student, remembered as «warn:YYYY-MM»).
 */
export async function watchMonthlyMice(studentId: string) {
  try {
    const econ = await getEconomy();
    const earned = (await miceEarnedThisMonth([studentId])).get(studentId) ?? 0;
    if (earned <= econ.monthlyWarn) return;
    const flag = `warn:${todayString().slice(0, 7)}`;
    const { data: marks } = await db().from("achievements").select("badge_id").eq("user_id", studentId).in("badge_id", [flag, TEST_FLAG]);
    if ((marks ?? []).length) return; // already warned, or a trial account
    await db().from("achievements").insert({ user_id: studentId, badge_id: flag });
    const { data: s } = await db().from("users").select("full_name, class_id").eq("id", studentId).single();
    if (!s?.class_id) return;
    const { data: c } = await db().from("classes").select("teacher_id").eq("id", s.class_id).single();
    if (!c?.teacher_id) return;
    await pushToUsers([c.teacher_id as string], {
      title: "⚠️ Sichqon chegarasi",
      body: `${s.full_name} bu oy ${earned} 🐭 oldi (chegara ${econ.monthlyWarn}).`,
      url: "/teacher/shop/report",
    });
  } catch {
    // A warning must never break the action that gave the mice.
  }
}
