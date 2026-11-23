"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { ownClass, text } from "@/lib/guards";
import type { FormResult } from "@/components/Forms";

export async function addGrade(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const cls = await ownClass(teacher.id, String(form.get("class_id") ?? ""));
  const userId = String(form.get("user_id") ?? "");
  const grade = Number(form.get("grade"));
  const date = String(form.get("date") ?? "") || todayString();
  const title = text(form, "title", 120) || "Darsdagi baho";
  if (!(grade >= 1 && grade <= 5)) return { error: "Bahoni tanlang (1–5)." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date > todayString()) return { error: "Sana noto'g'ri." };

  const { data: student } = await db()
    .from("users")
    .select("id")
    .eq("id", userId)
    .eq("class_id", cls.id)
    .maybeSingle();
  if (!student) return { error: "O'quvchini tanlang." };

  const { error } = await db().from("grades").insert({ class_id: cls.id, user_id: userId, date, grade, kind: "class", title });
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  revalidatePath("/teacher/grades");
  return { ok: true };
}

export async function deleteGrade(id: string) {
  const teacher = await requireTeacher();
  const { data } = await db().from("grades").select("class_id").eq("id", id).maybeSingle();
  if (!data) return;
  await ownClass(teacher.id, data.class_id);
  await db().from("grades").delete().eq("id", id);
  revalidatePath("/teacher/grades");
}
