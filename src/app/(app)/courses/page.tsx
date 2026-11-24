import { requireUser } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { getProgress, progressKey, progressMap } from "@/lib/queries";
import { PageHeader } from "@/components/AppShell";
import { CourseCard } from "@/components/Widgets";
import { CourseEditorPanel } from "@/components/teacher/CourseEditorPanel";

export default async function CoursesPage() {
  const user = await requireUser();
  const [progress, courses] = await Promise.all([getProgress(user.id), getCourses(user.role === "teacher")]);
  const map = progressMap(progress);

  return (
    <>
      <PageHeader
        title="Kurslar"
        mascot="happy"
        subtitle={
          user.role === "teacher"
            ? "O'qituvchi uchun barcha darslar ochiq. Darslarni o'tishingiz mumkin, natija saqlanmaydi."
            : `${courses.length} ta kurs · darslar ketma-ket ochiladi`
        }
      />
      {user.role === "teacher" && <CourseEditorPanel teacherId={user.id} />}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {courses.map((course) => (
          <CourseCard
            key={course.id}
            course={course}
            draft={course.custom ? !course.custom.published : false}
            done={course.lessons.filter((l) => map.has(progressKey(course.id, l.id))).length}
          />
        ))}
      </div>
    </>
  );
}
