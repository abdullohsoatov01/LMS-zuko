"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import { db, type AttendanceStatus, type ClassRow, type ClassSessionRow, type StudentEventKind } from "@/lib/db";
import { findLesson, getCourses } from "@/lib/courses";
import { notifyParents, pushToClasses } from "@/lib/notify";
import * as tg from "@/lib/tg-messages";
import { childStats } from "@/lib/child-stats";
import { telegramBotUsername } from "@/lib/telegram";
import { ATTENDANCE_XP, HOMEWORK_XP, todayString } from "@/lib/gamification";
import { getEconomy } from "@/lib/economy";
import { watchMonthlyMice } from "@/lib/mice-watch";
import { DEFAULT_PASSWORD, normalizePhone, phoneLogin } from "@/lib/credentials";
import { encryptPassword, hashPassword } from "@/lib/session";
import { TEST_FLAG } from "@/lib/test-students";
import { attendanceElsewhere, extraClassIds, extraMembers, isExtraMember } from "@/lib/extra-groups";

export type NewStudent = { full_name: string; username: string; password: string };
export type StudentFormValues = {
  first_name: string;
  last_name: string;
  parent_phone: string;
  phone: string;
  age: string;
};
export type ActionState =
  | { error?: string; ok?: boolean; created?: NewStudent; values?: StudentFormValues }
  | undefined;

async function ownClass(teacherId: string, classId: string) {
  const { data } = await db().from("classes").select("*").eq("id", classId).eq("teacher_id", teacherId).maybeSingle();
  if (!data) throw new Error("Guruh topilmadi");
  return data as ClassRow;
}

async function ownStudent(teacherId: string, studentId: string) {
  const { data } = await db()
    .from("users")
    .select("id, class_id")
    .eq("id", studentId)
    .eq("role", "student")
    .maybeSingle();
  if (!data?.class_id) throw new Error("O'quvchi topilmadi");
  await ownClass(teacherId, data.class_id);
  return data;
}

/** Reads the group form shared by "new group" and the group's settings tab. */
function parseGroup(form: FormData): { error: string } | { row: Record<string, unknown> } {
  const name = String(form.get("name") ?? "").trim();
  if (name.length < 1 || name.length > 60) return { error: "Guruh nomini yozing (60 belgigacha)." };
  const days = [...new Set(form.getAll("days").map(Number))].filter((d) => d >= 1 && d <= 7).sort();
  if (days.length === 0) return { error: "Dars kunlarini tanlang." };
  const startTime = String(form.get("start_time") ?? "").trim();
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(startTime)) return { error: "Dars boshlanish vaqtini kiriting (masalan 14:00)." };
  const duration = Number(form.get("duration_min"));
  const room = String(form.get("room") ?? "").trim().slice(0, 40);
  const courseId = String(form.get("course_id") ?? "").trim().slice(0, 80);
  const startDate = String(form.get("start_date") ?? "").trim();
  if (startDate && !DATE_RE.test(startDate)) return { error: "Boshlanish sanasi noto'g'ri." };
  const fee = Number(String(form.get("monthly_fee") ?? "").replace(/\D/g, "") || 0);
  if (fee > 100_000_000) return { error: "Oylik to'lov juda katta." };
  // Charging starts from the chosen month; when a fee is first entered it defaults to this month.
  const billingStart = String(form.get("billing_start") ?? "").trim();
  if (billingStart && !/^\d{4}-(0[1-9]|1[0-2])$/.test(billingStart)) return { error: "To'lov boshlanadigan oy noto'g'ri." };
  return {
    row: {
      name,
      days,
      start_time: startTime,
      duration_min: duration >= 15 && duration <= 300 ? duration : 90,
      room: room || null,
      course_id: courseId || null,
      start_date: startDate || null,
      monthly_fee: fee,
      billing_start: billingStart || (fee > 0 ? todayString().slice(0, 7) : null),
    },
  };
}

export async function createClass(_: ActionState, form: FormData): Promise<ActionState> {
  const teacher = await requireTeacher();
  const parsed = parseGroup(form);
  if ("error" in parsed) return { error: parsed.error };
  const { data, error } = await db()
    .from("classes")
    .insert({ ...parsed.row, teacher_id: teacher.id })
    .select("id")
    .single();
  if (error) return { error: isMissingColumn(error) ? MISSING_COLUMN : error.message };
  revalidatePath("/teacher");
  redirect(`/teacher/groups/${data.id}/new`);
}

export async function deleteClass(classId: string) {
  const teacher = await requireTeacher();
  await ownClass(teacher.id, classId);
  // Students of the class are removed by the foreign key cascade.
  await db().from("classes").delete().eq("id", classId);
  revalidatePath("/teacher");
  redirect("/teacher");
}

const MISSING_COLUMN = "Bazaga yangi ustunlar qo'shilmagan: supabase/schema.sql faylini Supabase SQL Editor'da qayta ishga tushiring.";

/** Postgres "undefined column" / PostgREST "column not in schema cache". */
function isMissingColumn(error: { code?: string } | null) {
  return error?.code === "42703" || error?.code === "PGRST204";
}

/**
 * Adds a student to a group. The login is the student's own phone number, or the parent's when the
 * student has none (9 digits, without +998); every student starts with the password 1234.
 * Siblings sharing a parent's phone get "901234567-2", "-3"…
 */
export async function addStudent(_: ActionState, form: FormData): Promise<ActionState> {
  const teacher = await requireTeacher();
  const classId = String(form.get("class_id") ?? "");
  await ownClass(teacher.id, classId);

  const field = (name: string) => String(form.get(name) ?? "").trim();
  const values = {
    first_name: field("first_name"),
    last_name: field("last_name"),
    parent_phone: field("parent_phone"),
    phone: field("phone"),
    age: field("age"),
  };
  const result = await insertStudent(classId, values);
  if ("error" in result) return { error: result.error, values };
  revalidatePath(`/teacher/groups/${classId}`);
  return { created: result.created };
}

/** Validates and saves one student. Shared by the add form and the Excel import. */
async function insertStudent(
  classId: string,
  values: StudentFormValues,
): Promise<{ error: string } | { created: NewStudent }> {
  const fail = (error: string) => ({ error });
  if (!values.first_name || !values.last_name) return fail("Ism va familiyani kiriting.");
  if (values.first_name.length > 40 || values.last_name.length > 40) return fail("Ism yoki familiya juda uzun.");

  const parentPhone = normalizePhone(values.parent_phone);
  const phone = normalizePhone(values.phone);
  if (parentPhone === false || phone === false) return fail("Telefon raqami 9 ta raqamdan iborat bo'lsin: 90 123 45 67");
  if (!phone && !parentPhone) {
    return fail("Kamida bitta telefon raqamini kiriting: o'quvchining o'zi yoki ota-onasiniki. Login shu raqam bo'ladi.");
  }

  let birthYear: number | null = null;
  if (values.age) {
    const age = Number(values.age);
    if (!Number.isInteger(age) || age < 5 || age > 70) return fail("Yoshni 5 dan 70 gacha son bilan yozing.");
    birthYear = new Date().getFullYear() - age;
  }

  const base = phoneLogin((phone || parentPhone) as string);
  const { data: similar } = await db().from("users").select("username").like("username", `${base}%`);
  const taken = new Set((similar ?? []).map((u) => u.username as string));
  let username = base;
  for (let n = 2; taken.has(username); n++) username = `${base}-${n}`;

  const password = DEFAULT_PASSWORD;
  const fullName = `${values.first_name} ${values.last_name}`;
  const { data, error } = await db()
    .from("users")
    .insert({
      role: "student",
      username,
      full_name: fullName,
      phone,
      parent_phone: parentPhone,
      birth_year: birthYear,
      class_id: classId,
      password_hash: hashPassword(password),
      password_enc: encryptPassword(password),
      parent_token: randomBytes(18).toString("base64url"),
    })
    .select("id")
    .single();
  if (error) {
    if (isMissingColumn(error)) return fail(MISSING_COLUMN);
    return fail(error.code === "23505" ? "Bu login band, qaytadan urinib ko'ring." : "Saqlab bo'lmadi: " + error.message);
  }
  await logEvent({ user_id: data.id, kind: "joined", to_class: classId });
  return { created: { full_name: fullName, username, password } };
}

export type ImportRow = StudentFormValues;
export type ImportResult = { row: number; name: string; username?: string; error?: string }[];

/** Adds many students at once (from an Excel sheet). Each row is saved or reported on its own. */
export async function importStudents(classId: string, rows: ImportRow[]): Promise<ImportResult> {
  const teacher = await requireTeacher();
  await ownClass(teacher.id, classId);
  const results: ImportResult = [];
  for (const [i, raw] of rows.slice(0, 300).entries()) {
    const values = Object.fromEntries(
      Object.entries(raw).map(([k, v]) => [k, String(v ?? "").trim().slice(0, 60)]),
    ) as StudentFormValues;
    const r = await insertStudent(classId, values);
    const name = `${values.first_name} ${values.last_name}`.trim() || "—";
    results.push("error" in r ? { row: i + 1, name, error: r.error } : { row: i + 1, name, username: r.created.username });
  }
  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/teacher");
  return results;
}

/** Puts the student's password back to the common 1234. */
export async function resetStudentPassword(studentId: string) {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  const password = DEFAULT_PASSWORD;
  await db()
    .from("users")
    .update({ password_hash: hashPassword(password), password_enc: encryptPassword(password) })
    .eq("id", studentId);
  revalidatePath(`/teacher/groups/${student.class_id}`);
  return { password };
}

async function logEvent(row: {
  user_id: string;
  kind: StudentEventKind;
  from_class?: string | null;
  to_class?: string | null;
  note?: string;
}) {
  await db()
    .from("student_events")
    .insert({ ...row, note: (row.note ?? "").slice(0, 300), date: todayString() });
}

function refreshStudent(...classIds: (string | null | undefined)[]) {
  for (const id of classIds) if (id) revalidatePath(`/teacher/groups/${id}`);
  revalidatePath("/teacher");
  revalidatePath("/teacher/payments");
}

/** Moves a student to another of the teacher's groups; their XP and results go with them. */
export async function moveStudent(studentId: string, toClassId: string, note = "") {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  await ownClass(teacher.id, toClassId);
  if (toClassId === student.class_id) return;
  await db().from("users").update({ class_id: toClassId }).eq("id", studentId);
  await logEvent({ user_id: studentId, kind: "moved", from_class: student.class_id, to_class: toClassId, note });
  refreshStudent(student.class_id, toClassId);
}

/** Frozen: stays in the group, but is left out of roll call and isn't charged for months that start frozen. */
export async function setStudentFrozen(studentId: string, frozen: boolean, note = "") {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  await db()
    .from("users")
    .update({ status: frozen ? "frozen" : "active" })
    .eq("id", studentId);
  await logEvent({ user_id: studentId, kind: frozen ? "frozen" : "unfrozen", from_class: student.class_id, note });
  refreshStudent(student.class_id);
}

/** Left: moves to the group's archive and can no longer log in. Nothing is deleted. */
export async function markStudentLeft(studentId: string, note = "") {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  await db().from("users").update({ status: "left" }).eq("id", studentId);
  await logEvent({ user_id: studentId, kind: "left", from_class: student.class_id, note });
  refreshStudent(student.class_id);
}

/** Brings an archived student back, into the same or another group. */
export async function returnStudent(studentId: string, toClassId: string) {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  await ownClass(teacher.id, toClassId);
  await db().from("users").update({ status: "active", class_id: toClassId }).eq("id", studentId);
  await logEvent({ user_id: studentId, kind: "returned", from_class: student.class_id, to_class: toClassId });
  refreshStudent(student.class_id, toClassId);
}

/** The parent cabinet path of a student; students added before tokens existed get one now. */
export async function getParentLink(studentId: string) {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  const { data } = await db().from("users").select("parent_token").eq("id", studentId).single();
  let token = data?.parent_token as string | null;
  if (!token) {
    token = randomBytes(18).toString("base64url");
    await db().from("users").update({ parent_token: token }).eq("id", studentId);
  }
  return `/p/${token}`;
}

/**
 * The Telegram link for a student's parent: t.me/<bot>?start=<parent_token>. Opening it starts the bot,
 * which links that chat to exactly this student (see /api/telegram) and sends the cabinet button.
 */
export async function getBotLink(studentId: string): Promise<{ url?: string; linked?: number; error?: string }> {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  const bot = await telegramBotUsername();
  if (!bot) return { error: "Telegram bot ulanmagan: «Telegram bot» sahifasidagi qadamlarni bajaring." };
  const path = await getParentLink(studentId);
  const token = path.replace("/p/", "");
  const { count } = await db()
    .from("telegram_links")
    .select("chat_id", { count: "exact", head: true })
    .eq("user_id", studentId);
  return { url: `https://t.me/${bot}?start=${token}`, linked: count ?? 0 };
}

/** Makes the old parent link stop working and returns a new one. */
export async function renewParentLink(studentId: string) {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  const token = randomBytes(18).toString("base64url");
  await db().from("users").update({ parent_token: token }).eq("id", studentId);
  return `/p/${token}`;
}

export async function deleteStudent(studentId: string) {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  await db().from("users").delete().eq("id", studentId);
  revalidatePath(`/teacher/groups/${student.class_id}`);
}

export async function updateGroup(_: ActionState, form: FormData): Promise<ActionState> {
  const teacher = await requireTeacher();
  const classId = String(form.get("class_id") ?? "");
  await ownClass(teacher.id, classId);

  const parsed = parseGroup(form);
  if ("error" in parsed) return { error: parsed.error };

  const { error } = await db().from("classes").update(parsed.row).eq("id", classId);
  if (error) return { error: isMissingColumn(error) ? MISSING_COLUMN : "Saqlab bo'lmadi: " + error.message };

  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/teacher");
  return { ok: true };
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Sets (or clears, with null) one student's attendance and moves their XP by the difference.
 * Returns the status it had before, so callers can tell whether it really changed.
 */
async function writeAttendance(
  classId: string,
  studentId: string,
  date: string,
  status: AttendanceStatus | null,
): Promise<AttendanceStatus | null> {
  const { data: existing } = await db()
    .from("attendance")
    .select("xp, status, homework")
    .eq("user_id", studentId)
    .eq("date", date)
    .maybeSingle();
  // The row's XP = coming + homework «✓» (absent: nothing, and the homework mark is cleared by the caller).
  const xp = status ? ATTENDANCE_XP[status] + (status !== "absent" && existing?.homework === "done" ? HOMEWORK_XP : 0) : 0;

  if (!status) {
    await db().from("attendance").delete().eq("user_id", studentId).eq("date", date);
  } else if (existing) {
    await db()
      .from("attendance")
      .update({ status, xp, class_id: classId, marked_at: new Date().toISOString() })
      .eq("user_id", studentId)
      .eq("date", date);
  } else {
    await db().from("attendance").insert({ class_id: classId, user_id: studentId, date, status, xp });
  }

  const diff = xp - (existing?.xp ?? 0);
  if (diff !== 0) {
    const { data: user } = await db().from("users").select("xp").eq("id", studentId).single();
    await db()
      .from("users")
      .update({ xp: Math.max(0, (user?.xp ?? 0) + diff) })
      .eq("id", studentId);
  }
  return (existing?.status as AttendanceStatus | undefined) ?? null;
}

/**
 * Tells the parents right away when a child is marked absent or late for today. Only on a real
 * change, so re-saving the same mark (or fixing an old date) sends nothing.
 */
async function notifyMissed(classId: string, date: string, changes: { id: string; full_name: string; status: "absent" | "late" }[]) {
  if (changes.length === 0 || date !== todayString()) return;
  const { data: group } = await db().from("classes").select("name, start_time").eq("id", classId).single();
  await notifyParents(
    changes.map((c) => ({
      userId: c.id,
      ...tg.missedText(c.full_name, (group?.name as string) ?? "", c.status, (group?.start_time as string | null) ?? null),
    })),
  );
}

async function checkAttendanceInput(classId: string, date: string) {
  const teacher = await requireTeacher();
  await ownClass(teacher.id, classId);
  if (!DATE_RE.test(date) || date > todayString()) throw new Error("Sana noto'g'ri");
}

export async function setAttendance(classId: string, studentId: string, date: string, status: AttendanceStatus | null) {
  await checkAttendanceInput(classId, date);
  const { data: student } = await db()
    .from("users")
    .select("id, full_name")
    .eq("id", studentId)
    .eq("class_id", classId)
    .maybeSingle();
  if (!student) throw new Error("O'quvchi topilmadi");
  const before = await writeAttendance(classId, studentId, date, status);
  if ((status === "absent" || status === "late") && before !== status) {
    await notifyMissed(classId, date, [{ id: studentId, full_name: student.full_name as string, status }]);
  }
  revalidatePath(`/teacher/groups/${classId}`);
}

const MISSING_SESSIONS =
  "Bazada dars mavzulari jadvali yo'q: supabase/schema.sql dagi class_sessions blokini Supabase SQL Editor'da ishga tushiring.";

/**
 * Starts (or re-topics) the lesson of a date: the topic is a lesson of the group's course.
 * Roll call is only possible once the topic is set.
 */
export async function startSession(classId: string, date: string, lessonId: string): Promise<{ error?: string }> {
  await checkAttendanceInput(classId, date);
  const group = await ownClass((await requireTeacher()).id, classId);
  if (!group.course_id) return { error: "Guruhga kurs biriktirilmagan. Sozlamalarda kursni tanlang." };
  const course = (await getCourses(true)).find((c) => c.id === group.course_id);
  if (!course?.lessons.some((l) => l.id === lessonId)) return { error: "Mavzu topilmadi." };

  const { error } = await db()
    .from("class_sessions")
    .upsert({ class_id: classId, date, course_id: course.id, lesson_id: lessonId }, { onConflict: "class_id,date" });
  if (error) return { error: error.code === "42P01" || error.code === "PGRST205" ? MISSING_SESSIONS : error.message };
  revalidatePath(`/teacher/groups/${classId}`);
  return {};
}

/**
 * Finishes the lesson: everyone not marked yet is marked absent, and the topic's test opens for the
 * whole group. Returns the ids of the students marked absent now.
 */
export async function finishSession(classId: string, date: string): Promise<{ error?: string; absent?: string[] }> {
  await checkAttendanceInput(classId, date);
  const { data: sessionData } = await db()
    .from("class_sessions")
    .select("*")
    .eq("class_id", classId)
    .eq("date", date)
    .maybeSingle();
  const session = sessionData as ClassSessionRow | null;
  if (!session) return { error: "Avval dars mavzusini tanlang." };
  const firstFinish = !session.finished_at;

  const [groupList, { data: marked }] = await Promise.all([
    groupStudents(classId),
    db().from("attendance").select("user_id, status").eq("class_id", classId).eq("date", date),
  ]);
  // Students marked in another group today (one attendance row per day) are left out of this lesson.
  const elsewhere = await attendanceElsewhere(classId, date, groupList.map((s) => s.id));
  const students = groupList.filter((s) => !elsewhere.has(s.id));
  const marks = new Map((marked ?? []).map((m) => [m.user_id as string, m.status as AttendanceStatus]));
  const absent = students.map((s) => s.id).filter((id) => !marks.has(id));
  for (const id of absent) {
    await writeAttendance(classId, id, date, "absent");
    marks.set(id, "absent");
  }

  await db()
    .from("class_sessions")
    .update({ finished_at: new Date().toISOString() })
    .eq("class_id", classId)
    .eq("date", date);

  // Tell parents and students once, the first time the lesson is finished.
  if (firstFinish) {
    const found = await findLesson(session.course_id, session.lesson_id, true);
    const topic = found ? `${found.index + 1}. ${found.lesson.title}` : "";
    // Absent/late marked during the lesson were already sent at roll call (notifyMissed),
    // so here: "came" for the present, "didn't come" for those absent only now, then the topic.
    const autoAbsent = new Set(absent);
    const today = date === todayString();
    await notifyParents(
      (students ?? []).map((s) => {
        const id = s.id as string;
        const status = marks.get(id) ?? "absent";
        // On the lesson day «keldi» was already sent the moment «+» was set in the journal.
        const kind =
          status === "present"
            ? today
              ? "present"
              : "presentPastDay"
            : autoAbsent.has(id) || !today
              ? "absentNow"
              : "absentBefore";
        return { userId: id, ...tg.lessonDoneText(s.full_name as string, kind, topic, session.homework) };
      }),
    );
    if (found) {
      await pushToClasses([classId], {
        title: "Yangi test ochildi 📝",
        body: `${topic} — yechib XP ol!`,
        url: `/learn/${session.course_id}/${session.lesson_id}`,
      });
    }
  }

  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/", "layout");
  return { absent };
}

export type HomeworkMark = "done" | "partial" | "none";

/** Whether a student did the homework from the last lesson; kept on that day's attendance row. */
export async function setHomeworkMark(classId: string, studentId: string, date: string, mark: HomeworkMark | null) {
  await checkAttendanceInput(classId, date);
  if (mark && !["done", "partial", "none"].includes(mark)) throw new Error("Noto'g'ri belgi");
  const { data: row } = await db().from("attendance").select("status").eq("user_id", studentId).eq("date", date).eq("class_id", classId).maybeSingle();
  if (!row) return { error: "Avval davomatni belgilang." };
  const { error } = await db().from("attendance").update({ homework: mark }).eq("user_id", studentId).eq("date", date);
  if (error) return { error: MISSING_LESSON_COLUMNS };
  revalidatePath(`/teacher/groups/${classId}`);
  return {};
}

const MISSING_LESSON_COLUMNS =
  "Bazaga yangi ustunlar qo'shilmagan: supabase/schema.sql dagi «Sichqonlar» va «uyga vazifa» blokini Supabase'da ishga tushiring.";

/** The homework given at this lesson; students see it on their home page, parents get it at the finish. */
export async function saveSessionHomework(classId: string, date: string, text: string) {
  await checkAttendanceInput(classId, date);
  const homework = String(text ?? "").trim().slice(0, 1000) || null;
  const { data, error } = await db()
    .from("class_sessions")
    .update({ homework })
    .eq("class_id", classId)
    .eq("date", date)
    .select("finished_at");
  if (error) return { error: MISSING_LESSON_COLUMNS };
  if (!data?.length) return { error: "Avval dars mavzusini tanlang." };
  // Homework added after the lesson was already finished goes to the parents on its own.
  if (homework && data[0].finished_at && date === todayString()) {
    const { data: students } = await db().from("users").select("id, full_name").eq("class_id", classId).eq("status", "active");
    await notifyParents(
      (students ?? []).map((s) => ({
        userId: s.id as string,
        ...tg.homeworkPostedText(s.full_name as string, homework),
      })),
    );
  }
  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/dashboard");
  return {};
}

/** Gives (amount > 0) or takes (amount < 0) mice 🐭 — the currency students spend in the shop. */
export async function giveMice(studentId: string, amount: number, reason = "") {
  const teacher = await requireTeacher();
  const student = await ownStudent(teacher.id, studentId);
  const delta = Math.round(Number(amount));
  if (!Number.isFinite(delta) || delta === 0 || Math.abs(delta) > 1000) return { error: "Sonni to'g'ri kiriting (1–1000)." };

  const { data: row, error } = await db().from("users").select("mice, full_name").eq("id", studentId).single();
  if (error) return { error: MISSING_LESSON_COLUMNS };
  const next = Math.max(0, ((row?.mice as number) ?? 0) + delta);
  await db().from("users").update({ mice: next }).eq("id", studentId);
  await db()
    .from("mouse_events")
    .insert({ user_id: studentId, amount: delta, reason: String(reason ?? "").trim().slice(0, 200) });

  await notifyParents([
    { userId: studentId, ...tg.miceText((row?.full_name as string) ?? "", delta, next, String(reason ?? "").trim()) },
  ]);
  revalidatePath(`/teacher/groups/${student.class_id}`);
  revalidatePath("/", "layout");
  return { mice: next };
}

export type LessonConfirmInput = {
  /** The topic (a lesson of the group's course); optional when the group has no course. */
  lessonId?: string | null;
  homeworkText?: string;
};

export type LessonConfirmResult = {
  error?: string;
  present?: number;
  absent?: number;
  homeworkDone?: number;
};

const ddmm = (date: string) => `${date.slice(8, 10)}.${date.slice(5, 7)}`;
const comeReason = (date: string) => `Darsga keldi · ${ddmm(date)}`;
const homeworkReason = (date: string) => `Uyga vazifani bajardi · ${ddmm(date)}`;

/**
 * Turns one lesson reward on or off: «on» gives the mice once (logged with that exact reason),
 * «off» takes back what was given for that reason. Returns the student's new total.
 */
async function setLessonReward(studentId: string, reason: string, amount: number, on: boolean) {
  const { data: rows } = await db().from("mouse_events").select("id, amount").eq("user_id", studentId).eq("reason", reason);
  const given = (rows ?? []).reduce((n, r) => n + (r.amount as number), 0);
  const { data: me } = await db().from("users").select("mice").eq("id", studentId).single();
  let total = (me?.mice as number) ?? 0;
  if (on && !rows?.length && amount > 0) {
    total += amount;
    await db().from("users").update({ mice: total }).eq("id", studentId);
    await db().from("mouse_events").insert({ user_id: studentId, amount, reason });
  } else if (!on && rows?.length) {
    total = Math.max(0, total - given);
    await db().from("users").update({ mice: total }).eq("id", studentId);
    await db().from("mouse_events").delete().eq("user_id", studentId).eq("reason", reason);
  }
  return total;
}

/** A student of the group: its primary member, or an extra member («sys:also:<classId>»). */
async function journalStudent(classId: string, studentId: string) {
  const { data } = await db()
    .from("users")
    .select("id, full_name, class_id")
    .eq("id", studentId)
    .eq("role", "student")
    .maybeSingle();
  if (!data || (data.class_id !== classId && !(await isExtraMember(classId, studentId)))) throw new Error("O'quvchi topilmadi");
  return { id: data.id as string, full_name: data.full_name as string };
}

/**
 * Attendance keeps one row per student per day, so a student in two groups meeting the same day can be
 * marked in only one of them; marking here would silently move the other group's mark.
 */
async function sameDayConflict(classId: string, studentId: string, date: string) {
  if (!(await isExtraMember(classId, studentId)) && (await extraClassIds(studentId)).length === 0) return null;
  const busy = await attendanceElsewhere(classId, date, [studentId]);
  return busy.size ? "Bu o'quvchi shu kuni boshqa guruhda belgilangan (bir kunda faqat bitta guruhda belgilash mumkin)." : null;
}

/** Active primary members plus active extra members of a group. */
async function groupStudents(classId: string) {
  const [{ data }, extras] = await Promise.all([
    db().from("users").select("id, full_name").eq("class_id", classId).eq("role", "student").eq("status", "active"),
    extraMembers(classId, ["active"]),
  ]);
  return [
    ...((data ?? []) as { id: string; full_name: string }[]),
    ...extras.map((u) => ({ id: u.id, full_name: u.full_name })),
  ];
}

async function userXp(studentId: string) {
  const { data } = await db().from("users").select("xp").eq("id", studentId).single();
  return (data?.xp as number) ?? 0;
}

/**
 * «+» / «−» in the lesson journal, saved at once: «+» gives the XP for coming straight away and tells
 * the parents; «−» takes it back (and the homework mark with its XP), and tells the parents too.
 * Mice are no longer given for lessons; mice given that way before are still taken back on «−».
 */
export async function markAttendanceLive(
  classId: string,
  date: string,
  studentId: string,
  status: "present" | "absent",
): Promise<{ error?: string; xp?: number }> {
  await checkAttendanceInput(classId, date);
  const student = await journalStudent(classId, studentId);
  const conflict = await sameDayConflict(classId, studentId, date);
  if (conflict) return { error: conflict };
  if (status === "absent") {
    // Clear the homework mark first, so the row's XP drops to zero together with it.
    await db().from("attendance").update({ homework: null }).eq("user_id", studentId).eq("date", date);
  }
  const before = await writeAttendance(classId, studentId, date, status);
  if (status === "absent") {
    await setLessonReward(studentId, comeReason(date), 0, false);
    await setLessonReward(studentId, homeworkReason(date), 0, false);
  }
  const xp = await userXp(studentId);

  // Parents hear about a real change on the day of the lesson only.
  if (before !== status && date === todayString()) {
    if (status === "absent") await notifyMissed(classId, date, [{ id: studentId, full_name: student.full_name, status: "absent" }]);
    else
      await notifyParents([{ userId: studentId, ...tg.cameText(student.full_name, ATTENDANCE_XP.present, xp, await childStats(studentId), "XP") }]);
  }
  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/", "layout");
  return { xp };
}

/** Homework «✓» / «✗» in the journal, saved at once: «✓» gives the XP and tells the parents, «✗» takes it back. */
export async function markHomeworkLive(
  classId: string,
  date: string,
  studentId: string,
  mark: "done" | "none",
): Promise<{ error?: string; xp?: number }> {
  await checkAttendanceInput(classId, date);
  const student = await journalStudent(classId, studentId);
  const conflict = await sameDayConflict(classId, studentId, date);
  if (conflict) return { error: conflict };
  const { data: row } = await db().from("attendance").select("status, homework, xp").eq("user_id", studentId).eq("date", date).maybeSingle();
  if (!row || row.status === "absent") return { error: "Avval + qo'ying: uyga vazifa faqat kelganlarga belgilanadi." };
  const rowXp = ATTENDANCE_XP[row.status as AttendanceStatus] + (mark === "done" ? HOMEWORK_XP : 0);
  const { error } = await db().from("attendance").update({ homework: mark, xp: rowXp }).eq("user_id", studentId).eq("date", date);
  if (error) return { error: MISSING_LESSON_COLUMNS };
  const diff = rowXp - ((row.xp as number) ?? 0);
  let xp = await userXp(studentId);
  if (diff !== 0) {
    xp = Math.max(0, xp + diff);
    await db().from("users").update({ xp }).eq("id", studentId);
  }
  if (mark !== "done") await setLessonReward(studentId, homeworkReason(date), 0, false);

  if (row.homework !== mark && date === todayString()) {
    await notifyParents([
      {
        userId: studentId,
        ...(mark === "done"
          ? tg.homeworkDoneText(student.full_name, HOMEWORK_XP, xp, await childStats(studentId), "XP")
          : tg.homeworkMissedText(student.full_name, HOMEWORK_XP, "XP")),
      },
    ]);
  }
  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/", "layout");
  return { xp };
}

/**
 * The «Tasdiqlash» button: marks and mice are already saved live, so this saves the topic and the
 * homework text and finishes the lesson (opens the topic test, sends parents the lesson summary).
 */
export async function confirmLesson(classId: string, date: string, input: LessonConfirmInput): Promise<LessonConfirmResult> {
  await checkAttendanceInput(classId, date);
  const group = await ownClass((await requireTeacher()).id, classId);

  const [studentData, { data: marks }] = await Promise.all([
    groupStudents(classId),
    db().from("attendance").select("user_id, status, homework").eq("class_id", classId).eq("date", date),
  ]);
  // Students already marked in another group today can't be marked here (one row per day): skip them.
  const elsewhere = await attendanceElsewhere(classId, date, studentData.map((s) => s.id));
  const ids = studentData.map((s) => s.id).filter((id) => !elsewhere.has(id));
  const markOf = new Map((marks ?? []).map((m) => [m.user_id as string, m as { status: string; homework: string | null }]));
  const missing = ids.filter((id) => !markOf.has(id));
  if (missing.length) return { error: `${missing.length} ta o'quvchi belgilanmagan: har biriga + yoki − qo'ying.` };

  // Topic and homework text first, so the finish message can mention them.
  if (input.lessonId && group.course_id) {
    const course = (await getCourses(true)).find((c) => c.id === group.course_id);
    if (!course?.lessons.some((l) => l.id === input.lessonId)) return { error: "Mavzu topilmadi." };
    const homework = String(input.homeworkText ?? "").trim().slice(0, 1000) || null;
    const { error } = await db()
      .from("class_sessions")
      .upsert({ class_id: classId, date, course_id: course.id, lesson_id: input.lessonId, homework }, { onConflict: "class_id,date" });
    if (error) return { error: error.code === "42P01" || error.code === "PGRST205" ? MISSING_SESSIONS : error.message };
  }

  const present = ids.filter((id) => markOf.get(id)!.status !== "absent").length;
  const homeworkDone = ids.filter((id) => markOf.get(id)!.homework === "done").length;

  // With a topic this also opens the test and sends parents the lesson summary (only the first time).
  const { data: session } = await db().from("class_sessions").select("class_id").eq("class_id", classId).eq("date", date).maybeSingle();
  if (session) {
    const r = await finishSession(classId, date);
    if (r.error) return { error: r.error };
  }

  revalidatePath(`/teacher/groups/${classId}`);
  revalidatePath("/", "layout");
  return { present, absent: ids.length - present, homeworkDone };
}

/** Marks (or unmarks) a trial account: it is left out of the mice budget report. Returns the new state. */
export async function toggleTestStudent(studentId: string): Promise<{ test: boolean }> {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  const { data } = await db().from("achievements").select("badge_id").eq("user_id", studentId).eq("badge_id", TEST_FLAG).maybeSingle();
  if (data) await db().from("achievements").delete().eq("user_id", studentId).eq("badge_id", TEST_FLAG);
  else await db().from("achievements").insert({ user_id: studentId, badge_id: TEST_FLAG });
  revalidatePath("/teacher/shop/report");
  return { test: !data };
}

/** Removes a student's uploaded photo (back to an emoji), e.g. when it isn't appropriate. */
export async function resetStudentAvatar(studentId: string) {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  await db().from("users").update({ avatar: "🙂" }).eq("id", studentId);
  revalidatePath("/", "layout");
}

export type StudentInfoInput = {
  first_name: string;
  last_name: string;
  phone: string;
  parent_phone: string;
  birth_year: string;
  username: string;
};

/**
 * The teacher edits a student's details on the student page: name, phones, birth year and login.
 * Same rules as adding a student; the login must stay unique (the student logs in with it).
 */
export async function updateStudentInfo(studentId: string, input: StudentInfoInput): Promise<{ error?: string; ok?: boolean }> {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  const first = String(input.first_name ?? "").trim().replace(/\s+/g, " ");
  const last = String(input.last_name ?? "").trim().replace(/\s+/g, " ");
  if (!first || !last) return { error: "Ism va familiyani kiriting." };
  if (first.length > 40 || last.length > 40) return { error: "Ism yoki familiya juda uzun." };
  const phone = normalizePhone(String(input.phone ?? ""));
  const parentPhone = normalizePhone(String(input.parent_phone ?? ""));
  if (phone === false || parentPhone === false) return { error: "Telefon raqami 9 ta raqamdan iborat bo'lsin: 90 123 45 67" };
  if (!phone && !parentPhone) return { error: "Kamida bitta telefon raqami kerak: o'quvchining o'zi yoki ota-onasiniki." };

  let birthYear: number | null = null;
  const by = String(input.birth_year ?? "").trim();
  if (by) {
    birthYear = Number(by);
    const now = new Date().getFullYear();
    if (!Number.isInteger(birthYear) || birthYear < now - 80 || birthYear > now - 4) return { error: `Tug'ilgan yilni ${now - 80}–${now - 4} oralig'ida yozing.` };
  }

  const username = String(input.username ?? "").trim().toLowerCase();
  if (!/^[a-z0-9][a-z0-9._-]{2,31}$/.test(username)) return { error: "Login 3–32 belgi: kichik lotin harflari, raqam, «-», «.» yoki «_»." };
  const { data: same } = await db().from("users").select("id").eq("username", username).neq("id", studentId).maybeSingle();
  if (same) return { error: "Bu login boshqa foydalanuvchida bor, boshqasini yozing." };

  const { error } = await db()
    .from("users")
    .update({ full_name: `${first} ${last}`, phone, parent_phone: parentPhone, birth_year: birthYear, username })
    .eq("id", studentId);
  if (error) return { error: error.code === "23505" ? "Bu login band." : "Saqlab bo'lmadi: " + error.message };
  revalidatePath(`/teacher/students/${studentId}`);
  revalidatePath("/teacher/students");
  revalidatePath("/teacher/groups", "layout");
  return { ok: true };
}

/**
 * Gives (amount > 0) or takes (amount < 0) XP by hand — for activity in class, a project, a contest.
 * XP never goes below 0; the level follows. Parents hear about a gift (not about a deduction).
 */
export async function giveXp(studentId: string, amount: number, reason = ""): Promise<{ error?: string; xp?: number }> {
  const teacher = await requireTeacher();
  await ownStudent(teacher.id, studentId);
  const delta = Math.round(Number(amount));
  if (!Number.isFinite(delta) || delta === 0 || Math.abs(delta) > 5000) return { error: "XP miqdorini 1–5000 oralig'ida yozing." };
  const { data: row } = await db().from("users").select("xp, full_name").eq("id", studentId).single();
  const next = Math.max(0, ((row?.xp as number) ?? 0) + delta);
  await db().from("users").update({ xp: next }).eq("id", studentId);
  if (delta > 0) {
    await notifyParents([{ userId: studentId, ...tg.xpGiftText((row?.full_name as string) ?? "", delta, String(reason ?? "").trim(), await childStats(studentId)) }]);
  }
  revalidatePath(`/teacher/students/${studentId}`);
  revalidatePath("/", "layout");
  return { xp: next };
}
