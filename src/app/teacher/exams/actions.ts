"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import { db, type ExamQuestion, type ExamRow } from "@/lib/db";
import { ownClass, ownRow, text } from "@/lib/guards";
import { fromLocalInput } from "@/lib/schedule";
import type { FormResult } from "@/components/Forms";

function examFields(form: FormData) {
  const title = text(form, "title", 120);
  const description = text(form, "description", 4000);
  const duration = Number(form.get("duration_min"));
  const opensRaw = String(form.get("opens_at") ?? "");
  const closesRaw = String(form.get("closes_at") ?? "");
  const opens = opensRaw ? fromLocalInput(opensRaw) : null;
  const closes = closesRaw ? fromLocalInput(closesRaw) : null;

  if (!title) return { error: "Imtihon nomini yozing." } as const;
  if (!(duration >= 1 && duration <= 300)) return { error: "Davomiylik 1–300 daqiqa bo'lsin." } as const;
  if ((opensRaw && !opens) || (closesRaw && !closes)) return { error: "Sana noto'g'ri." } as const;
  if (opens && closes && closes <= opens) return { error: "Tugash vaqti boshlanishdan keyin bo'lsin." } as const;
  return { values: { title, description, duration_min: duration, opens_at: opens, closes_at: closes } } as const;
}

export async function createExam(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const cls = await ownClass(teacher.id, String(form.get("class_id") ?? ""));
  const fields = examFields(form);
  if ("error" in fields) return { error: fields.error };

  const { data, error } = await db()
    .from("exams")
    .insert({ class_id: cls.id, ...fields.values })
    .select("id")
    .single();
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  redirect(`/teacher/exams/${data.id}`);
}

export async function updateExam(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const exam = await ownRow<ExamRow>("exams", String(form.get("exam_id") ?? ""), teacher.id);
  const fields = examFields(form);
  if ("error" in fields) return { error: fields.error };
  await db().from("exams").update(fields.values).eq("id", exam.id);
  revalidatePath(`/teacher/exams/${exam.id}`);
  return { ok: true };
}

function cleanQuestions(raw: unknown): ExamQuestion[] | string {
  if (!Array.isArray(raw)) return "Savollar noto'g'ri.";
  if (raw.length > 100) return "Ko'pi bilan 100 ta savol.";
  const out: ExamQuestion[] = [];
  for (const [i, q] of raw.entries()) {
    const question = String(q?.question ?? "").trim().slice(0, 1000);
    const options = (Array.isArray(q?.options) ? q.options : []).map((o: unknown) => String(o ?? "").trim().slice(0, 300));
    const correct = (Array.isArray(q?.correct) ? q.correct : [q?.correct]).map(Number).filter((n: number) => Number.isInteger(n));
    const n = i + 1;
    if (!question) return `${n}-savol matni bo'sh.`;
    if (options.length < 2 || options.length > 6) return `${n}-savolda 2–6 ta variant bo'lsin.`;
    if (options.some((o: string) => !o)) return `${n}-savolda bo'sh variant bor.`;
    const valid = [...new Set<number>(correct)].filter((c) => c >= 0 && c < options.length).sort();
    if (valid.length === 0) return `${n}-savolda to'g'ri javobni belgilang.`;
    out.push({ question, options, correct: valid.length === 1 ? valid[0] : valid });
  }
  return out;
}

export async function saveExamQuestions(examId: string, questions: unknown): Promise<FormResult> {
  const teacher = await requireTeacher();
  const exam = await ownRow<ExamRow>("exams", examId, teacher.id);
  const clean = cleanQuestions(questions);
  if (typeof clean === "string") return { error: clean };
  const { count } = await db().from("exam_attempts").select("user_id", { count: "exact", head: true }).eq("exam_id", exam.id);
  if ((count ?? 0) > 0 && clean.length !== exam.questions.length) {
    return { error: "O'quvchilar imtihonni boshlagan — savollar sonini o'zgartirib bo'lmaydi (matnni tuzatish mumkin)." };
  }
  await db().from("exams").update({ questions: clean }).eq("id", exam.id);
  revalidatePath(`/teacher/exams/${exam.id}`);
  return { ok: true };
}

export async function setExamPublished(examId: string, published: boolean) {
  const teacher = await requireTeacher();
  const exam = await ownRow<ExamRow>("exams", examId, teacher.id);
  if (published && exam.questions.length === 0) return;
  await db().from("exams").update({ published }).eq("id", exam.id);
  revalidatePath(`/teacher/exams/${exam.id}`);
  revalidatePath("/teacher/exams");
}

export async function deleteExam(examId: string) {
  const teacher = await requireTeacher();
  await ownRow<ExamRow>("exams", examId, teacher.id);
  await db().from("grades").delete().eq("source_id", examId);
  await db().from("exams").delete().eq("id", examId);
  revalidatePath("/teacher/exams");
  redirect("/teacher/exams");
}

/** Lets a student take the exam again (e.g. they were ill). Their grade for it is removed too. */
export async function resetAttempt(examId: string, userId: string) {
  const teacher = await requireTeacher();
  await ownRow<ExamRow>("exams", examId, teacher.id);
  await db().from("exam_attempts").delete().eq("exam_id", examId).eq("user_id", userId);
  await db().from("grades").delete().eq("source_id", examId).eq("user_id", userId);
  revalidatePath(`/teacher/exams/${examId}`);
}
