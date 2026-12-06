import { requireUser } from "@/lib/auth";
import { getCourses, type CourseWithMeta } from "@/lib/courses";
import { getLessonGate, getProgress, progressKey, progressMap } from "@/lib/queries";
import { PageHeader } from "@/components/AppShell";
import { CourseCard } from "@/components/Widgets";
import { CourseEditorPanel } from "@/components/teacher/CourseEditorPanel";

export default async function CoursesPage() {
  const user = await requireUser();
  const [progress, courses, gate] = await Promise.all([getProgress(user.id), getCourses(user.role === "teacher"), getLessonGate(user)]);
  const map = progressMap(progress);
  const doneIn = (c: CourseWithMeta) => c.lessons.filter((l) => map.has(progressKey(c.id, l.id))).length;

  // Three shelves: the group's own course (taught in class), the one-lesson-a-day courses, and the rest.
  const groupCourse = courses.filter((c) => c.id === gate?.courseId);
  const daily = courses.filter((c) => c.daily && c.id !== gate?.courseId);
  const other = courses.filter((c) => !c.daily && c.id !== gate?.courseId);
  const shelves = [
    { title: "🎓 Guruh kursi", hint: "Darsdan keyin test", list: groupCourse },
    { title: "📅 Har kuni bitta dars", hint: "Har kuni yangi dars", list: daily },
    { title: user.role === "teacher" ? "📚 Boshqa kurslar" : "✨ Qo'shimcha kurslar", hint: "Ketma-ket ochiladi", list: other },
  ].filter((s) => s.list.length > 0);

  return (
    <>
      <PageHeader
        title="Kurslar"
        mascot="happy"
        subtitle={
          user.role === "teacher"
            ? "Hamma darslar ochiq — natija saqlanmaydi."
            : `${courses.length} ta kurs`
        }
      />
      {user.role === "teacher" && <CourseEditorPanel teacherId={user.id} />}
      <div className="space-y-8">
        {shelves.map((shelf) => (
          <section key={shelf.title}>
            <div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h2 className="font-display text-lg font-bold text-zinc-900 sm:text-xl">
                {shelf.title} <span className="ml-1 text-sm font-semibold text-zinc-400">{shelf.list.length}</span>
              </h2>
              <p className="text-sm text-zinc-500">{shelf.hint}</p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {shelf.list.map((course) => (
                <CourseCard key={course.id} course={course} draft={course.custom ? !course.custom.published : false} done={doneIn(course)} />
              ))}
            </div>
          </section>
        ))}
      </div>
    </>
  );
}
