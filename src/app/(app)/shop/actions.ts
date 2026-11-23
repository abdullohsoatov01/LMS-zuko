"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher, requireUser } from "@/lib/auth";
import { db, type RewardOrderRow, type RewardRow } from "@/lib/db";
import { text } from "@/lib/guards";
import { escapeTg, notifyParents } from "@/lib/notify";
import type { FormResult } from "@/components/Forms";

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

export async function createReward(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const title = text(form, "title", 80);
  if (!title) return { error: "Sovg'a nomini yozing." };
  const price = Number(form.get("price"));
  if (!Number.isInteger(price) || price < 1 || price > 100000) return { error: "Narxni 1 dan 100 000 XP gacha kiriting." };
  const stockRaw = String(form.get("stock") ?? "").trim();
  const stock = stockRaw ? Number(stockRaw) : null;
  if (stock !== null && (!Number.isInteger(stock) || stock < 0 || stock > 10000)) return { error: "Soni noto'g'ri." };
  const { error } = await db()
    .from("rewards")
    .insert({
      teacher_id: teacher.id,
      title,
      emoji: text(form, "emoji", 8) || "🎁",
      description: text(form, "description", 300),
      price,
      stock,
    });
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  refresh();
  return { ok: true };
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
  // Orders waiting for this reward get their XP back first.
  const { data } = await db().from("reward_orders").select("*").eq("reward_id", id).eq("status", "pending");
  for (const o of (data ?? []) as RewardOrderRow[]) await refund(o);
  await db().from("rewards").delete().eq("id", id);
  refresh();
}

async function changeSpent(userId: string, delta: number) {
  // Optimistic update so two purchases at once can't both spend the same XP.
  for (let attempt = 0; attempt < 3; attempt++) {
    const { data } = await db().from("users").select("xp, spent_xp").eq("id", userId).single();
    const spent = (data?.spent_xp as number) ?? 0;
    const next = Math.max(0, spent + delta);
    if (delta > 0 && next > ((data?.xp as number) ?? 0)) return false;
    const { data: updated } = await db()
      .from("users")
      .update({ spent_xp: next })
      .eq("id", userId)
      .eq("spent_xp", spent)
      .select("id");
    if (updated && updated.length > 0) return true;
  }
  return false;
}

async function refund(order: RewardOrderRow) {
  await changeSpent(order.user_id, -order.price);
  await db().from("reward_orders").update({ status: "cancelled", handled_at: new Date().toISOString() }).eq("id", order.id);
  const { data: reward } = await db().from("rewards").select("stock").eq("id", order.reward_id).maybeSingle();
  if (reward && reward.stock !== null) await db().from("rewards").update({ stock: reward.stock + 1 }).eq("id", order.reward_id);
}

/** A student buys a reward with XP. The teacher hands it over later and marks the order as given. */
export async function buyReward(rewardId: string): Promise<{ error?: string; ok?: boolean }> {
  const user = await requireUser();
  if (user.role !== "student" || !user.class_id) return { error: "Faqat o'quvchilar xarid qila oladi." };
  const { data: cls } = await db().from("classes").select("teacher_id").eq("id", user.class_id).maybeSingle();
  const { data } = await db().from("rewards").select("*").eq("id", rewardId).eq("active", true).maybeSingle();
  const reward = data as RewardRow | null;
  if (!reward || reward.teacher_id !== cls?.teacher_id) return { error: "Sovg'a topilmadi." };
  if (reward.stock !== null && reward.stock <= 0) return { error: "Bu sovg'a tugagan." };

  if (!(await changeSpent(user.id, reward.price))) return { error: "XP yetmaydi." };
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
    const { data: u } = await db().from("users").select("full_name").eq("id", order.user_id).single();
    await notifyParents([
      {
        userId: order.user_id,
        text: `🎁 ${escapeTg((u?.full_name as string) ?? "")} to'plagan XP'iga sovg'a oldi: <b>${escapeTg(reward.emoji + " " + reward.title)}</b>. Barakalla!`,
      },
    ]);
  }
  refresh();
}
