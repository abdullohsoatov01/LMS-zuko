"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { OWN, WEAR, getWardrobe } from "@/lib/wardrobe";
import { ITEMS, isWearable, itemById, type Slot } from "@/lib/wardrobe-items";
import { getQuest } from "@/lib/quests";
import { getPet } from "@/lib/pet";
import { MAX_FAT, PET_ACTIONS, petPrices, type PetActionId } from "@/lib/pet-rules";
import { getEconomy } from "@/lib/economy";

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
  if (item.wheelOnly) return { error: "Bu faqat omad g'ildiragidan tushadi ✨" };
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
    if (isWearable(item.slot)) await setWear(user.id, item.slot, item.id);
    revalidatePath("/", "layout");
    return { spendable: xp - spent - item.price };
  }
  return { error: "Qaytadan urinib ko'ring." };
}

export type PetResult = { error?: string; mice?: number };

/**
 * Feeds Zuko or takes him to the gym, paid with mice 🐭. Logged in mouse_events (amount −price) with
 * the action's exact reason, which is also what the pet's state is rebuilt from.
 */
export async function petAction(action: PetActionId): Promise<PetResult> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Zuko o'quvchilarniki." };
  const base = PET_ACTIONS[action];
  if (!base) return { error: "Noma'lum amal." };
  const a = { ...base, price: petPrices(await getEconomy())[action] };
  const pet = await getPet(user.id);
  if (a.fat > 0 && pet.fat >= MAX_FAT) return { error: "Zuko to'yib ketdi! 🐷 Endi uni zalga olib bor." };
  if (pet.fat < a.needFat) return { error: a.needFat > 1 ? "Og'ir mashq uchun kuch kerak: avval Zukoni yaxshilab boqing 🍗" : "Och qorin bilan mashq qilmaydi: avval sichqon bering 🐭" };

  for (let attempt = 0; attempt < 3; attempt++) {
    const { data: row } = await db().from("users").select("mice").eq("id", user.id).single();
    const mice = (row?.mice as number | null) ?? 0;
    if (mice < a.price) return { error: `Sichqon yetmaydi: ${a.price} 🐭 kerak, sizda ${mice}.` };
    const { data: updated } = await db().from("users").update({ mice: mice - a.price }).eq("id", user.id).eq("mice", mice).select("id");
    if (!updated?.length) continue;
    await db().from("mouse_events").insert({ user_id: user.id, amount: -a.price, reason: a.reason });
    revalidatePath("/", "layout");
    return { mice: mice - a.price };
  }
  return { error: "Qaytadan urinib ko'ring." };
}

export async function wearItem(slot: Slot, itemId: string | null): Promise<WardrobeResult> {
  const user = await requireUser();
  if (user.role !== "student" || !isWearable(slot)) return { error: "Mumkin emas." };
  if (itemId) {
    const item = itemById(itemId);
    const { owned } = await getWardrobe(user.id);
    if (!item || item.slot !== slot || !owned.includes(item.id)) return { error: "Avval sotib oling." };
  }
  await setWear(user.id, slot, itemId);
  revalidatePath("/", "layout");
  return {};
}

export type QuestClaim = { error?: string; itemId?: string; xp?: number };

/** The weekly quest's reward: a random wardrobe item the student doesn't own yet (or 50 XP if they own all). */
export async function claimQuest(): Promise<QuestClaim> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Topshiriq o'quvchilar uchun." };
  const quest = await getQuest(user.id);
  if (!quest.done) return { error: `Hali tugamagan: ${quest.progress}/${quest.target}.` };
  if (quest.claimed) return { error: "Bu haftaning mukofoti olingan. Keyingi dushanba — yangi topshiriq!" };
  // The claim row first: a double click can't take two rewards (the second insert would duplicate it).
  const { error } = await db().from("achievements").insert({ user_id: user.id, badge_id: `quest:${quest.monday}` });
  if (error) return { error: "Mukofot allaqachon olingan." };

  const { owned } = await getWardrobe(user.id);
  const pool = ITEMS.filter((i) => !owned.includes(i.id) && !i.wheelOnly && i.price <= 260);
  if (pool.length === 0) {
    const { data: row } = await db().from("users").select("xp").eq("id", user.id).single();
    await db().from("users").update({ xp: ((row?.xp as number) ?? 0) + 50 }).eq("id", user.id);
    revalidatePath("/", "layout");
    return { xp: 50 };
  }
  const item = pool[Math.floor(Math.random() * pool.length)];
  await db().from("achievements").insert({ user_id: user.id, badge_id: `${OWN}${item.id}` });
  if (isWearable(item.slot)) await setWear(user.id, item.slot, item.id);
  revalidatePath("/", "layout");
  return { itemId: item.id };
}
