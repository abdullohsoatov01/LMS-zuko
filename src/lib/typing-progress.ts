import { db } from "./db";
import { LESSONS, starsFor } from "./typing-course";

/** Best stars and best speed per lesson, from the student's «lesson-N» rows in typing_results. */
export async function typingProgress(userId: string) {
  const { data } = await db().from("typing_results").select("lang, accuracy, wpm").eq("user_id", userId).like("lang", "lesson-%");
  const stars = new Map<number, number>();
  const best = new Map<number, number>();
  for (const r of (data ?? []) as { lang: string; accuracy: number; wpm: number }[]) {
    const id = Number(r.lang.slice(7));
    const lesson = LESSONS.find((l) => l.id === id);
    if (!lesson) continue;
    stars.set(id, Math.max(stars.get(id) ?? 0, starsFor(r.accuracy, lesson, r.wpm)));
    if (r.accuracy >= 85) best.set(id, Math.max(best.get(id) ?? 0, r.wpm));
  }
  return { stars, best };
}
