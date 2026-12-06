import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { PageHeader } from "@/components/AppShell";
import { GroupSettingsForm } from "@/components/teacher/GroupSettingsForm";

export default async function NewGroupPage() {
  await requireTeacher();
  const courses = await getCourses(true);

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader
        title="Yangi guruh"
        mascot="happy"
        subtitle="Nomi, kunlari va soati"
        actions={
          <Link href="/teacher" className="btn btn-outline">
            <ArrowLeft size={16} /> Orqaga
          </Link>
        }
      />
      <GroupSettingsForm courses={courses.map((c) => ({ id: c.id, title: c.title, emoji: c.emoji }))} />
    </div>
  );
}
