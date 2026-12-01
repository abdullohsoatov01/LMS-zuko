import { db } from "./db";
import { findCourse } from "./courses";
import { MEDIA_BUCKET, ensureMediaBucket } from "./attachments";
import { buildKit, kitPath, type LessonKit, type MethodPlan } from "./lesson-kit-rules";
import methodology from "@/content/courses/ai-it/methodology.json";

const PLANS = methodology as Record<string, MethodPlan>;

/** The ready kit (deep knowledge + slides) of a topic, or null if it hasn't been made yet. */
export async function getKit(lessonId: string): Promise<LessonKit | null> {
  const { data } = await db().storage.from(MEDIA_BUCKET).download(kitPath(lessonId));
  if (!data) return null;
  try {
    return JSON.parse(await data.text()) as LessonKit;
  } catch {
    return null;
  }
}

/** Makes (or remakes) the kit of a topic with the AI and keeps it. Takes ~30–70 s. */
export async function makeKit(courseId: string, lessonId: string): Promise<{ kit?: LessonKit; error?: string }> {
  if (!process.env.GROQ_API_KEY) return { error: "AI kaliti (GROQ_API_KEY) ulanmagan." };
  const course = await findCourse(courseId);
  const index = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  if (!course || index < 0) return { error: "Mavzu topilmadi." };
  const kit = await buildKit(process.env.GROQ_API_KEY, { lesson: course.lessons[index], no: index + 1, courseTitle: course.title, method: PLANS[lessonId] });
  if (!kit) return { error: "AI hozir javob bermadi. Birozdan keyin qayta urinib ko'ring." };
  await ensureMediaBucket();
  await db().storage.from(MEDIA_BUCKET).upload(kitPath(lessonId), JSON.stringify(kit), { upsert: true, contentType: "application/json" });
  return { kit };
}
