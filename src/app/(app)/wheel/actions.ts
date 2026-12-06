"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { watchMonthlyMice } from "@/lib/mice-watch";
import { OWN } from "@/lib/wardrobe";
import { wheelItemPool } from "@/lib/wardrobe-items";
import { FREE_PREFIX, LOG_PREFIX, SPIN_COST, pickPrize, prizeCode, segmentOf, type Prize } from "@/lib/wheel";

export type SpinResult = { error?: string; prize?: Prize; segment?: number; spendable?: number };

const UNIQUE_VIOLATION = "23505";

/** Takes SPIN_COST XP (spent_xp grows, xp stays). Same optimistic pattern as exchangeXp. */
async function chargeXp(userId: string): Promise<{ error?: string }> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row, error } = await db().from("users").select("xp, spent_xp").eq("id", userId).single();
    if (error || !row) return { error: "Bazaga ulanib bo'lmadi." };
    const xp = row.xp as number;
    const spent = (row.spent_xp as number | null) ?? 0;
    if (xp - spent < SPIN_COST) return { error: `XP yetmaydi: ${Math.max(0, xp - spent)} XP bor, ${SPIN_COST} XP kerak.` };
    const { data: updated } = await db()
      .from("users")
      .update({ spent_xp: spent + SPIN_COST })
      .eq("id", userId)
      .eq("spent_xp", spent)
      .select("id");
    if (updated?.length) return {};
  }
  return { error: "Qaytadan urinib ko'ring." };
}

/** Adds to a counter column (mice or xp) without losing a parallel update. */
async function bump(userId: string, col: "mice" | "xp", delta: number) {
  for (let attempt = 0; attempt < 5; attempt++) {
    const { data: row } = await db().from("users").select(col).eq("id", userId).single();
    const cur = ((row as Record<string, number | null> | null)?.[col] ?? 0) as number;
    const { data: updated } = await db()
      .from("users")
      .update({ [col]: cur + delta })
      .eq("id", userId)
      .eq(col, cur)
      .select("id");
    if (updated?.length) return;
  }
  // Very busy row: give the prize anyway rather than lose it.
  const { data: row } = await db().from("users").select(col).eq("id", userId).single();
  await db()
    .from("users")
    .update({ [col]: (((row as Record<string, number | null> | null)?.[col] ?? 0) as number) + delta })
    .eq("id", userId);
}

async function grant(userId: string, prize: Prize): Promise<Prize> {
  if (prize.kind === "item") {
    const { error } = await db().from("achievements").insert({ user_id: userId, badge_id: `${OWN}${prize.itemId}` });
    // Already owned (two spins at once) or a DB hiccup: give mice instead so the spin is never empty.
    if (!error) return prize;
    return grant(userId, { kind: "mice", amount: 2 });
  }
  if (prize.kind === "xp") {
    await bump(userId, "xp", prize.amount);
    return prize;
  }
  await bump(userId, "mice", prize.amount);
  await db().from("mouse_events").insert({ user_id: userId, amount: prize.amount, reason: "Baraban" });
  await watchMonthlyMice(userId);
  return prize;
}

/**
 * One spin. «free» claims today's free spin (the achievements primary key makes a second claim fail);
 * «paid» costs SPIN_COST XP. The server alone decides the prize.
 */
export async function spinWheel(mode: "free" | "paid"): Promise<SpinResult> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Barabanni faqat o'quvchilar aylantira oladi." };

  if (mode === "free") {
    const { error } = await db().from("achievements").insert({ user_id: user.id, badge_id: `${FREE_PREFIX}${todayString()}` });
    if (error) return { error: error.code === UNIQUE_VIOLATION ? "Bugungi bepul aylantirish ishlatilgan." : "Bazaga ulanib bo'lmadi." };
  } else {
    const paid = await chargeXp(user.id);
    if (paid.error) return { error: paid.error };
  }

  const { data: rows } = await db().from("achievements").select("badge_id").eq("user_id", user.id).like("badge_id", `${OWN}%`);
  const owned = (rows ?? []).map((r) => (r.badge_id as string).slice(OWN.length));
  const prize = await grant(user.id, pickPrize(wheelItemPool(owned)));

  const stamp = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  await db().from("achievements").insert({ user_id: user.id, badge_id: `${LOG_PREFIX}${stamp}:${prizeCode(prize)}` });

  const { data: me } = await db().from("users").select("xp, spent_xp").eq("id", user.id).single();
  const spendable = me ? Math.max(0, (me.xp as number) - ((me.spent_xp as number | null) ?? 0)) : undefined;

  revalidatePath("/", "layout");
  return { prize, segment: segmentOf(prize), spendable };
}
