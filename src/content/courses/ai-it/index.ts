import type { Course } from "../../types";
import { month1 } from "./month1";
import { month2 } from "./month2";
import { month3 } from "./month3";
import { EXTRA_TESTS } from "./extra-tests";

/**
 * «AI va IT asoslari» — the 6-month methodology (12–17 yosh, 50-minute lessons).
 * One lesson = one class topic: the teacher picks it at roll call, and its test opens once the lesson
 * is finished. Months 4–6 are appended here when they are ready.
 */
export const aiItBasics: Course = {
  id: "ai-it-asoslari",
  title: "AI va IT asoslari",
  emoji: "🚀",
  description:
    "6 oylik dastur: ofis, AI, HTML va algoritmlar. Har darsdan keyin test.",
  gradient: "from-indigo-500 to-orange-500",
  badge: { name: "Zuko dasturchi", emoji: "🏆" },
  // Every topic test has 10 questions: the lesson's own plus EXTRA_TESTS. Passing a test gives 5 XP.
  lessons: [...month1, ...month2, ...month3].map((l) => ({ ...l, steps: [...l.steps, ...(EXTRA_TESTS[l.id] ?? [])] })),
  testXp: 5,
};
