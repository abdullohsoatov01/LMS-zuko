import Link from "next/link";
import { BookOpen, ChevronRight, Lock, Plus } from "lucide-react";
import { COURSES } from "@/content";
import { requireTeacher } from "@/lib/auth";
import { db, type CourseRow } from "@/lib/db";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionForm, Field } from "@/components/Forms";
import { createCourse } from "./actions";

export default async function CourseEditorListPage() {
  const teacher = await requireTeacher();
  const { data } = await db().from("courses").select("*").eq("teacher_id", teacher.id).order("created_at", { ascending: false });
  const rows = (data ?? []) as CourseRow[];

  return (
    <>
      <PageHeader title="Kurs muharriri" mascot="cool" subtitle="O'z kurslaringizni yarating: matn, test, tartiblash, guruhlash va Python topshiriqlari." />

      <section className="card p-5">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900">
          <Plus size={18} className="text-primary-text" /> Yangi kurs
        </h2>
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
      </section>

      <h2 className="mb-3 mt-8 text-lg font-semibold text-zinc-900">Mening kurslarim</h2>
      {rows.length === 0 ? (
        <EmptyState pose="sit" face="happy">Hali o'z kursingiz yo'q. Yuqorida birinchisini yarating — darslarni birga qo'shamiz!</EmptyState>
      ) : (
        <div className="card overflow-hidden">
          <ul className="divide-y divide-zinc-200">
            {rows.map((c) => {
              const lessons = Array.isArray(c.lessons) ? c.lessons.length : 0;
              return (
                <li key={c.id}>
                  <Link href={`/teacher/courses/${c.id}`} className="flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-50">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-2xl">{c.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-medium text-zinc-900">{c.title}</span>
                        {c.published ? <span className="badge badge-green">E'lon qilingan</span> : <span className="badge badge-amber">Qoralama</span>}
                      </div>
                      <div className="text-sm text-zinc-500">
                        {lessons} ta dars · o'zgartirildi {formatDateTime(c.updated_at)}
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

      <h2 className="mb-3 mt-8 text-lg font-semibold text-zinc-900">Tayyor kurslar</h2>
      <div className="card overflow-hidden">
        <ul className="divide-y divide-zinc-200">
          {COURSES.map((c) => (
            <li key={c.id} className="flex items-center gap-4 px-5 py-4">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-zinc-100 text-2xl">{c.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-zinc-900">{c.title}</div>
                <div className="flex items-center gap-1 text-sm text-zinc-500">
                  <Lock size={12} /> {c.lessons.length} ta dars · kod fayllarida saqlanadi
                </div>
              </div>
              <Link href={`/courses/${c.id}`} className="btn btn-outline btn-sm">
                <BookOpen size={14} /> Ko'rish
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
