import type { Course, Lesson } from "./types";
import { isInteractive } from "./types";
import { aiBasics } from "./courses/ai-asoslari";
import { promptEngineering } from "./courses/prompt-muhandisligi";
import { aiItBasics } from "./courses/ai-it";
import { computerSecrets } from "./courses/daily/kompyuter-sirlari";
import { cyberHero } from "./courses/daily/kiber-qahramon";
import { logicPuzzles } from "./courses/daily/mantiq";
import { itCareers } from "./courses/daily/it-kasblar";
import { designSecrets } from "./courses/daily/dizayn";
import { itEnglish } from "./courses/daily/it-inglizcha";
import { computerLiteracy } from "./courses/daily/kompyuter-savodxonligi";

// Daily self-study courses need no coding: computers, safety, logic, careers, design and IT English.
export const COURSES: Course[] = [
  aiItBasics,
  computerLiteracy,
  computerSecrets,
  cyberHero,
  logicPuzzles,
  designSecrets,
  itCareers,
  itEnglish,
  aiBasics,
  promptEngineering,
];

export function getCourse(courseId: string) {
  return COURSES.find((c) => c.id === courseId);
}

export function getLesson(courseId: string, lessonId: string) {
  const course = getCourse(courseId);
  const index = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  if (!course || index < 0) return null;
  return { course, lesson: course.lessons[index], index };
}

export function maxScore(lesson: Lesson) {
  return lesson.steps.filter(isInteractive).length;
}

export function hasCode(lesson: Lesson) {
  return lesson.steps.some((s) => s.type === "code");
}
