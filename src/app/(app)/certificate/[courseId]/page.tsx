import Link from "next/link";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { findCourse } from "@/lib/courses";
import { db, type CertificateRow } from "@/lib/db";
import { getProgress, progressKey } from "@/lib/queries";
import { Certificate } from "@/components/Certificate";
import { PrintButton } from "@/components/PrintButton";

function certificateDate(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

export default async function CertificatePage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const user = await requireUser();
  if (user.role === "teacher") redirect(`/courses/${courseId}`);
  const course = await findCourse(courseId);
  if (!course || course.lessons.length === 0) notFound();

  const done = new Set((await getProgress(user.id)).map((p) => progressKey(p.course_id, p.lesson_id)));
  if (!course.lessons.every((l) => done.has(progressKey(course.id, l.id)))) redirect(`/courses/${courseId}`);

  // The first visit issues the certificate; its id is the certificate number.
  let { data } = await db().from("certificates").select("*").eq("user_id", user.id).eq("course_id", course.id).maybeSingle();
  if (!data) {
    ({ data } = await db().from("certificates").insert({ user_id: user.id, course_id: course.id }).select("*").single());
  }
  const cert = data as CertificateRow | null;
  if (!cert) notFound();

  const { data: cls } = user.class_id
    ? await db().from("classes").select("teacher_id").eq("id", user.class_id).maybeSingle()
    : { data: null };
  const { data: teacher } = cls
    ? await db().from("users").select("full_name").eq("id", cls.teacher_id).maybeSingle()
    : { data: null };

  const host = (await headers()).get("host") ?? "";
  const number = cert.id.slice(0, 8).toUpperCase();

  return (
    <div>
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href={`/courses/${course.id}`} className="inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
          <ArrowLeft size={16} /> {course.title}
        </Link>
        <PrintButton label="Yuklab olish / chop etish (PDF)" />
      </div>
      <Certificate
        name={user.full_name}
        course={course.title}
        emoji={course.emoji}
        date={certificateDate(cert.issued_at)}
        number={number}
        teacher={(teacher?.full_name as string) ?? "Zukko"}
        verifyUrl={`${host}/c/${cert.id}`}
      />
      <p className="no-print mt-4 text-center text-sm text-zinc-500">
        PDF qilish uchun: «Chop etish» → printer o'rniga «PDF sifatida saqlash» ni tanlang.
      </p>
    </div>
  );
}
