"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { MICE_PER_PACK, XP_PER_PACK } from "@/lib/xp-exchange";

export type ExchangeResult = { error?: string; mice?: number; spendable?: number; gained?: number };

/**
 * Exchanges `packs` × XP_PER_PACK XP for `packs` × MICE_PER_PACK mice. Only spent_xp grows, so the leaderboard XP stays.
 * Optimistic update on the read values, so two clicks at once can't spend the same XP twice.
 */
export async function exchangeXp(packs: number): Promise<ExchangeResult> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Faqat o'quvchilar almashtira oladi." };
  const n = Math.floor(Number(packs));
  if (!Number.isInteger(n) || n < 1 || n > 1000) return { error: "Miqdorni tanlang." };

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await db().from("users").select("xp, spent_xp, mice").eq("id", user.id).single();
    if (error || !row) return { error: "Bazada sichqonlar ustuni yo'q. schema.sql ni ishga tushiring." };
    const xp = row.xp as number;
    const spent = (row.spent_xp as number | null) ?? 0;
    const mice = (row.mice as number | null) ?? 0;
    const cost = n * XP_PER_PACK;
    if (xp - spent < cost) return { error: `XP yetmaydi: ${xp - spent} XP bor, ${cost} XP kerak.` };

    const { data: updated } = await db()
      .from("users")
      .update({ spent_xp: spent + cost, mice: mice + n * MICE_PER_PACK })
      .eq("id", user.id)
      .eq("spent_xp", spent)
      .eq("mice", mice)
      .select("id");
    if (updated?.length) {
      await db()
        .from("mouse_events")
        .insert({ user_id: user.id, amount: n * MICE_PER_PACK, reason: `${cost} XP almashtirildi` });
      revalidatePath("/", "layout");
      return { mice: mice + n * MICE_PER_PACK, spendable: xp - spent - cost, gained: n * MICE_PER_PACK };
    }
  }
  return { error: "Qaytadan urinib ko'ring." };
}
