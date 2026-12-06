import { notFound, redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { findLesson } from "@/lib/courses";
import { getLessonGate, getProgress, lessonStates, progressMap, taughtFor } from "@/lib/queries";
import { LessonPlayer } from "@/components/LessonPlayer";
import { Qorinvoy } from "@/components/Qorinvoy";

export default async function LessonPage({ params }: { params: Promise<{ courseId: string; lessonId: string }> }) {
  const { courseId, lessonId } = await params;
  const user = await requireUser();
  const found = await findLesson(courseId, lessonId, user.role === "teacher");
  if (!found) notFound();
  const { course, lesson, index } = found;

  const [progress, gate] = await Promise.all([getProgress(user.id), getLessonGate(user)]);
  const states = lessonStates(course, progressMap(progress), user.role === "teacher", taughtFor(course, gate));
  if (states[index].state === "locked") redirect(`/courses/${course.id}`);

  const nextLesson = course.lessons[index + 1];
  return (
    <>
      <LessonPlayer
        courseId={course.id}
        lesson={lesson}
        courseHref={`/courses/${course.id}`}
        nextLessonHref={nextLesson ? `/learn/${course.id}/${nextLesson.id}` : null}
      />
      {user.role === "student" && <Qorinvoy name={user.full_name.split(" ")[0] || user.full_name} lift={false} />}
    </>
  );
}
