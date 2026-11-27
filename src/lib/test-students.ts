import { db } from "./db";

/**
 * Test accounts (the teacher's own trial students) are left out of the mice budget report.
 * Marked with an achievements row "sys:test", so no SQL is needed; getBadgeIds() hides «sys:» rows.
 */
export const TEST_FLAG = "sys:test";

export async function getTestStudentIds(ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const { data } = await db().from("achievements").select("user_id").in("user_id", ids).eq("badge_id", TEST_FLAG);
  return new Set((data ?? []).map((r) => r.user_id as string));
}

export async function isTestStudent(id: string) {
  return (await getTestStudentIds([id])).has(id);
}
