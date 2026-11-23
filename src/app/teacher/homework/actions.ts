"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import { db, type AssignmentRow } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { ownClass, ownRow, text } from "@/lib/guards";
import { setSourceGrade } from "@/lib/queries";
import { fromLocalInput } from "@/lib/schedule";
import type { FormResult } from "@/components/Forms";

export async function createAssignment(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const cls = await ownClass(teacher.id, String(form.get("class_id") ?? ""));
  const title = text(form, "title", 120);
  const description = text(form, "description", 8000);
  const dueRaw = String(form.get("due_at") ?? "");
  if (!title) return { error: "Vazifa nomini yozing." };
  const due = dueRaw ? fromLocalInput(dueRaw) : null;
  if (dueRaw && !due) return { error: "Muddat noto'g'ri." };

  const { error } = await db().from("assignments").insert({ class_id: cls.id, title, description, due_at: due });
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  revalidatePath("/teacher/homework");
  return { ok: true };
}

export async function deleteAssignment(id: string) {
  const teacher = await requireTeacher();
  await ownRow<AssignmentRow>("assignments", id, teacher.id);
  await db().from("grades").delete().eq("source_id", id);
  await db().from("assignments").delete().eq("id", id);
  revalidatePath("/teacher/homework");
  redirect("/teacher/homework");
}

export async function gradeSubmission(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const assignment = await ownRow<AssignmentRow>("assignments", String(form.get("assignment_id") ?? ""), teacher.id);
  const userId = String(form.get("user_id") ?? "");
  const grade = Number(form.get("grade"));
  if (!(grade >= 1 && grade <= 5)) return { error: "Bahoni tanlang (1–5)." };
  const feedback = text(form, "feedback", 2000) || null;

  const { data: sub } = await db()
    .from("submissions")
    .select("user_id")
    .eq("assignment_id", assignment.id)
    .eq("user_id", userId)
    .maybeSingle();
  if (!sub) return { error: "O'quvchi hali javob yubormagan." };

  await db()
    .from("submissions")
    .update({ grade, feedback, graded_at: new Date().toISOString() })
    .eq("assignment_id", assignment.id)
    .eq("user_id", userId);
  await setSourceGrade({
    class_id: assignment.class_id,
    user_id: userId,
    date: todayString(),
    grade,
    kind: "homework",
    title: assignment.title,
    source_id: assignment.id,
  });
  revalidatePath(`/teacher/homework/${assignment.id}`);
  return { ok: true };
}
