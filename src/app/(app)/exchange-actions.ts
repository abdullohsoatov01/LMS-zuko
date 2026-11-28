"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { getEconomy } from "@/lib/economy";
import { watchMonthlyMice } from "@/lib/mice-watch";

export type ExchangeResult = { error?: string; mice?: number; spendable?: number; gained?: number };

/**
 * Exchanges `packs` × xpPerPack XP for `packs` × micePerPack mice (rates from the teacher's economy settings). Only spent_xp grows, so the leaderboard XP stays.
 * Optimistic update on the read values, so two clicks at once can't spend the same XP twice.
 */
export async function exchangeXp(packs: number): Promise<ExchangeResult> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Faqat o'quvchilar almashtira oladi." };
  const econ = await getEconomy();
  if (econ.micePerPack <= 0) return { error: "Almashtirish hozir o'chirilgan." };
  const n = Math.floor(Number(packs));
  if (!Number.isInteger(n) || n < 1 || n > 1000) return { error: "Miqdorni tanlang." };

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await db().from("users").select("xp, spent_xp, mice").eq("id", user.id).single();
    if (error || !row) return { error: "Bazada sichqonlar ustuni yo'q. schema.sql ni ishga tushiring." };
    const xp = row.xp as number;
    const spent = (row.spent_xp as number | null) ?? 0;
    const mice = (row.mice as number | null) ?? 0;
    const cost = n * econ.xpPerPack;
    if (xp - spent < cost) return { error: `XP yetmaydi: ${xp - spent} XP bor, ${cost} XP kerak.` };

    const { data: updated } = await db()
      .from("users")
      .update({ spent_xp: spent + cost, mice: mice + n * econ.micePerPack })
      .eq("id", user.id)
      .eq("spent_xp", spent)
      .eq("mice", mice)
      .select("id");
    if (updated?.length) {
      await db()
        .from("mouse_events")
        .insert({ user_id: user.id, amount: n * econ.micePerPack, reason: `${cost} XP almashtirildi` });
      await watchMonthlyMice(user.id);
      revalidatePath("/", "layout");
      return { mice: mice + n * econ.micePerPack, spendable: xp - spent - cost, gained: n * econ.micePerPack };
    }
  }
  return { error: "Qaytadan urinib ko'ring." };
}
