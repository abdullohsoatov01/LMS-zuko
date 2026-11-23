import { Trash2 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db, type GradeRow } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { KIND_LABEL, average, averageClass } from "@/lib/grades";
import { getClassmates, getTeacherClasses } from "@/lib/queries";
import { formatShortDate } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { ActionButton, ActionForm, Field } from "@/components/Forms";
import { GradePicker } from "@/components/GradePicker";
import { GradePill } from "@/components/Widgets";
import { ClassFilter } from "@/components/teacher/ClassFilter";
import { addGrade, deleteGrade } from "./actions";

export default async function GradebookPage({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const { class: classParam } = await searchParams;
  const cls = classes.find((c) => c.id === classParam) ?? classes[0];

  if (!cls) {
    return (
      <>
        <PageHeader title="Jurnal" mascot="think" />
        <EmptyState>Avval «Guruhlar» bo'limida guruh yarating.</EmptyState>
      </>
    );
  }

  const [students, { data }] = await Promise.all([
    getClassmates(cls.id),
    db().from("grades").select("*").eq("class_id", cls.id).order("date").order("created_at"),
  ]);
  const grades = (data ?? []) as GradeRow[];
  const sorted = [...students].sort((a, b) => a.full_name.localeCompare(b.full_name));
  const dates = [...new Set(grades.map((g) => g.date))].slice(-14);
  const recent = [...grades].reverse().slice(0, 15);
  const nameOf = new Map(students.map((s) => [s.id, s.full_name]));

  return (
    <>
      <PageHeader title="Jurnal" mascot="think" subtitle={`${cls.name} · darsdagi, uy vazifasi va imtihon baholari`} />
      <ClassFilter classes={classes} current={cls.id} basePath="/teacher/grades" />

      {sorted.length === 0 ? (
        <EmptyState>Guruhda hali o'quvchi yo'q.</EmptyState>
      ) : (
        <>
          <section className="card p-5">
            <h2 className="mb-4 text-lg font-semibold text-zinc-900">Baho qo'yish</h2>
            <ActionForm action={addGrade} submitLabel="Qo'yish" successText="Baho jurnalga yozildi." resetOnSuccess={false}>
              <input type="hidden" name="class_id" value={cls.id} />
              <div className="grid gap-4 md:grid-cols-[1fr_auto_1fr_auto] md:items-end">
                <Field label="O'quvchi" htmlFor="user_id">
                  <select id="user_id" name="user_id" className="input" required>
                    {sorted.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.full_name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Baho">
                  <GradePicker />
                </Field>
                <Field label="Nima uchun" htmlFor="title">
                  <input id="title" name="title" className="input" maxLength={120} placeholder="Darsdagi faollik" />
                </Field>
                <Field label="Sana" htmlFor="date">
                  <input id="date" name="date" type="date" className="input" defaultValue={todayString()} max={todayString()} />
                </Field>
              </div>
            </ActionForm>
          </section>

          <section className="card mt-4 overflow-x-auto">
            <table className="w-full text-left text-[15px]">
              <thead>
                <tr className="border-b border-zinc-200 text-xs text-zinc-500">
                  <th className="px-4 py-3 font-medium">O'quvchi</th>
                  {dates.map((d) => (
                    <th key={d} className="px-1 py-3 text-center font-medium">
                      {formatShortDate(d)}
                    </th>
                  ))}
                  <th className="px-4 py-3 text-right font-medium">O'rtacha</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {sorted.map((s) => {
                  const mine = grades.filter((g) => g.user_id === s.id);
                  const avg = average(mine);
                  return (
                    <tr key={s.id}>
                      <td className="whitespace-nowrap px-4 py-2 text-zinc-900">
                        <span className="mr-2">{s.avatar}</span>
                        {s.full_name}
                      </td>
                      {dates.map((d) => (
                        <td key={d} className="px-1 py-2 text-center">
                          <div className="flex justify-center gap-0.5">
                            {mine
                              .filter((g) => g.date === d)
                              .map((g) => (
                                <GradePill key={g.id} grade={g.grade} size="sm" title={`${KIND_LABEL[g.kind]}: ${g.title}`} />
                              ))}
                          </div>
                        </td>
                      ))}
                      <td className="px-4 py-2 text-right">
                        <span className={`badge ${averageClass(avg)}`}>{avg ?? "—"}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {dates.length === 0 && (
              <p className="px-4 pb-4 text-sm text-zinc-500">
                Hali baho yo'q. Yuqorida baho qo'ying — uy vazifasi va imtihon baholari ham shu yerga avtomatik tushadi.
              </p>
            )}
          </section>

          {recent.length > 0 && (
            <section className="card mt-4 overflow-hidden">
              <h2 className="border-b border-zinc-200 px-5 py-4 text-lg font-semibold text-zinc-900">Oxirgi baholar</h2>
              <ul className="divide-y divide-zinc-100">
                {recent.map((g) => (
                  <li key={g.id} className="flex items-center gap-3 px-5 py-2.5">
                    <GradePill grade={g.grade} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-[15px] text-zinc-900">{nameOf.get(g.user_id)}</div>
                      <div className="truncate text-xs text-zinc-500">
                        {KIND_LABEL[g.kind]} · {g.title} · {formatShortDate(g.date)}
                      </div>
                    </div>
                    {g.kind === "class" && (
                      <ActionButton
                        action={deleteGrade.bind(null, g.id)}
                        confirmText="Baho o'chirilsinmi?"
                        className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
                        title="O'chirish"
                      >
                        <Trash2 size={15} />
                      </ActionButton>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </>
      )}
    </>
  );
}
