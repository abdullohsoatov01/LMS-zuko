"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { addXp } from "@/lib/queries";
import { LESSONS, LESSON_XP, lessonTag, starsFor } from "@/lib/typing-course";
import { typingProgress } from "@/lib/typing-progress";

export type LessonSave = { stars: number; xp: number; passed: boolean; record: boolean; error?: string };

/** Saves one finished lesson run. The first time a lesson is passed gives XP; a new personal best is flagged. */
export async function saveLessonResult(input: { lessonId: number; wpm: number; accuracy: number; seconds: number }): Promise<LessonSave> {
  const user = await requireUser();
  const lesson = LESSONS.find((l) => l.id === Number(input.lessonId));
  const wpm = Math.round(Number(input.wpm));
  const accuracy = Math.round(Number(input.accuracy));
  const seconds = Math.round(Number(input.seconds));
  if (!lesson || !Number.isFinite(wpm) || wpm < 0 || wpm > 220 || accuracy < 0 || accuracy > 100 || seconds < 3 || seconds > 3600) {
    return { stars: 0, xp: 0, passed: false, record: false, error: "bad" };
  }
  const before = await typingProgress(user.id);
  const { error } = await db().from("typing_results").insert({ user_id: user.id, wpm, raw: wpm, accuracy, duration: seconds, lang: lessonTag(lesson.id) });
  if (error) return { stars: 0, xp: 0, passed: false, record: false, error: error.message };

  const stars = starsFor(accuracy, lesson, wpm);
  const passed = stars > 0;
  let xp = 0;
  if (passed && !(before.stars.get(lesson.id) ?? 0) && user.role === "student") {
    xp = LESSON_XP;
    await addXp(user.id, xp);
  }
  const prevBest = before.best.get(lesson.id) ?? 0;
  revalidatePath("/typing");
  return { stars, xp, passed, record: accuracy >= 85 && prevBest > 0 && wpm > prevBest };
}
