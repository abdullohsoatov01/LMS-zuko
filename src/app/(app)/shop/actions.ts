"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher, requireUser } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { text } from "@/lib/guards";
import { notifyParents, pushToUsers } from "@/lib/notify";
import { giftText, praiseLetterText } from "@/lib/tg-messages";
import type { FormResult } from "@/components/Forms";
import { DEFAULT_REWARDS, PRAISE_LETTER_TITLE } from "@/lib/default-rewards";
import { MAX_REWARD_IMAGE_MB, REWARDS_BUCKET, ensureRewardsBucket } from "@/lib/rewards";

function refresh() {
  revalidatePath("/shop");
  revalidatePath("/teacher/shop");
  revalidatePath("/", "layout");
}

async function ownReward(teacherId: string, id: string) {
  const { data } = await db().from("rewards").select("*").eq("id", id).eq("teacher_id", teacherId).maybeSingle();
  if (!data) throw new Error("Sovg'a topilmadi");
  return data as RewardRow;
}

/** Creates a gift; returns its id so the form can upload the picture next. */
export async function createReward(_: FormResult, form: FormData): Promise<FormResult & { id?: string }> {
  const teacher = await requireTeacher();
  const title = text(form, "title", 80);
  if (!title) return { error: "Sovg'a nomini yozing." };
  const price = Number(form.get("price"));
  if (!Number.isInteger(price) || price < 1 || price > 10000) return { error: "Narxni 1 dan 10 000 🐭 gacha kiriting." };
  const stockRaw = String(form.get("stock") ?? "").trim();
  const stock = stockRaw ? Number(stockRaw) : null;
  if (stock !== null && (!Number.isInteger(stock) || stock < 0 || stock > 10000)) return { error: "Soni noto'g'ri." };
  const { data, error } = await db()
    .from("rewards")
    .insert({
      teacher_id: teacher.id,
      title,
      emoji: text(form, "emoji", 8) || "🎁",
      description: text(form, "description", 300),
      price,
      stock,
    })
    .select("id")
    .single();
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  refresh();
  return { ok: true, id: data.id as string };
}

/** A one-time URL the teacher's browser uploads the gift picture to (replacing any old one). */
export async function createRewardImageUpload(rewardId: string, size: number) {
  const teacher = await requireTeacher();
  await ownReward(teacher.id, rewardId);
  if (size > MAX_REWARD_IMAGE_MB * 1024 * 1024) return { error: `Rasm ${MAX_REWARD_IMAGE_MB} MB dan katta bo'lmasin.` };
  await ensureRewardsBucket();
  const { data, error } = await db().storage.from(REWARDS_BUCKET).createSignedUploadUrl(rewardId, { upsert: true });
  if (error || !data) return { error: `Rasmni yuklab bo'lmadi: ${error?.message}` };
  return { signedUrl: data.signedUrl };
}

/** Called after the picture is uploaded, so the pages show it. */
export async function rewardImageSaved(rewardId: string) {
  const teacher = await requireTeacher();
  await ownReward(teacher.id, rewardId);
  refresh();
}

export async function removeRewardImage(rewardId: string) {
  const teacher = await requireTeacher();
  await ownReward(teacher.id, rewardId);
  await db().storage.from(REWARDS_BUCKET).remove([rewardId]);
  refresh();
}

/** Adds the ready-made gifts this teacher doesn't have yet (matched by title). */
export async function addDefaultRewards(): Promise<{ added: number }> {
  const teacher = await requireTeacher();
  const { data } = await db().from("rewards").select("title").eq("teacher_id", teacher.id);
  const have = new Set((data ?? []).map((r) => (r.title as string).toLowerCase()));
  const missing = DEFAULT_REWARDS.filter((r) => !have.has(r.title.toLowerCase()));
  if (missing.length) await db().from("rewards").insert(missing.map((r) => ({ ...r, teacher_id: teacher.id, stock: null })));
  refresh();
  return { added: missing.length };
}

export async function setRewardActive(id: string, active: boolean) {
  const teacher = await requireTeacher();
  await ownReward(teacher.id, id);
  await db().from("rewards").update({ active }).eq("id", id);
  refresh();
}

export async function deleteReward(id: string) {
  const teacher = await requireTeacher();
  await ownReward(teacher.id, id);
  // Orders waiting for this reward get their mice back first.
  const { data } = await db().from("reward_orders").select("*").eq("reward_id", id).eq("status", "pending");
  for (const o of (data ?? []) as RewardOrderRow[]) await refund(o);
  await db().from("rewards").delete().eq("id", id);
  await db().storage.from(REWARDS_BUCKET).remove([id]);
  refresh();
}

/**
 * Spends (delta > 0) or returns (delta < 0) mice 🐭 — the shop's currency, given by the teacher.
 * Optimistic update, so two purchases at once can't both spend the same mice.
 */
async function changeSpent(userId: string, delta: number) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data, error } = await db().from("users").select("mice").eq("id", userId).single();
    if (error) return false;
    const have = (data?.mice as number) ?? 0;
    if (delta > 0 && have < delta) return false;
    const { data: updated } = await db()
      .from("users")
      .update({ mice: Math.max(0, have - delta) })
      .eq("id", userId)
      .eq("mice", have)
      .select("id");
    if (updated && updated.length > 0) {
      await db()
        .from("mouse_events")
        .insert({ user_id: userId, amount: -delta, reason: delta > 0 ? "Do'kondan xarid" : "Xarid bekor qilindi" });
      return true;
    }
  }
  return false;
}

async function refund(order: RewardOrderRow) {
  await changeSpent(order.user_id, -order.price);
  await db().from("reward_orders").update({ status: "cancelled", handled_at: new Date().toISOString() }).eq("id", order.id);
  const { data: reward } = await db().from("rewards").select("stock").eq("id", order.reward_id).maybeSingle();
  if (reward && reward.stock !== null) await db().from("rewards").update({ stock: reward.stock + 1 }).eq("id", order.reward_id);
}

/** A student buys a reward with mice. The teacher hands it over later and marks the order as given. */
export async function buyReward(rewardId: string): Promise<{ error?: string; ok?: boolean }> {
  const user = await requireUser();
  if (user.role !== "student" || !user.class_id) return { error: "Faqat o'quvchilar xarid qila oladi." };
  const { data: cls } = await db().from("classes").select("teacher_id").eq("id", user.class_id).maybeSingle();
  const { data } = await db().from("rewards").select("*").eq("id", rewardId).eq("active", true).maybeSingle();
  const reward = data as RewardRow | null;
  if (!reward || reward.teacher_id !== cls?.teacher_id) return { error: "Sovg'a topilmadi." };
  if (reward.stock !== null && reward.stock <= 0) return { error: "Bu sovg'a tugagan." };

  if (!(await changeSpent(user.id, reward.price))) return { error: "Sichqonlaring yetmaydi 🐭" };
  if (reward.stock !== null) {
    const { data: took } = await db()
      .from("rewards")
      .update({ stock: reward.stock - 1 })
      .eq("id", reward.id)
      .eq("stock", reward.stock)
      .select("id");
    if (!took?.length) {
      await changeSpent(user.id, -reward.price);
      return { error: "Kimdir hozirgina oxirgisini oldi. Qaytadan urinib ko'r." };
    }
  }
  await db().from("reward_orders").insert({ reward_id: reward.id, user_id: user.id, price: reward.price });
  // The teacher's phone hears about it at once (if they turned on notifications); the site shows a pop-up too.
  await pushToUsers([reward.teacher_id], {
    title: "🛍️ Yangi buyurtma",
    body: `${user.full_name}: ${reward.emoji} ${reward.title} — ${reward.price} 🐭`,
    url: "/teacher/shop",
  }).catch(() => {});
  refresh();
  return { ok: true };
}

/** A student takes back an order the teacher hasn't handed over yet; the mice come back. */
export async function cancelMyOrder(orderId: string): Promise<{ error?: string; ok?: boolean }> {
  const user = await requireUser();
  const { data } = await db().from("reward_orders").select("*").eq("id", orderId).eq("user_id", user.id).maybeSingle();
  const order = data as RewardOrderRow | null;
  if (!order) return { error: "Buyurtma topilmadi." };
  if (order.status !== "pending") return { error: "Ustoz sovg'ani allaqachon bergan yoki bekor qilgan." };
  await refund(order);
  refresh();
  return { ok: true };
}

/** Changes a gift's name, emoji, price, stock or description. */
export async function updateReward(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const id = String(form.get("id") ?? "");
  await ownReward(teacher.id, id);
  const title = text(form, "title", 80);
  if (!title) return { error: "Sovg'a nomini yozing." };
  const price = Number(form.get("price"));
  if (!Number.isInteger(price) || price < 1 || price > 10000) return { error: "Narxni 1 dan 10 000 🐭 gacha kiriting." };
  const stockRaw = String(form.get("stock") ?? "").trim();
  const stock = stockRaw ? Number(stockRaw) : null;
  if (stock !== null && (!Number.isInteger(stock) || stock < 0 || stock > 10000)) return { error: "Soni noto'g'ri." };
  const { error } = await db()
    .from("rewards")
    .update({ title, price, stock, emoji: text(form, "emoji", 8) || "🎁", description: text(form, "description", 300) })
    .eq("id", id);
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  refresh();
  return { ok: true };
}

export async function handleOrder(orderId: string, status: "given" | "cancelled") {
  const teacher = await requireTeacher();
  const { data } = await db().from("reward_orders").select("*").eq("id", orderId).maybeSingle();
  const order = data as RewardOrderRow | null;
  if (!order || order.status !== "pending") return;
  const reward = await ownReward(teacher.id, order.reward_id);
  if (status === "cancelled") await refund(order);
  else {
    await db().from("reward_orders").update({ status: "given", handled_at: new Date().toISOString() }).eq("id", orderId);
    const { data: u } = await db().from("users").select("full_name, xp").eq("id", order.user_id).single();
    const name = (u?.full_name as string) ?? "";
    // «Ota-onaga maqtov xati»: the gift *is* the message — a proper letter to the parents instead of «got a gift».
    await notifyParents([
      reward.title === PRAISE_LETTER_TITLE
        ? { userId: order.user_id, ...praiseLetterText(name, teacher.full_name, (u?.xp as number) ?? 0) }
        : { userId: order.user_id, ...giftText(name, `${reward.emoji} ${reward.title}`) },
    ]);
  }
  refresh();
}
