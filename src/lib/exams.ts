import { db, type ExamAttemptRow, type ExamQuestion, type ExamRow } from "./db";
import { percentToGrade, todayString } from "./gamification";
import { addXp, awardBadges, setSourceGrade } from "./queries";

/** Seconds of slack for network delay when the timer runs out. */
const GRACE_MS = 15_000;
export const EXAM_XP_PER_CORRECT = 5;

/** When the attempt must end: start + duration, but never after the exam closes. */
export function attemptDeadline(exam: Pick<ExamRow, "duration_min" | "closes_at">, attempt: Pick<ExamAttemptRow, "started_at">) {
  const byDuration = new Date(attempt.started_at).getTime() + exam.duration_min * 60_000;
  const byClose = exam.closes_at ? new Date(exam.closes_at).getTime() : Infinity;
  return Math.min(byDuration, byClose);
}

export function isOverdue(deadline: number) {
  return Date.now() > deadline + GRACE_MS;
}

export function isCorrect(question: ExamQuestion, picked: number[] | undefined) {
  const correct = Array.isArray(question.correct) ? question.correct : [question.correct];
  const chosen = [...new Set(picked ?? [])];
  return chosen.length === correct.length && chosen.every((c) => correct.includes(c));
}

export type ExamAvailability = "upcoming" | "open" | "closed";

export function availability(exam: Pick<ExamRow, "opens_at" | "closes_at">): ExamAvailability {
  const now = new Date().toISOString();
  if (exam.opens_at && exam.opens_at > now) return "upcoming";
  if (exam.closes_at && exam.closes_at <= now) return "closed";
  return "open";
}

/** Scores an unfinished attempt, writes the grade to the journal and pays XP. Idempotent. */
export async function finalizeAttempt(exam: ExamRow, attempt: ExamAttemptRow) {
  if (attempt.finished_at) return attempt;
  const max = exam.questions.length;
  const score = exam.questions.filter((q, i) => isCorrect(q, attempt.answers?.[i])).length;
  const grade = percentToGrade(max ? (score / max) * 100 : 0);

  const { data } = await db()
    .from("exam_attempts")
    .update({ finished_at: new Date().toISOString(), score, max_score: max, grade })
    .eq("exam_id", exam.id)
    .eq("user_id", attempt.user_id)
    .is("finished_at", null)
    .select("*")
    .maybeSingle();
  // Another request finished it first.
  if (!data) return attempt;

  await setSourceGrade({
    class_id: exam.class_id,
    user_id: attempt.user_id,
    date: todayString(),
    grade,
    kind: "exam",
    title: exam.title,
    source_id: exam.id,
  });
  await addXp(attempt.user_id, score * EXAM_XP_PER_CORRECT);
  if (grade === 5) await awardBadges(attempt.user_id, ["exam-5"]);
  return data as ExamAttemptRow;
}
