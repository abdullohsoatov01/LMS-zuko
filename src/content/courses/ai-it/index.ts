import type { Course } from "../../types";
import { month1 } from "./month1";
import { month2 } from "./month2";
import { month3 } from "./month3";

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
    "6 oylik dastur: raqamli savodxonlik, Word/Excel/PowerPoint, AI va prompt, HTML, algoritm va dasturlash mantig'i. Har darsdan keyin mavzu testi.",
  gradient: "from-indigo-500 to-orange-500",
  badge: { name: "Zukko dasturchi", emoji: "🏆" },
  lessons: [...month1, ...month2, ...month3],
};
