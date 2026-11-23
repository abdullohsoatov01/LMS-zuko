"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { db, type AnnouncementRow } from "@/lib/db";
import { ownClass, ownRow, text } from "@/lib/guards";
import { getTeacherClasses } from "@/lib/queries";
import { escapeTg, notifyParents, pushToClasses } from "@/lib/notify";
import type { FormResult } from "@/components/Forms";

function refresh() {
  revalidatePath("/teacher/announcements");
  revalidatePath("/dashboard");
}

export async function createAnnouncement(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const classId = String(form.get("class_id") ?? "");
  const title = text(form, "title", 120);
  const body = text(form, "body", 4000);
  if (!title) return { error: "Sarlavhani yozing." };

  const targets =
    classId === "all" ? (await getTeacherClasses(teacher.id)).map((c) => c.id) : [(await ownClass(teacher.id, classId)).id];
  if (targets.length === 0) return { error: "Avval guruh yarating." };

  const pinned = form.get("pinned") === "on";
  const { error } = await db()
    .from("announcements")
    .insert(targets.map((class_id) => ({ class_id, title, body, pinned })));
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };

  await pushToClasses(targets, { title: `📢 ${title}`, body: body.slice(0, 140) || "Yangi e'lon", url: "/dashboard" });
  if (form.get("notify_parents") === "on") {
    const { data: students } = await db().from("users").select("id").in("class_id", targets).eq("status", "active");
    const message = `📢 <b>${escapeTg(title)}</b>${body ? `\n\n${escapeTg(body.slice(0, 3500))}` : ""}`;
    await notifyParents((students ?? []).map((s) => ({ userId: s.id as string, text: message })));
  }
  refresh();
  return { ok: true };
}

export async function togglePin(id: string) {
  const teacher = await requireTeacher();
  const row = await ownRow<AnnouncementRow>("announcements", id, teacher.id);
  await db().from("announcements").update({ pinned: !row.pinned }).eq("id", id);
  refresh();
}

export async function deleteAnnouncement(id: string) {
  const teacher = await requireTeacher();
  await ownRow<AnnouncementRow>("announcements", id, teacher.id);
  await db().from("announcements").delete().eq("id", id);
  refresh();
}
