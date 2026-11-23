import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, Play, Trash2 } from "lucide-react";
import type { Lesson } from "@/content/types";
import { requireTeacher } from "@/lib/auth";
import { db, type CourseRow } from "@/lib/db";
import { PageHeader } from "@/components/AppShell";
import { ActionButton } from "@/components/Forms";
import { CourseEditor } from "@/components/teacher/CourseEditor";
import { deleteCourse, saveCourse, setCoursePublished } from "../actions";

export default async function EditCoursePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await requireTeacher();
  const { data } = await db().from("courses").select("*").eq("id", id).eq("teacher_id", teacher.id).maybeSingle();
  if (!data) notFound();
  const course = data as CourseRow;
  const lessons = (Array.isArray(course.lessons) ? course.lessons : []) as Lesson[];

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/teacher/courses" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Kurs muharriri
      </Link>
      <PageHeader
        title={`${course.emoji} ${course.title}`}
        mascot="cool"
        subtitle={course.published ? "E'lon qilingan — o'quvchilar «Kurslar» bo'limida ko'radi." : "Qoralama — o'quvchilar hali ko'rmaydi."}
        actions={
          <>
            {lessons.length > 0 && (
              <Link href={`/courses/${course.id}`} className="btn btn-outline">
                <Play size={16} /> Sinab ko'rish
              </Link>
            )}
            {course.published ? (
              <ActionButton
                action={setCoursePublished.bind(null, course.id, false)}
                confirmText="Kurs o'quvchilardan yashirilsinmi?"
                className="btn btn-outline"
              >
                <EyeOff size={16} /> Yashirish
              </ActionButton>
            ) : (
              <ActionButton
                action={setCoursePublished.bind(null, course.id, true)}
                confirmText={lessons.length ? "Kurs o'quvchilarga e'lon qilinsinmi?" : undefined}
                className="btn btn-success"
              >
                <Eye size={16} /> E'lon qilish
              </ActionButton>
            )}
          </>
        }
      />

      {!course.published && lessons.length === 0 && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-700">
          E'lon qilish uchun kamida bitta darsni qo'shib, «Saqlash»ni bosing.
        </p>
      )}

      <CourseEditor
        initial={{
          title: course.title,
          emoji: course.emoji,
          description: course.description,
          badge_name: course.badge_name,
          badge_emoji: course.badge_emoji,
          lessons,
        }}
        save={saveCourse.bind(null, course.id)}
      />

      <div className="mt-8 flex justify-end border-t border-zinc-200 pt-5">
        <ActionButton
          action={deleteCourse.bind(null, course.id)}
          confirmText="Kurs va o'quvchilarning undagi natijalari o'chirilsinmi?"
          className="btn btn-outline text-rose-600 hover:bg-rose-50"
        >
          <Trash2 size={16} /> Kursni o'chirish
        </ActionButton>
      </div>
    </div>
  );
}
