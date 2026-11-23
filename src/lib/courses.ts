import { cache } from "react";
import { COURSES } from "@/content";
import type { Course, Lesson } from "@/content/types";
import { db, type CourseRow } from "./db";

export type CourseWithMeta = Course & { custom?: { published: boolean; teacherId: string } };

export function rowToCourse(row: CourseRow): CourseWithMeta {
  return {
    id: row.id,
    title: row.title,
    emoji: row.emoji,
    description: row.description,
    gradient: "",
    badge: { name: row.badge_name || row.title, emoji: row.badge_emoji },
    lessons: Array.isArray(row.lessons) ? (row.lessons as Lesson[]) : [],
    custom: { published: row.published, teacherId: row.teacher_id },
  };
}

/**
 * Built-in courses from src/content plus courses made in the site's course editor.
 * Students only get published courses with at least one lesson; teachers also see drafts.
 */
export const getCourses = cache(async (withDrafts = false): Promise<CourseWithMeta[]> => {
  let query = db().from("courses").select("*").order("created_at");
  if (!withDrafts) query = query.eq("published", true);
  const { data } = await query;
  const custom = ((data ?? []) as CourseRow[]).map(rowToCourse).filter((c) => withDrafts || c.lessons.length > 0);
  return [...COURSES, ...custom];
});

export async function findCourse(courseId: string, withDrafts = false) {
  return (await getCourses(withDrafts)).find((c) => c.id === courseId);
}

export async function findLesson(courseId: string, lessonId: string, withDrafts = false) {
  const course = await findCourse(courseId, withDrafts);
  const index = course?.lessons.findIndex((l) => l.id === lessonId) ?? -1;
  if (!course || index < 0) return null;
  return { course, lesson: course.lessons[index], index };
}

export function countLessons(courses: Course[]) {
  return courses.reduce((n, c) => n + c.lessons.length, 0);
}
