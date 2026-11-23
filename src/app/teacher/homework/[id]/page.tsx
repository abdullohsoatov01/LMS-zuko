import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarClock, Trash2 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type AssignmentRow, type SubmissionRow } from "@/lib/db";
import { ownClass } from "@/lib/guards";
import { getClassmates } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionButton, ActionForm } from "@/components/Forms";
import { Markdown } from "@/components/Markdown";
import { GradePill } from "@/components/Widgets";
import { GradePicker } from "@/components/GradePicker";
import { deleteAssignment, gradeSubmission } from "../actions";

export default async function AssignmentPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const teacher = await requireTeacher();
  const { data } = await db().from("assignments").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const assignment = data as AssignmentRow;
  const cls = await ownClass(teacher.id, assignment.class_id).catch(() => null);
  if (!cls) notFound();

  const [students, { data: subData }] = await Promise.all([
    getClassmates(cls.id),
    db().from("submissions").select("*").eq("assignment_id", id),
  ]);
  const subs = new Map(((subData ?? []) as SubmissionRow[]).map((s) => [s.user_id, s]));
  const sorted = [...students].sort((a, b) => a.full_name.localeCompare(b.full_name));

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/teacher/homework" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Vazifalar
      </Link>
      <PageHeader
        title={assignment.title}
        mascot="think"
        subtitle={`${cls.name} · topshirdi ${subs.size} / ${students.length}`}
        actions={
          <ActionButton
            action={deleteAssignment.bind(null, assignment.id)}
            confirmText="Vazifa va barcha javoblar o'chirilsinmi?"
            className="btn btn-outline text-rose-600 hover:bg-rose-50"
          >
            <Trash2 size={16} /> O'chirish
          </ActionButton>
        }
      />

      <section className="card p-5">
        {assignment.due_at && (
          <p className="mb-3 flex items-center gap-1.5 text-sm text-zinc-500">
            <CalendarClock size={15} /> Muddat: {formatDateTime(assignment.due_at)}
          </p>
        )}
        {assignment.description ? (
          <Markdown className="!text-[15px]">{assignment.description}</Markdown>
        ) : (
          <p className="text-sm text-zinc-400">Topshiriq matni yo'q.</p>
        )}
      </section>

      <h2 className="mb-3 mt-8 text-lg font-semibold text-zinc-900">O'quvchilar javoblari</h2>
      {sorted.length === 0 ? (
        <EmptyState>Guruhda hali o'quvchi yo'q.</EmptyState>
      ) : (
        <ul className="space-y-3">
          {sorted.map((s) => {
            const sub = subs.get(s.id);
            const late = sub && assignment.due_at && sub.submitted_at > assignment.due_at;
            return (
              <li key={s.id} className="card p-5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-lg">{s.avatar}</span>
                  <span className="font-semibold text-zinc-900">{s.full_name}</span>
                  {!sub && <span className="badge badge-gray">Topshirmagan</span>}
                  {sub && !sub.grade && <span className="badge badge-amber">Tekshirish kerak</span>}
                  {late && <span className="badge bg-rose-50 text-rose-600">Kechikkan</span>}
                  {sub?.grade && <GradePill grade={sub.grade} size="sm" />}
                  {sub && <span className="ml-auto text-xs text-zinc-400">{formatDateTime(sub.submitted_at)}</span>}
                </div>
                {sub && (
                  <>
                    <div className="mt-3 whitespace-pre-wrap rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-[15px] text-zinc-800">
                      {sub.answer}
                    </div>
                    <ActionForm
                      action={gradeSubmission}
                      submitLabel={sub.grade ? "Bahoni yangilash" : "Baholash"}
                      successText="Baho saqlandi va jurnalga yozildi."
                      resetOnSuccess={false}
                      className="mt-3"
                    >
                      <input type="hidden" name="assignment_id" value={assignment.id} />
                      <input type="hidden" name="user_id" value={s.id} />
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                        <GradePicker defaultValue={sub.grade} />
                        <textarea
                          name="feedback"
                          rows={2}
                          className="input flex-1"
                          placeholder="Izoh (ixtiyoriy): nima yaxshi, nimani tuzatish kerak"
                          defaultValue={sub.feedback ?? ""}
                        />
                      </div>
                    </ActionForm>
                  </>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
