import { notFound } from "next/navigation";
import { requireTeacher } from "@/lib/auth";
import { findLesson } from "@/lib/courses";
import { getKit } from "@/lib/lesson-kit";
import { SlideDeck } from "@/components/teacher/SlideDeck";
import { MakeKitButton } from "@/components/teacher/MakeKitButton";

export const metadata = { title: "Taqdimot" };
export const maxDuration = 120;

/** The topic's presentation, full screen, for the teacher to show in class. */
export default async function PresentPage({ params }: { params: Promise<{ courseId: string; lessonId: string }> }) {
  const { courseId, lessonId } = await params;
  await requireTeacher();
  const found = await findLesson(courseId, lessonId, true);
  if (!found) notFound();
  const kit = await getKit(found.lesson.id);

  if (!kit) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center gap-4 bg-[#0b0a1c] px-6 text-center text-white">
        <div className="text-6xl">🎬</div>
        <h1 className="font-display text-2xl font-bold">
          {found.index + 1}-dars · {found.lesson.title}
        </h1>
        <p className="max-w-md text-white/60">Bu mavzu uchun taqdimot hali tayyor emas. AI uni 1 daqiqada tuzib beradi.</p>
        <MakeKitButton courseId={found.course.id} lessonId={found.lesson.id} />
      </div>
    );
  }
  return <SlideDeck slides={kit.slides} lessonNo={found.index + 1} lessonTitle={found.lesson.title} backHref="/teacher" />;
}
