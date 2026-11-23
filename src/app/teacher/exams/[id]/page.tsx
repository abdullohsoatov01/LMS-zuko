import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Eye, EyeOff, RotateCcw, Trash2 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type ExamAttemptRow, type ExamRow } from "@/lib/db";
import { attemptDeadline, availability, finalizeAttempt, isOverdue } from "@/lib/exams";
import { ownClass } from "@/lib/guards";
import { getClassmates } from "@/lib/queries";
import { formatDateTime } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionButton, ActionForm } from "@/components/Forms";
import { GradePill } from "@/components/Widgets";
import { ExamEditor } from "@/components/teacher/ExamEditor";
import { ExamSettingsFields } from "@/components/teacher/ExamSettingsFields";
import { deleteExam, resetAttempt, saveExamQuestions, setExamPublished, updateExam } from "../actions";

type Tab = "questions" | "results" | "settings";

export default async function ExamPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { id } = await params;
  const { tab: tabParam } = await searchParams;
  const teacher = await requireTeacher();
  const { data } = await db().from("exams").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const exam = data as ExamRow;
  const cls = await ownClass(teacher.id, exam.class_id).catch(() => null);
  if (!cls) notFound();

  const tab: Tab = tabParam === "results" || tabParam === "settings" ? tabParam : "questions";
  const [students, { data: attemptData }] = await Promise.all([
    getClassmates(cls.id),
    db().from("exam_attempts").select("*").eq("exam_id", id),
  ]);
  // Students who ran out of time without pressing "finish" get scored here.
  const attempts = await Promise.all(
    ((attemptData ?? []) as ExamAttemptRow[]).map((a) =>
      !a.finished_at && isOverdue(attemptDeadline(exam, a)) ? finalizeAttempt(exam, a) : a,
    ),
  );
  const byUser = new Map(attempts.map((a) => [a.user_id, a]));
  const finished = attempts.filter((a) => a.finished_at);
  const avg = finished.length ? Math.round((finished.reduce((n, a) => n + (a.grade ?? 0), 0) / finished.length) * 10) / 10 : null;
  const state = availability(exam);

  const tabs: { id: Tab; label: string }[] = [
    { id: "questions", label: `Savollar (${exam.questions.length})` },
    { id: "results", label: `Natijalar (${finished.length}/${students.length})` },
    { id: "settings", label: "Sozlamalar" },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <Link href="/teacher/exams" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Imtihonlar
      </Link>
      <PageHeader
        title={exam.title}
        mascot="wow"
        subtitle={`${cls.name} · ${exam.duration_min} daqiqa${exam.closes_at ? ` · ${formatDateTime(exam.closes_at)} gacha` : ""}`}
        actions={
          exam.published ? (
            <ActionButton
              action={setExamPublished.bind(null, exam.id, false)}
              confirmText="Imtihon o'quvchilardan yashirilsinmi?"
              className="btn btn-outline"
            >
              <EyeOff size={16} /> Yashirish
            </ActionButton>
          ) : (
            <ActionButton
              action={setExamPublished.bind(null, exam.id, true)}
              confirmText={exam.questions.length ? "Imtihon o'quvchilarga e'lon qilinsinmi?" : undefined}
              className="btn btn-success"
            >
              <Eye size={16} /> E'lon qilish
            </ActionButton>
          )
        }
      />

      {!exam.published && (
        <p className="mb-4 rounded-lg bg-amber-50 px-4 py-2.5 text-sm text-amber-700">
          Bu qoralama: o'quvchilar hali ko'rmaydi. Savollarni saqlang va «E'lon qilish»ni bosing.
          {exam.questions.length === 0 && " (Kamida bitta savol kerak.)"}
        </p>
      )}
      {exam.published && (
        <p className="mb-4 text-sm text-zinc-500">
          Holat:{" "}
          <b className="text-zinc-900">{state === "open" ? "ochiq" : state === "upcoming" ? "hali ochilmagan" : "yopilgan"}</b>
          {avg !== null && (
            <>
              {" "}
              · o'rtacha baho: <b className="text-zinc-900">{avg}</b>
            </>
          )}
        </p>
      )}

      <div className="mb-5 inline-flex rounded-lg border border-zinc-200 bg-zinc-100/70 p-1">
        {tabs.map((t) => (
          <Link
            key={t.id}
            href={`?tab=${t.id}`}
            className={`rounded-md px-3.5 py-1.5 text-[15px] transition ${
              tab === t.id ? "bg-surface font-medium text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "questions" && <ExamEditor initial={exam.questions} save={saveExamQuestions.bind(null, exam.id)} />}

      {tab === "settings" && (
        <>
          <section className="card p-5">
            <ActionForm action={updateExam} submitLabel="Saqlash" successText="Saqlandi." resetOnSuccess={false}>
              <input type="hidden" name="exam_id" value={exam.id} />
              <ExamSettingsFields exam={exam} />
            </ActionForm>
          </section>
          <div className="mt-4 flex justify-end">
            <ActionButton
              action={deleteExam.bind(null, exam.id)}
              confirmText="Imtihon, barcha natijalar va baholar o'chirilsinmi?"
              className="btn btn-outline text-rose-600 hover:bg-rose-50"
            >
              <Trash2 size={16} /> Imtihonni o'chirish
            </ActionButton>
          </div>
        </>
      )}

      {tab === "results" &&
        (students.length === 0 ? (
          <EmptyState>Guruhda hali o'quvchi yo'q.</EmptyState>
        ) : (
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-[15px]">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500">
                  <th className="px-4 py-3 font-medium">O'quvchi</th>
                  <th className="px-4 py-3 font-medium">Holat</th>
                  <th className="px-4 py-3 font-medium">Ball</th>
                  <th className="px-4 py-3 font-medium">Baho</th>
                  <th className="px-4 py-3 font-medium">Vaqt</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {[...students]
                  .sort((a, b) => a.full_name.localeCompare(b.full_name))
                  .map((s) => {
                    const a = byUser.get(s.id);
                    const minutes =
                      a?.finished_at &&
                      Math.max(1, Math.round((new Date(a.finished_at).getTime() - new Date(a.started_at).getTime()) / 60000));
                    return (
                      <tr key={s.id}>
                        <td className="whitespace-nowrap px-4 py-2.5 text-zinc-900">
                          <span className="mr-2">{s.avatar}</span>
                          {s.full_name}
                        </td>
                        <td className="px-4 py-2.5">
                          {!a ? (
                            <span className="badge badge-gray">Boshlamagan</span>
                          ) : a.finished_at ? (
                            <span className="badge badge-green">Topshirdi</span>
                          ) : (
                            <span className="badge badge-amber">Yozmoqda...</span>
                          )}
                        </td>
                        <td className="px-4 py-2.5">{a?.finished_at ? `${a.score} / ${a.max_score}` : "—"}</td>
                        <td className="px-4 py-2.5">{a?.grade ? <GradePill grade={a.grade} size="sm" /> : "—"}</td>
                        <td className="px-4 py-2.5 text-zinc-500">{minutes ? `${minutes} daq.` : "—"}</td>
                        <td className="px-4 py-2.5 text-right">
                          {a && (
                            <ActionButton
                              action={resetAttempt.bind(null, exam.id, s.id)}
                              confirmText={`${s.full_name} imtihonni qaytadan topshirsinmi? Natija va baho o'chadi.`}
                              className="btn btn-ghost btn-sm px-2"
                              title="Qayta topshirishga ruxsat"
                            >
                              <RotateCcw size={15} />
                            </ActionButton>
                          )}
                        </td>
                      </tr>
                    );
                  })}
              </tbody>
            </table>
          </div>
        ))}
    </div>
  );
}
