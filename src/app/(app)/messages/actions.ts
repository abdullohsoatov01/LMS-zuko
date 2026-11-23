"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { canMessage } from "@/lib/messages";
import { pushToUsers } from "@/lib/notify";

export async function sendMessage(recipientId: string, body: string) {
  const user = await requireUser();
  const text = String(body ?? "").trim().slice(0, 4000);
  if (!text) return { error: "Xabar bo'sh." };
  if (!(await canMessage(user, recipientId))) return { error: "Bu foydalanuvchiga yozib bo'lmaydi." };
  const { error } = await db().from("messages").insert({ sender_id: user.id, recipient_id: recipientId, body: text });
  if (error) return { error: "Yuborib bo'lmadi: " + error.message };
  await pushToUsers([recipientId], { title: `💬 ${user.full_name}`, body: text.slice(0, 140), url: `/messages/${user.id}` });
  revalidatePath(`/messages/${recipientId}`);
  return { ok: true };
}
