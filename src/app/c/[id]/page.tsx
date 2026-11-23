import { headers } from "next/headers";
import { notFound } from "next/navigation";
import { BadgeCheck } from "lucide-react";
import { findCourse } from "@/lib/courses";
import { db, isConfigured, type CertificateRow } from "@/lib/db";
import { Certificate } from "@/components/Certificate";

/** Public page anyone can open to check that a certificate is real. */
export default async function VerifyCertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!isConfigured() || !/^[0-9a-f-]{36}$/.test(id)) notFound();
  const { data } = await db().from("certificates").select("*").eq("id", id).maybeSingle();
  const cert = data as CertificateRow | null;
  if (!cert) notFound();
  const [{ data: user }, course] = await Promise.all([
    db().from("users").select("full_name, class_id").eq("id", cert.user_id).maybeSingle(),
    findCourse(cert.course_id),
  ]);
  if (!user || !course) notFound();
  const { data: cls } = user.class_id
    ? await db().from("classes").select("teacher_id").eq("id", user.class_id).maybeSingle()
    : { data: null };
  const { data: teacher } = cls ? await db().from("users").select("full_name").eq("id", cls.teacher_id).maybeSingle() : { data: null };
  const d = new Date(cert.issued_at);
  const date = `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
  const host = (await headers()).get("host") ?? "";

  return (
    <main className="min-h-screen bg-page px-4 py-8">
      <p className="mx-auto mb-4 flex max-w-4xl items-center justify-center gap-2 rounded-xl bg-emerald-50 px-4 py-3 text-[15px] font-medium text-emerald-700">
        <BadgeCheck size={18} /> Sertifikat haqiqiy: Zukko tomonidan {date} da berilgan.
      </p>
      <Certificate
        name={user.full_name as string}
        course={course.title}
        emoji={course.emoji}
        date={date}
        number={cert.id.slice(0, 8).toUpperCase()}
        teacher={(teacher?.full_name as string) ?? "Zukko"}
        verifyUrl={`${host}/c/${cert.id}`}
      />
    </main>
  );
}
