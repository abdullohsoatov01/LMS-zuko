import { db, USER_COLUMNS, type User } from "./db";

/**
 * Extra group memberships: a student's primary group stays users.class_id (payments, course gating,
 * tests, pushes), but they can also sit in other groups for attendance and the lesson journal.
 * Stored as achievements rows "sys:also:<classId>" (no SQL needed; getBadgeIds() hides «sys:» rows).
 *
 * Limitation: attendance has primary key (user_id, date), so a student can have only one mark per day.
 * If two of their groups meet the same day, the second group can't mark them (see attendanceElsewhere).
 */
export const ALSO_PREFIX = "sys:also:";
export const alsoFlag = (classId: string) => `${ALSO_PREFIX}${classId}`;

/** Ids of students who are extra members of this group (not counting its primary members). */
export async function extraMemberIds(classId: string): Promise<string[]> {
  const { data } = await db().from("achievements").select("user_id").eq("badge_id", alsoFlag(classId));
  return [...new Set((data ?? []).map((r) => r.user_id as string))];
}

/** Groups a student is an extra member of. */
export async function extraClassIds(userId: string): Promise<string[]> {
  const { data } = await db().from("achievements").select("badge_id").eq("user_id", userId).like("badge_id", `${ALSO_PREFIX}%`);
  return (data ?? []).map((r) => (r.badge_id as string).slice(ALSO_PREFIX.length));
}

export async function isExtraMember(classId: string, userId: string) {
  const { data } = await db().from("achievements").select("user_id").eq("user_id", userId).eq("badge_id", alsoFlag(classId)).maybeSingle();
  return Boolean(data);
}

/**
 * Extra members of a group as full user rows (students, not «left»), excluding anyone whose
 * primary group is this group already. `statuses` narrows to e.g. ["active"].
 */
export async function extraMembers(classId: string, statuses?: string[]): Promise<User[]> {
  const ids = await extraMemberIds(classId);
  if (ids.length === 0) return [];
  let q = db().from("users").select(USER_COLUMNS).in("id", ids).eq("role", "student").neq("status", "left");
  if (statuses) q = q.in("status", statuses);
  const { data } = await q;
  return ((data ?? []) as unknown as User[]).filter((u) => u.class_id !== classId);
}

/**
 * Of these students, the ones already marked on this date in a different group. Attendance allows one
 * row per student per day, so marking them here would move (overwrite) the other group's mark.
 */
export async function attendanceElsewhere(classId: string, date: string, userIds: string[]): Promise<Set<string>> {
  if (userIds.length === 0) return new Set();
  const { data } = await db().from("attendance").select("user_id").in("user_id", userIds).eq("date", date).neq("class_id", classId);
  return new Set((data ?? []).map((r) => r.user_id as string));
}
