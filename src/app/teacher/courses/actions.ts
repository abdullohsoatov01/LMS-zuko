"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import type { Lesson, Step } from "@/content/types";
import { requireTeacher } from "@/lib/auth";
import { db, type CourseRow } from "@/lib/db";
import { text } from "@/lib/guards";
import type { FormResult } from "@/components/Forms";

async function ownCourse(teacherId: string, courseId: string) {
  const { data } = await db().from("courses").select("*").eq("id", courseId).eq("teacher_id", teacherId).maybeSingle();
  if (!data) throw new Error("Kurs topilmadi");
  return data as CourseRow;
}

function refresh(courseId?: string) {
  revalidatePath("/teacher/courses");
  revalidatePath("/courses");
  revalidatePath("/courses");
  revalidatePath("/courses");
  if (courseId) revalidatePath(`/teacher/courses/${courseId}`);
}

export async function createCourse(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const title = text(form, "title", 80);
  if (!title) return { error: "Kurs nomini yozing." };
  const id = `c-${randomBytes(4).toString("hex")}`;
  const { error } = await db()
    .from("courses")
    .insert({
      id,
      teacher_id: teacher.id,
      title,
      emoji: text(form, "emoji", 8) || "📘",
      description: text(form, "description", 300),
      badge_name: title,
    });
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  redirect(`/teacher/courses/${id}`);
}

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

/** Validates one step from the editor; returns the clean step or an error message. */
function cleanStep(s: Record<string, unknown>, where: string): Step | string {
  const explanation = str(s.explanation, 1000) || undefined;
  switch (s.type) {
    case "text": {
      const body = str(s.body, 10000);
      if (!body) return `${where}: matn bo'sh.`;
      return { type: "text", emoji: str(s.emoji, 8) || undefined, title: str(s.title, 120) || undefined, body };
    }
    case "quiz": {
      const question = str(s.question, 1000);
      const options = (Array.isArray(s.options) ? s.options : []).map((o) => str(o, 300));
      const correct = [...new Set((Array.isArray(s.correct) ? s.correct : [s.correct]).map(Number))]
        .filter((n) => Number.isInteger(n) && n >= 0 && n < options.length)
        .sort();
      if (!question) return `${where}: savol matni bo'sh.`;
      if (options.length < 2 || options.length > 6 || options.some((o) => !o)) return `${where}: 2–6 ta to'ldirilgan variant kerak.`;
      if (correct.length === 0) return `${where}: to'g'ri javobni belgilang.`;
      return { type: "quiz", question, options, correct: correct.length === 1 ? correct[0] : correct, explanation };
    }
    case "order": {
      const question = str(s.question, 1000);
      const items = (Array.isArray(s.items) ? s.items : []).map((o) => str(o, 300)).filter(Boolean);
      if (!question) return `${where}: savol matni bo'sh.`;
      if (items.length < 2 || items.length > 8) return `${where}: 2–8 ta element kerak.`;
      return { type: "order", question, items, explanation };
    }
    case "classify": {
      const question = str(s.question, 1000);
      const buckets = (Array.isArray(s.buckets) ? s.buckets : []).map((b, i) => ({
        id: `b${i}`,
        label: str((b as Record<string, unknown>)?.label, 60),
        emoji: str((b as Record<string, unknown>)?.emoji, 8) || "📦",
      }));
      const items = (Array.isArray(s.items) ? s.items : []).map((it) => ({
        text: str((it as Record<string, unknown>)?.text, 200),
        bucket: `b${Number((it as Record<string, unknown>)?.bucket)}`,
      }));
      if (!question) return `${where}: savol matni bo'sh.`;
      if (buckets.length < 2 || buckets.length > 4 || buckets.some((b) => !b.label)) return `${where}: 2–4 ta nomlangan guruh kerak.`;
      if (items.length < 2 || items.length > 12 || items.some((it) => !it.text)) return `${where}: 2–12 ta to'ldirilgan karta kerak.`;
      if (items.some((it) => !buckets.some((b) => b.id === it.bucket))) return `${where}: har bir karta uchun guruh tanlang.`;
      return { type: "classify", question, buckets, items, explanation };
    }
    case "code": {
      const step = {
        type: "code" as const,
        title: str(s.title, 120),
        task: str(s.task, 5000),
        starter: String(s.starter ?? "").slice(0, 5000),
        tests: String(s.tests ?? "").slice(0, 5000),
        solution: String(s.solution ?? "").slice(0, 5000),
        hint: str(s.hint, 1000) || undefined,
      };
      if (!step.title || !step.task) return `${where}: nom va topshiriq matni kerak.`;
      if (!step.tests.trim()) return `${where}: tekshiruv (assert) kodi kerak.`;
      if (!step.solution.trim()) return `${where}: to'g'ri yechim kodi kerak.`;
      return step;
    }
    default:
      return `${where}: noma'lum qadam turi.`;
  }
}

function cleanLessons(raw: unknown): Lesson[] | string {
  if (!Array.isArray(raw)) return "Darslar noto'g'ri.";
  if (raw.length > 50) return "Ko'pi bilan 50 ta dars.";
  const ids = new Set<string>();
  const lessons: Lesson[] = [];
  for (const [i, l] of raw.entries()) {
    const n = i + 1;
    let id = str(l?.id, 40).replace(/[^a-z0-9-]/gi, "");
    if (!id || ids.has(id)) id = `l-${randomBytes(4).toString("hex")}`;
    ids.add(id);
    const title = str(l?.title, 120);
    if (!title) return `${n}-dars: nomini yozing.`;
    const rawSteps = Array.isArray(l?.steps) ? l.steps : [];
    if (rawSteps.length === 0) return `${n}-dars: kamida bitta qadam qo'shing.`;
    if (rawSteps.length > 60) return `${n}-dars: ko'pi bilan 60 ta qadam.`;
    const steps: Step[] = [];
    for (const [j, s] of rawSteps.entries()) {
      const step = cleanStep(s ?? {}, `${n}-dars, ${j + 1}-qadam`);
      if (typeof step === "string") return step;
      steps.push(step);
    }
    lessons.push({ id, title, emoji: str(l?.emoji, 8) || "📗", description: str(l?.description, 300), steps });
  }
  return lessons;
}

export type CoursePayload = {
  title: string;
  emoji: string;
  description: string;
  badge_name: string;
  badge_emoji: string;
  lessons: unknown;
};

export async function saveCourse(courseId: string, payload: CoursePayload): Promise<FormResult> {
  const teacher = await requireTeacher();
  const course = await ownCourse(teacher.id, courseId);
  const title = str(payload?.title, 80);
  if (!title) return { error: "Kurs nomini yozing." };
  const lessons = cleanLessons(payload?.lessons);
  if (typeof lessons === "string") return { error: lessons };

  await db()
    .from("courses")
    .update({
      title,
      emoji: str(payload.emoji, 8) || "📘",
      description: str(payload.description, 300),
      badge_name: str(payload.badge_name, 60) || title,
      badge_emoji: str(payload.badge_emoji, 8) || "🏅",
      lessons,
      updated_at: new Date().toISOString(),
    })
    .eq("id", course.id);
  refresh(course.id);
  return { ok: true };
}

export async function setCoursePublished(courseId: string, published: boolean) {
  const teacher = await requireTeacher();
  const course = await ownCourse(teacher.id, courseId);
  if (published && (!Array.isArray(course.lessons) || course.lessons.length === 0)) return;
  await db().from("courses").update({ published }).eq("id", course.id);
  refresh(course.id);
}

export async function deleteCourse(courseId: string) {
  const teacher = await requireTeacher();
  const course = await ownCourse(teacher.id, courseId);
  await db().from("courses").delete().eq("id", course.id);
  await db().from("lesson_progress").delete().eq("course_id", course.id);
  refresh();
  redirect("/courses");
}
