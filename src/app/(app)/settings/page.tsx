import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getEconomy } from "@/lib/economy";
import { ATTENDANCE_XP, HOMEWORK_XP } from "@/lib/gamification";
import { PageHeader } from "@/components/AppShell";
import { AppearanceSettings } from "@/components/AppearanceSettings";

export default async function SettingsPage() {
  const user = await requireUser();
  const econ = user.role === "teacher" ? await getEconomy() : null;
  return (
    <>
      <PageHeader title="Sozlamalar" mascot="cool" subtitle={econ ? "Markaz qoidalari va sayt ko'rinishi." : "Saytni o'zingizga moslang: rejim va fon."} />
      {econ && (
        <Link href="/teacher/economy" className="card card-hover mb-6 flex items-center gap-4 p-4 sm:p-5">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-2xl text-white shadow-[0_3px_0_#c2490a]">🐭</span>
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-zinc-900">Sichqon va XP qoidalari</div>
            <div className="text-sm text-zinc-500">
              Darsga keldi +{ATTENDANCE_XP.present} XP · vazifa +{HOMEWORK_XP} XP · {econ.xpPerPack} XP = {econ.micePerPack} 🐭
            </div>
          </div>
          <ChevronRight size={20} className="shrink-0 text-zinc-400" />
        </Link>
      )}
      <AppearanceSettings />
    </>
  );
}
