import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { LESSONS, LESSON_ORDER, isUnlocked, nextLesson } from "@/lib/typing-course";
import { typingProgress } from "@/lib/typing-progress";
import { LessonRunner } from "@/components/typing/LessonRunner";

/** One lesson of the touch-typing course. Locked until the one before it (in course order) is passed. */
export default async function TypingLessonPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher");
  const id = Number((await params).id);
  const lesson = LESSONS.find((l) => l.id === id);
  if (!lesson) notFound();

  const { stars, best } = await typingProgress(user.id);
  if (!isUnlocked(id, stars)) redirect("/typing");

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/typing" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Barcha darslar
      </Link>
      <LessonRunner lesson={lesson} nextId={nextLesson(id)?.id ?? null} total={LESSON_ORDER.length} best={best.get(id) ?? 0} />
    </div>
  );
}
