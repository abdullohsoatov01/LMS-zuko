import { db, type ClassRow } from "./db";

/** The teacher's own group, or throws. */
export async function ownClass(teacherId: string, classId: string) {
  const { data } = await db().from("classes").select("*").eq("id", classId).eq("teacher_id", teacherId).maybeSingle();
  if (!data) throw new Error("Guruh topilmadi");
  return data as ClassRow;
}

/** A row of a class-owned table (assignments, exams, announcements) that belongs to one of the teacher's groups. */
export async function ownRow<T extends { class_id: string }>(
  table: "assignments" | "exams" | "announcements",
  id: string,
  teacherId: string,
) {
  const { data } = await db().from(table).select("*").eq("id", id).maybeSingle();
  if (!data) throw new Error("Topilmadi");
  await ownClass(teacherId, (data as T).class_id);
  return data as T;
}

/** "" → null, otherwise the trimmed text cut to max length. */
export function text(form: FormData, name: string, max: number) {
  return String(form.get(name) ?? "")
    .trim()
    .slice(0, max);
}
