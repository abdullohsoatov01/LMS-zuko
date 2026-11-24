import { redirect } from "next/navigation";
import { Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getWardrobe } from "@/lib/wardrobe";
import { ITEMS, frameClass, nameClass } from "@/lib/wardrobe-items";
import { spendableXp } from "@/lib/xp-exchange";
import { Mascot } from "@/components/Mascot";
import { WardrobeShop } from "@/components/WardrobeShop";

export const metadata = { title: "Zuko garderobi" };

export default async function WardrobePage() {
  const user = await requireUser();
  if (user.role !== "student") redirect("/teacher");
  const { owned, wear } = await getWardrobe(user.id);
  const spendable = spendableXp(user);
  const firstName = user.full_name.split(" ")[0];

  return (
    <>
      <header className="hero relative mb-6 overflow-hidden p-5 sm:p-6">
        <div className="relative flex flex-col items-center gap-5 sm:flex-row">
          <Mascot pose="sit" face="proud" className="w-40 shrink-0 sm:w-44" />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">Zuko garderobi</div>
            <h1 className="mt-1 flex items-center justify-center gap-3 font-display text-2xl font-bold sm:justify-start sm:text-3xl">
              <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 text-2xl ${frameClass(wear)}`}>{user.avatar}</span>
              <span className={`truncate ${nameClass(wear)}`}>{firstName}</span>
            </h1>
            <p className="mt-2 text-[15px] text-[#fff5eb]/80">
              XP'ingni Zuko uchun kiyimga, avatar ramkasiga, ism rangiga va noyob fonlarga sarfla. Reyting va darajang kamaymaydi!
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full bg-white/15 px-4 py-2 font-display text-lg font-bold">
              <Zap size={18} className="text-[#ffd23f]" /> {spendable} XP sarflash mumkin
            </div>
            <p className="mt-2 text-xs text-[#fff5eb]/60">
              Kolleksiya: {owned.length} / {ITEMS.length}
            </p>
          </div>
        </div>
      </header>

      <WardrobeShop owned={owned} wear={wear} spendable={spendable} avatar={user.avatar} firstName={firstName} />
    </>
  );
}
