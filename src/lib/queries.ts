import type { Course } from "@/content/types";
import { maxScore } from "@/content";
import { todayString } from "./gamification";
import { db, USER_COLUMNS, type AttendanceRow, type ClassRow, type ProgressRow, type User } from "./db";

export async function getProgress(userId: string) {
  const { data } = await db().from("lesson_progress").select("*").eq("user_id", userId);
  return (data ?? []) as ProgressRow[];
}

export async function getBadgeIds(userId: string) {
  const { data } = await db().from("achievements").select("badge_id, earned_at").eq("user_id", userId);
  // Wardrobe rows ("cos:…", "wear:…") and flags ("sys:…") share this table but aren't badges.
  return ((data ?? []) as { badge_id: string; earned_at: string }[]).filter((b) => !/^(cos|wear|sys|quest|warn|motm):/.test(b.badge_id));
}

export async function getClassmates(classId: string) {
  const { data } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .eq("class_id", classId)
    .eq("role", "student")
    .neq("status", "left")
    .order("xp", { ascending: false })
    .order("full_name");
  return (data ?? []) as User[];
}

export async function getGroup(classId: string) {
  const { data } = await db().from("classes").select("*").eq("id", classId).maybeSingle();
  return (data ?? null) as ClassRow | null;
}

export async function getAttendance(userId: string) {
  const { data } = await db().from("attendance").select("*").eq("user_id", userId).order("date", { ascending: false });
  return (data ?? []) as AttendanceRow[];
}

/** Awards badges the student doesn't have yet; returns the new ones' ids. */
export async function awardBadges(userId: string, ids: string[]) {
  if (ids.length === 0) return [];
  const { data: owned } = await db().from("achievements").select("badge_id").eq("user_id", userId);
  const ownedIds = new Set((owned ?? []).map((a) => a.badge_id as string));
  const fresh = ids.filter((id) => !ownedIds.has(id));
  if (fresh.length > 0) await db().from("achievements").insert(fresh.map((badge_id) => ({ user_id: userId, badge_id })));
  return fresh;
}

/** Adds XP to a student (never below zero). */
export async function addXp(userId: string, amount: number) {
  if (amount === 0) return;
  const { data } = await db().from("users").select("xp").eq("id", userId).single();
  await db()
    .from("users")
    .update({ xp: Math.max(0, (data?.xp ?? 0) + amount) })
    .eq("id", userId);
}

/** Writes the one grade that belongs to a homework or exam (source), replacing an older one. */
export async function setSourceGrade(row: {
  class_id: string;
  user_id: string;
  date: string;
  grade: number;
  kind: "homework" | "exam";
  title: string;
  source_id: string;
}) {
  const { data: existing } = await db()
    .from("grades")
    .select("id")
    .eq("user_id", row.user_id)
    .eq("source_id", row.source_id)
    .maybeSingle();
  if (existing) await db().from("grades").update(row).eq("id", existing.id);
  else await db().from("grades").insert(row);
}

export async function getTeacherClasses(teacherId: string) {
  const { data } = await db().from("classes").select("*").eq("teacher_id", teacherId).order("created_at");
  return (data ?? []) as ClassRow[];
}

export async function unreadCount(userId: string) {
  const { count } = await db()
    .from("messages")
    .select("id", { count: "exact", head: true })
    .eq("recipient_id", userId)
    .is("read_at", null);
  return count ?? 0;
}

export function progressKey(courseId: string, lessonId: string) {
  return `${courseId}/${lessonId}`;
}

export function progressMap(rows: ProgressRow[]) {
  return new Map(rows.map((r) => [progressKey(r.course_id, r.lesson_id), r]));
}

/** 1–3 stars for a finished lesson, based on first-try accuracy. */
export function stars(score: number, max: number) {
  const ratio = max > 0 ? score / max : 1;
  return ratio >= 1 ? 3 : ratio >= 0.7 ? 2 : 1;
}

/** The group's course and the lessons of it the teacher has already taught (finished) in the group. */
export type LessonGate = { courseId: string; taught: Set<string> };

/**
 * For a student in a group that studies a course: which of its lessons are open. A lesson's test opens
 * once the teacher has taught it in class. Null when there is no group course (or the sessions table
 * isn't created yet), and then lessons simply unlock one after another.
 */
export async function getLessonGate(user: Pick<User, "role" | "class_id">): Promise<LessonGate | null> {
  if (user.role !== "student" || !user.class_id) return null;
  const group = await getGroup(user.class_id);
  if (!group?.course_id) return null;
  const { data, error } = await db()
    .from("class_sessions")
    .select("lesson_id")
    .eq("class_id", user.class_id)
    .eq("course_id", group.course_id)
    .not("finished_at", "is", null);
  if (error) return null;
  return { courseId: group.course_id, taught: new Set((data ?? []).map((r) => r.lesson_id as string)) };
}

/** The taught set to apply to this course, if the gate covers it. */
export function taughtFor(course: Course, gate: LessonGate | null) {
  return gate && gate.courseId === course.id ? gate.taught : null;
}

export type LessonState = "done" | "current" | "locked";

/**
 * Lessons unlock one after another; in the group's course (taught given) a lesson opens once it has
 * been taught in class. Teachers can open every lesson.
 */
export function lessonStates(
  course: Course,
  progress: Map<string, ProgressRow>,
  unlockAll: boolean,
  taught: Set<string> | null = null,
) {
  let previousDone = true;
  let previousDay: string | null = null;
  const today = todayString();
  return course.lessons.map((lesson) => {
    const row = progress.get(progressKey(course.id, lesson.id));
    let state: LessonState;
    // Daily courses: the next lesson waits until the day after the previous one was finished.
    const waitsForTomorrow = Boolean(course.daily && !unlockAll && previousDone && previousDay === today);
    if (row) state = "done";
    else if (unlockAll || (taught ? taught.has(lesson.id) : previousDone && !waitsForTomorrow)) state = "current";
    else state = "locked";
    previousDone = Boolean(row);
    previousDay = row ? todayString(row.completed_at) : null;
    return { lesson, state, row, stars: row ? stars(row.score, maxScore(lesson)) : 0, opensTomorrow: !row && waitsForTomorrow };
  });
}
