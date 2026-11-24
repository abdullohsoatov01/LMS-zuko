"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OWN, WEAR, getWardrobe } from "@/lib/wardrobe";
import { itemById, type Slot } from "@/lib/wardrobe-items";

export type WardrobeResult = { error?: string; spendable?: number };

/** Puts an owned item on (or takes the slot off with null). Wallpapers are chosen per device instead. */
async function setWear(userId: string, slot: Slot, itemId: string | null) {
  await db().from("achievements").delete().eq("user_id", userId).like("badge_id", `${WEAR}${slot}:%`);
  if (itemId) await db().from("achievements").insert({ user_id: userId, badge_id: `${WEAR}${slot}:${itemId}` });
}

/**
 * Buys an item with XP and puts it on. Only users.spent_xp grows, so level and leaderboard stay.
 * The update is conditional on the values just read, so a double click can't pay twice.
 */
export async function buyItem(itemId: string): Promise<WardrobeResult> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Garderob o'quvchilar uchun." };
  const item = itemById(itemId);
  if (!item) return { error: "Bunday narsa yo'q." };
  const { owned } = await getWardrobe(user.id);
  if (owned.includes(item.id)) return { error: "Bu sizda allaqachon bor." };

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row } = await db().from("users").select("xp, spent_xp").eq("id", user.id).single();
    if (!row) return { error: "Topilmadi." };
    const xp = row.xp as number;
    const spent = (row.spent_xp as number | null) ?? 0;
    if (xp - spent < item.price) return { error: `XP yetmaydi: yana ${item.price - (xp - spent)} XP kerak.` };
    const { data: updated } = await db()
      .from("users")
      .update({ spent_xp: spent + item.price })
      .eq("id", user.id)
      .eq("spent_xp", spent)
      .select("id");
    if (!updated?.length) continue;
    const { error } = await db().from("achievements").insert({ user_id: user.id, badge_id: `${OWN}${item.id}` });
    if (error) {
      // Couldn't record it: give the XP back.
      await db().from("users").update({ spent_xp: spent }).eq("id", user.id);
      return { error: "Saqlab bo'lmadi, qaytadan urinib ko'ring." };
    }
    if (item.slot !== "bg") await setWear(user.id, item.slot, item.id);
    revalidatePath("/", "layout");
    return { spendable: xp - spent - item.price };
  }
  return { error: "Qaytadan urinib ko'ring." };
}

export async function wearItem(slot: Slot, itemId: string | null): Promise<WardrobeResult> {
  const user = await requireUser();
  if (user.role !== "student" || slot === "bg") return { error: "Mumkin emas." };
  if (itemId) {
    const item = itemById(itemId);
    const { owned } = await getWardrobe(user.id);
    if (!item || item.slot !== slot || !owned.includes(item.id)) return { error: "Avval sotib oling." };
  }
  await setWear(user.id, slot, itemId);
  revalidatePath("/", "layout");
  return {};
}
