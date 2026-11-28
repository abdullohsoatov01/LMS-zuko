import { db } from "./db";
import { addDays, todayString } from "./gamification";
import { PET_ACTIONS } from "./pet-rules";

/**
 * Zuko's weekly quest: one task a week (Monday–Sunday, Tashkent), rotating, so there's a reason to come
 * back every day. The reward is a random wardrobe item the student doesn't own yet. A claim is
 * remembered as achievements «quest:<monday>».
 */

export type QuestKind = "feed" | "gym" | "tests" | "homework";

const QUESTS: Record<QuestKind, { title: string; emoji: string; target: number; unit: string; hint: string }> = {
  feed: { title: "Zukoni 3 xil kunda boqing", emoji: "🐭", target: 3, unit: "kun", hint: "Har kuni bir marta sichqon bering" },
  gym: { title: "Zuko bilan 3 marta zalga boring", emoji: "🏋️", target: 3, unit: "mashq", hint: "Avval boqing — och mushuk mashq qilmaydi" },
  tests: { title: "2 ta mavzu testini yeching", emoji: "📝", target: 2, unit: "test", hint: "Darsdan keyin ochilgan testlar" },
  homework: { title: "2 marta uyga vazifani bajaring", emoji: "🏠", target: 2, unit: "vazifa", hint: "Ustoz jurnalda ✓ qo'yadi" },
};
const ORDER: QuestKind[] = ["feed", "tests", "gym", "homework"];

/** Monday of the current week (Tashkent), "YYYY-MM-DD". */
export function weekStart(today = todayString()) {
  const dow = (new Date(`${today}T12:00:00Z`).getUTCDay() + 6) % 7; // 0 = Monday
  return addDays(today, -dow);
}

export function questOf(monday: string) {
  const weekNo = Math.floor(Date.parse(`${monday}T00:00:00Z`) / (7 * 86400e3));
  const kind = ORDER[((weekNo % ORDER.length) + ORDER.length) % ORDER.length];
  return { kind, ...QUESTS[kind] };
}

export type QuestState = ReturnType<typeof questOf> & { monday: string; ends: string; progress: number; done: boolean; claimed: boolean };

export async function getQuest(userId: string): Promise<QuestState> {
  const monday = weekStart();
  const q = questOf(monday);
  const from = `${monday}T00:00:00+05:00`;
  let progress = 0;
  if (q.kind === "feed" || q.kind === "gym") {
    const reasons = q.kind === "feed" ? [PET_ACTIONS.feed.reason, PET_ACTIONS.feast.reason] : [PET_ACTIONS.gym.reason, PET_ACTIONS["gym-hard"].reason];
    const { data } = await db().from("mouse_events").select("created_at").eq("user_id", userId).in("reason", reasons).gte("created_at", from);
    const rows = (data ?? []) as { created_at: string }[];
    progress = q.kind === "feed" ? new Set(rows.map((r) => todayString(r.created_at))).size : rows.length;
  } else if (q.kind === "tests") {
    const { count } = await db().from("lesson_progress").select("lesson_id", { count: "exact", head: true }).eq("user_id", userId).gte("completed_at", from);
    progress = count ?? 0;
  } else {
    const { count } = await db().from("attendance").select("date", { count: "exact", head: true }).eq("user_id", userId).eq("homework", "done").gte("date", monday);
    progress = count ?? 0;
  }
  const { data: claim } = await db().from("achievements").select("badge_id").eq("user_id", userId).eq("badge_id", `quest:${monday}`).maybeSingle();
  return { ...q, monday, ends: addDays(monday, 6), progress: Math.min(progress, q.target), done: progress >= q.target, claimed: Boolean(claim) };
}
