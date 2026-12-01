"use server";

import { requireTeacher } from "@/lib/auth";
import { lessonPrep, prepTargets, type LessonPrep } from "@/lib/lesson-prep";
import { getKit, makeKit } from "@/lib/lesson-kit";
import type { LessonKit } from "@/lib/lesson-kit-rules";

/** The AI lesson brief for one of the teacher's groups; another topic can be picked, `refresh` makes a new one. */
export async function getLessonPrep(classId: string, lessonId: string, refresh = false): Promise<{ prep?: LessonPrep; error?: string }> {
  const teacher = await requireTeacher();
  const target = (await prepTargets(teacher.id)).find((t) => t.classId === classId);
  if (!target) return { error: "Guruh topilmadi." };
  if (!target.options.some((o) => o.id === lessonId)) return { error: "Mavzu topilmadi." };
  return lessonPrep({ ...target, lessonId: String(lessonId) }, Boolean(refresh));
}

/** The topic's deep knowledge and slides (none yet → empty); `make` asks the AI to make or remake it. */
export async function getLessonKit(courseId: string, lessonId: string, make = false): Promise<{ kit?: LessonKit; error?: string }> {
  await requireTeacher();
  if (!make) return { kit: (await getKit(String(lessonId))) ?? undefined };
  return makeKit(String(courseId), String(lessonId));
}
