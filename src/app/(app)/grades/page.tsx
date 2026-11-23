import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db, type GradeKind, type GradeRow } from "@/lib/db";
import { KIND_LABEL, average, averageClass } from "@/lib/grades";
import { formatShortDate } from "@/lib/schedule";
import { EmptyState, PageHeader } from "@/components/AppShell";
import { Mascot } from "@/components/Mascot";
import { GradePill } from "@/components/Widgets";

const KINDS: GradeKind[] = ["class", "homework", "exam"];

export default async function MyGradesPage() {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher/grades");

  const { data } = await db().from("grades").select("*").eq("user_id", user.id).order("date", { ascending: false });
  const grades = (data ?? []) as GradeRow[];
  const avg = average(grades);

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Baholarim" mascot={avg && avg >= 4.5 ? "cool" : "proud"} subtitle="Darsdagi, uy vazifasi va imtihon baholari" />

      {grades.length === 0 ? (
        <EmptyState face="kind">Hali baho yo'q. O'qituvching baho qo'yganda shu yerda chiqadi.</EmptyState>
      ) : (
        <>
          <section className="card flex flex-col items-center gap-4 p-5 sm:flex-row">
            <Mascot
              pose={avg && avg >= 4.5 ? "dance" : avg && avg >= 4 ? "jump" : "sit"}
              face={avg && avg >= 4.5 ? "cool" : avg && avg >= 4 ? "happy" : "kind"}
              className="w-24"
            />
            <div className="flex-1 text-center sm:text-left">
              <div className="eyebrow">O'rtacha baho</div>
              <div className="mt-1 flex items-center justify-center gap-3 sm:justify-start">
                <span className={`badge ${averageClass(avg)} px-3 py-1 text-2xl font-bold`}>{avg}</span>
                <span className="text-[15px] text-zinc-600">
                  {avg! >= 4.5 ? "A'lochi! Men sen bilan faxrlanaman 😎" : avg! >= 3.5 ? "Yaxshi! Yana ozgina harakat — va 5!" : "Birga ishlaymiz — hammasi o'xshaydi!"}
                </span>
              </div>
            </div>
          </section>

          <div className="mt-4 grid grid-cols-3 gap-3">
            {KINDS.map((k) => {
              const a = average(grades.filter((g) => g.kind === k));
              return (
                <div key={k} className="card p-4 text-center">
                  <div className="eyebrow">{KIND_LABEL[k]}</div>
                  <div className="mt-1 text-xl font-semibold text-zinc-900">{a ?? "—"}</div>
                </div>
              );
            })}
          </div>

          <section className="card mt-4 overflow-hidden">
            <ul className="divide-y divide-zinc-100">
              {grades.map((g) => (
                <li key={g.id} className="flex items-center gap-3 px-5 py-3">
                  <GradePill grade={g.grade} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate font-medium text-zinc-900">{g.title}</div>
                    <div className="text-sm text-zinc-500">{KIND_LABEL[g.kind]}</div>
                  </div>
                  <span className="text-sm text-zinc-400">{formatShortDate(g.date)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
