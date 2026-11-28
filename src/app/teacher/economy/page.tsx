import Link from "next/link";
import { BarChart3 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { getEconomy } from "@/lib/economy";
import { getTeacherClasses } from "@/lib/queries";
import { getTestStudentIds } from "@/lib/test-students";
import { PageHeader } from "@/components/AppShell";
import { EconomyForm } from "@/components/teacher/EconomyForm";

export const metadata = { title: "Iqtisod sozlamalari" };

/** Sichqon va XP qoidalari: the teacher changes every number of the mice economy here. */
export default async function EconomyPage() {
  const teacher = await requireTeacher();
  const [econ, classes] = await Promise.all([getEconomy(), getTeacherClasses(teacher.id)]);

  // Numbers for the live estimate: lessons a month, the average fee, and how much XP a student earns a month.
  const days = classes.map((c) => (Array.isArray(c.days) ? c.days.length : 3)).filter(Boolean);
  const lessonsPerMonth = Math.round(((days.length ? days.reduce((a, b) => a + b, 0) / days.length : 3) * 52) / 12);
  const fees = classes.map((c) => c.monthly_fee ?? 0).filter((f) => f > 0);
  const avgFee = fees.length ? fees.reduce((a, b) => a + b, 0) / fees.length : 0;
  const { data: studentData } = classes.length
    ? await db()
        .from("users")
        .select("id, xp, created_at")
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
        .eq("role", "student")
        .eq("status", "active")
    : { data: [] };
  const all = (studentData ?? []) as { id: string; xp: number; created_at: string }[];
  const test = await getTestStudentIds(all.map((s) => s.id));
  const real = all.filter((s) => !test.has(s.id));
  const avgXp = real.length
    ? real.reduce((n, s) => n + s.xp / Math.max(1, (Date.now() - Date.parse(s.created_at)) / (30 * 86400e3)), 0) / real.length
    : 0;

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="Iqtisod sozlamalari"
        mascot="think"
        subtitle="Sichqon va XP qoidalari — raqamni o'zgartiring, xarajat darhol hisoblanadi"
        actions={
          <Link href="/teacher/shop/report" className="btn btn-outline btn-sm">
            <BarChart3 size={15} /> Sichqon hisoboti
          </Link>
        }
      />
      <EconomyForm initial={econ} lessonsPerMonth={lessonsPerMonth || 12} avgFee={avgFee} avgXp={Math.round(avgXp)} />
    </div>
  );
}
