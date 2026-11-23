import Link from "next/link";
import { ChevronRight, Plus, Timer } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type ExamRow } from "@/lib/db";
import { availability } from "@/lib/exams";
import { getTeacherClasses } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionForm } from "@/components/Forms";
import { ClassFilter } from "@/components/teacher/ClassFilter";
import { ExamSettingsFields } from "@/components/teacher/ExamSettingsFields";
import { createExam } from "./actions";

export default async function TeacherExamsPage({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const { class: classParam } = await searchParams;
  const current = classes.find((c) => c.id === classParam)?.id ?? null;
  const ids = current ? [current] : classes.map((c) => c.id);

  const { data } = ids.length
    ? await db().from("exams").select("*").in("class_id", ids).order("created_at", { ascending: false })
    : { data: [] };
  const rows = (data ?? []) as ExamRow[];
  const { data: attempts } = rows.length
    ? await db()
        .from("exam_attempts")
        .select("exam_id, finished_at")
        .in(
          "exam_id",
          rows.map((r) => r.id),
        )
    : { data: [] };
  const groupName = new Map(classes.map((c) => [c.id, c.name]));

  return (
    <>
      <PageHeader title="Imtihonlar" mascot="wow" subtitle="Vaqt chegarali nazorat testlari. Natija jurnalga avtomatik tushadi." />

      {classes.length === 0 ? (
        <EmptyState>Avval «Guruhlar» bo'limida guruh yarating.</EmptyState>
      ) : (
        <>
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900">
              <Plus size={18} className="text-primary-text" /> Yangi imtihon
            </h2>
            <ActionForm action={createExam} submitLabel="Yaratish va savollar qo'shish">
              <ExamSettingsFields classes={classes} defaultClass={current} />
            </ActionForm>
          </section>

          <div className="mt-6">
            <ClassFilter classes={classes} current={current} basePath="/teacher/exams" allowAll />
          </div>

          {rows.length === 0 ? (
            <EmptyState face="think">Hali imtihon yo'q.</EmptyState>
          ) : (
            <div className="card overflow-hidden">
              <ul className="divide-y divide-zinc-200">
                {rows.map((e) => {
                  const done = (attempts ?? []).filter((a) => a.exam_id === e.id && a.finished_at).length;
                  const state = availability(e);
                  return (
                    <li key={e.id}>
                      <Link href={`/teacher/exams/${e.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-50">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                          <Timer size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-zinc-900">{e.title}</span>
                            <span className="badge badge-gray">{groupName.get(e.class_id)}</span>
                            {!e.published ? (
                              <span className="badge badge-amber">Qoralama</span>
                            ) : state === "open" ? (
                              <span className="badge badge-green">Ochiq</span>
                            ) : state === "upcoming" ? (
                              <span className="badge badge-blue">Kutilmoqda</span>
                            ) : (
                              <span className="badge badge-gray">Yopilgan</span>
                            )}
                          </div>
                          <div className="mt-0.5 text-sm text-zinc-500">
                            {e.questions.length} ta savol · {e.duration_min} daqiqa · topshirdi: {done}
                            {e.closes_at ? ` · ${formatDateTime(e.closes_at)} gacha` : ""}
                          </div>
                        </div>
                        <ChevronRight size={18} className="text-zinc-400" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </>
      )}
    </>
  );
}
