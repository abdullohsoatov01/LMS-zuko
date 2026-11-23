import Link from "next/link";
import { CalendarClock, ChevronRight, ClipboardList, Plus } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type AssignmentRow } from "@/lib/db";
import { getTeacherClasses } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionForm, Field } from "@/components/Forms";
import { ClassFilter, GroupSelect } from "@/components/teacher/ClassFilter";
import { createAssignment } from "./actions";

export default async function TeacherHomeworkPage({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const { class: classParam } = await searchParams;
  const current = classes.find((c) => c.id === classParam)?.id ?? null;
  const ids = current ? [current] : classes.map((c) => c.id);

  const { data } = ids.length
    ? await db().from("assignments").select("*").in("class_id", ids).order("created_at", { ascending: false })
    : { data: [] };
  const rows = (data ?? []) as AssignmentRow[];

  const [{ data: subs }, { data: students }] = rows.length
    ? await Promise.all([
        db()
          .from("submissions")
          .select("assignment_id, grade")
          .in(
            "assignment_id",
            rows.map((r) => r.id),
          ),
        db().from("users").select("class_id").eq("role", "student").in("class_id", ids),
      ])
    : [{ data: [] }, { data: [] }];
  const groupSize = (classId: string) => (students ?? []).filter((s) => s.class_id === classId).length;
  const groupName = new Map(classes.map((c) => [c.id, c.name]));
  const now = new Date().toISOString();

  return (
    <>
      <PageHeader title="Uy vazifalari" mascot="think" subtitle="Vazifa bering, javoblarni tekshiring va baho qo'ying." />

      {classes.length === 0 ? (
        <EmptyState>Avval «Guruhlar» bo'limida guruh yarating — keyin vazifa berish mumkin bo'ladi.</EmptyState>
      ) : (
        <>
          <section className="card p-5">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-semibold text-zinc-900">
              <Plus size={18} className="text-primary-text" /> Yangi vazifa
            </h2>
            <ActionForm action={createAssignment} submitLabel="Vazifa berish" successText="Vazifa berildi!">
              <div className="grid gap-4 sm:grid-cols-3">
                <Field label="Guruh">
                  <GroupSelect classes={classes} defaultValue={current} />
                </Field>
                <Field label="Nomi" htmlFor="title">
                  <input id="title" name="title" className="input" maxLength={120} required placeholder="3-dars: prompt yozish" />
                </Field>
                <Field label="Muddat (ixtiyoriy)" htmlFor="due_at">
                  <input id="due_at" name="due_at" type="datetime-local" className="input" />
                </Field>
              </div>
              <div className="mt-4">
                <Field label="Topshiriq matni" htmlFor="description" hint="Markdown ishlaydi: **qalin**, ro'yxatlar, havolalar.">
                  <textarea id="description" name="description" rows={5} className="input" maxLength={8000} />
                </Field>
              </div>
            </ActionForm>
          </section>

          <div className="mt-6">
            <ClassFilter classes={classes} current={current} basePath="/teacher/homework" allowAll />
          </div>

          {rows.length === 0 ? (
            <EmptyState face="think">Hali vazifa yo'q. Birinchisini yuqorida bering.</EmptyState>
          ) : (
            <div className="card overflow-hidden">
              <ul className="divide-y divide-zinc-200">
                {rows.map((a) => {
                  const list = (subs ?? []).filter((s) => s.assignment_id === a.id);
                  const toGrade = list.filter((s) => !s.grade).length;
                  const overdue = a.due_at && a.due_at < now;
                  return (
                    <li key={a.id}>
                      <Link
                        href={`/teacher/homework/${a.id}`}
                        className="flex items-center gap-4 px-5 py-4 transition hover:bg-zinc-50"
                      >
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary-text">
                          <ClipboardList size={18} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-medium text-zinc-900">{a.title}</span>
                            <span className="badge badge-gray">{groupName.get(a.class_id)}</span>
                            {toGrade > 0 && <span className="badge badge-amber">{toGrade} ta tekshirilmagan</span>}
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-sm text-zinc-500">
                            <span>
                              Topshirdi: {list.length} / {groupSize(a.class_id)}
                            </span>
                            {a.due_at && (
                              <span className={`flex items-center gap-1 ${overdue ? "text-rose-500" : ""}`}>
                                <CalendarClock size={14} /> {formatDateTime(a.due_at)}
                              </span>
                            )}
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
