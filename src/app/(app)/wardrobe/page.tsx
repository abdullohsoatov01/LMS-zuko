import { redirect } from "next/navigation";
import { Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getPet } from "@/lib/pet";
import { petPrices } from "@/lib/pet-rules";
import { getEconomy } from "@/lib/economy";
import { getWardrobe } from "@/lib/wardrobe";
import { ITEMS, frameClass, nameClass } from "@/lib/wardrobe-items";
import { spendableXp } from "@/lib/xp-exchange";
import { PetStage } from "@/components/PetStage";
import { QuestCard } from "@/components/QuestCard";
import { getQuest } from "@/lib/quests";
import { WardrobeShop } from "@/components/WardrobeShop";
import { Avatar } from "@/components/Avatar";

export const metadata = { title: "Zuko garderobi" };

export default async function WardrobePage() {
  const user = await requireUser();
  if (user.role !== "student") redirect("/teacher");
  const [{ owned, wear }, pet, { data: me }, quest] = await Promise.all([
    getWardrobe(user.id),
    getPet(user.id),
    db().from("users").select("mice").eq("id", user.id).single(),
    getQuest(user.id),
  ]);
  const spendable = spendableXp(user);
  const firstName = user.full_name.split(" ")[0];
  const mice = (me?.mice as number | null) ?? 0;

  return (
    <>
      <header className="mb-5 flex items-center gap-3">
        <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-surface text-2xl shadow-sm ${frameClass(wear)}`}><Avatar value={user.avatar} /></span>
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-xl font-bold leading-tight text-zinc-900 sm:text-3xl">Zuko garderobi</h1>
          <p className="truncate text-sm text-zinc-500">
            <span className={nameClass(wear)}>{firstName}</span> · 🧺 {owned.length}/{ITEMS.length}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 rounded-full bg-primary px-3 py-1.5 font-display text-sm font-bold text-white shadow-sm sm:px-4 sm:py-2 sm:text-base">
          <Zap size={17} className="text-[#ffd23f]" /> {spendable} XP
        </div>
      </header>

      <QuestCard quest={quest} />

      <PetStage pet={pet} mice={mice} tricks={owned.filter((id) => id.startsWith("trick-"))} prices={petPrices(await getEconomy())} car={wear.car} house={wear.house} />

      <div id="shop" className="mb-3 flex scroll-mt-20 items-baseline justify-between gap-3">
        <h2 className="font-display text-xl font-bold text-zinc-900">Do'kon</h2>
        <span className="text-xs text-zinc-500" title="Reyting va daraja kamaymaydi; olingan narsa abadiy sizniki">⚡ XP bilan · abadiy sizniki</span>
      </div>
      <WardrobeShop owned={owned} wear={wear} spendable={spendable} avatar={user.avatar} firstName={firstName} />
    </>
  );
}
