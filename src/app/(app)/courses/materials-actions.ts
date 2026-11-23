"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { findLesson } from "@/lib/courses";
import { db } from "@/lib/db";
import { MATERIALS_BUCKET, MAX_MATERIAL_MB } from "@/lib/materials";

async function checkLesson(courseId: string, lessonId: string) {
  await requireTeacher();
  if (!(await findLesson(courseId, lessonId, true))) throw new Error("Dars topilmadi");
}

function safeName(name: string) {
  const dot = name.lastIndexOf(".");
  const ext = dot > 0 ? name.slice(dot + 1).toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 8) : "";
  const base = (dot > 0 ? name.slice(0, dot) : name)
    .normalize("NFD")
    .replace(/[^a-zA-Z0-9_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${base || "fayl"}${ext ? `.${ext}` : ""}`;
}

/** A one-time URL the teacher's browser uploads the file to, straight into Supabase Storage. */
export async function createMaterialUpload(courseId: string, lessonId: string, fileName: string, size: number) {
  await checkLesson(courseId, lessonId);
  if (size > MAX_MATERIAL_MB * 1024 * 1024) return { error: `Fayl ${MAX_MATERIAL_MB} MB dan katta bo'lmasin.` };
  const path = `${courseId}/${lessonId}/${randomUUID()}-${safeName(fileName)}`;
  const { data, error } = await db().storage.from(MATERIALS_BUCKET).createSignedUploadUrl(path);
  if (error || !data) {
    return {
      error: /not found/i.test(error?.message ?? "")
        ? "Storage'da «materials» bucket yo'q: supabase/schema.sql dagi bucket qatorini ishga tushiring."
        : `Yuklab bo'lmadi: ${error?.message}`,
    };
  }
  return { signedUrl: data.signedUrl, path };
}

/** Saves the uploaded file as a material of the lesson. */
export async function saveFileMaterial(
  courseId: string,
  lessonId: string,
  path: string,
  title: string,
  mime: string,
  size: number,
) {
  await checkLesson(courseId, lessonId);
  if (!path.startsWith(`${courseId}/${lessonId}/`) || path.includes("..")) throw new Error("Noto'g'ri fayl");
  const { error } = await db()
    .from("lesson_materials")
    .insert({
      course_id: courseId,
      lesson_id: lessonId,
      kind: "file",
      title: title.slice(0, 120) || "Fayl",
      path,
      mime: mime.slice(0, 100) || null,
      size: Math.round(size) || null,
    });
  if (error) return { error: error.message };
  revalidatePath(`/courses/${courseId}`);
  return {};
}

export async function addLinkMaterial(courseId: string, lessonId: string, title: string, url: string) {
  await checkLesson(courseId, lessonId);
  let parsed: URL;
  try {
    parsed = new URL(url.trim());
  } catch {
    return { error: "Havolani to'liq kiriting: https://..." };
  }
  if (!/^https?:$/.test(parsed.protocol)) return { error: "Faqat http/https havolalar." };
  const { error } = await db()
    .from("lesson_materials")
    .insert({
      course_id: courseId,
      lesson_id: lessonId,
      kind: "link",
      title: title.trim().slice(0, 120) || parsed.hostname,
      url: parsed.toString(),
    });
  if (error) return { error: error.message };
  revalidatePath(`/courses/${courseId}`);
  return {};
}

export async function deleteMaterial(id: string) {
  await requireTeacher();
  const { data } = await db().from("lesson_materials").select("course_id, path").eq("id", id).maybeSingle();
  if (!data) return;
  if (data.path) await db().storage.from(MATERIALS_BUCKET).remove([data.path as string]);
  await db().from("lesson_materials").delete().eq("id", id);
  revalidatePath(`/courses/${data.course_id}`);
}
