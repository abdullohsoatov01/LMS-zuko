import Link from "next/link";
import { ChevronRight, PencilRuler, Plus } from "lucide-react";
import { db, type CourseRow } from "@/lib/db";
import { formatDateTime } from "@/lib/schedule";
import { ActionForm, Field } from "@/components/Forms";
import { createCourse } from "@/app/teacher/courses/actions";

/** The course editor inside «Kurslar» (teachers only): create a course and open your own ones to edit. */
export async function CourseEditorPanel({ teacherId }: { teacherId: string }) {
  const { data } = await db().from("courses").select("*").eq("teacher_id", teacherId).order("created_at", { ascending: false });
  const rows = (data ?? []) as CourseRow[];

  return (
    <section id="muharrir" className="card mb-6 overflow-hidden">
      <h2 className="flex items-center gap-2 border-b border-zinc-200 px-5 py-3.5 text-base font-semibold text-zinc-900">
        <PencilRuler size={18} className="text-primary-text" /> Kurs muharriri
        <span className="ml-1 text-sm font-normal text-zinc-500">— matn, test, tartiblash, guruhlash va Python topshiriqlari</span>
      </h2>

      {rows.length > 0 && (
        <ul className="divide-y divide-zinc-100 border-b border-zinc-200">
          {rows.map((c) => {
            const lessons = Array.isArray(c.lessons) ? c.lessons.length : 0;
            return (
              <li key={c.id}>
                <Link href={`/teacher/courses/${c.id}`} className="flex items-center gap-4 px-5 py-3.5 transition hover:bg-zinc-50">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-xl">{c.emoji}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium text-zinc-900">{c.title}</span>
                      {c.published ? <span className="badge badge-green">E'lon qilingan</span> : <span className="badge badge-amber">Qoralama</span>}
                    </div>
                    <div className="text-sm text-zinc-500">
                      {lessons} ta dars · o'zgartirildi {formatDateTime(c.updated_at)}
                    </div>
                  </div>
                  <span className="hidden text-sm font-medium text-primary-text sm:inline">Tahrirlash</span>
                  <ChevronRight size={18} className="text-zinc-400" />
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <details className="group px-5 py-4" open={rows.length === 0}>
        <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-primary-text">
          <Plus size={18} /> Yangi kurs yaratish
        </summary>
        <div className="mt-4">
          <ActionForm action={createCourse} submitLabel="Yaratish">
            <div className="grid gap-4 sm:grid-cols-[90px_1fr]">
              <Field label="Emoji" htmlFor="emoji">
                <input id="emoji" name="emoji" className="input text-center text-xl" defaultValue="📘" maxLength={8} />
              </Field>
              <Field label="Kurs nomi" htmlFor="title">
                <input id="title" name="title" className="input" required maxLength={80} placeholder="Masalan: Scratch asoslari" />
              </Field>
            </div>
            <div className="mt-4">
              <Field label="Qisqa tavsif" htmlFor="description">
                <input id="description" name="description" className="input" maxLength={300} placeholder="Kurs nima haqida" />
              </Field>
            </div>
          </ActionForm>
        </div>
      </details>
    </section>
  );
}
