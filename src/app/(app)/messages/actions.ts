"use server";

import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { canMessage } from "@/lib/messages";
import { pushToUsers } from "@/lib/notify";
import { isOwnMediaPath, previewText, withAttachments, type Attachment } from "@/lib/attachments";
import { stickerById } from "@/lib/chat-stickers";

/** Sends text, a photo/video/voice note uploaded to chat/, or a Zuko sticker. */
export async function sendMessage(recipientId: string, body: string, attachment?: Attachment) {
  const user = await requireUser();
  const text = String(body ?? "").trim().slice(0, 4000);
  const valid =
    attachment &&
    (attachment.kind === "sticker" ? Boolean(stickerById(attachment.ref)) : ["image", "video", "audio"].includes(attachment.kind) && isOwnMediaPath(attachment.ref, "chat"));
  if (attachment && !valid) return { error: "Fayl noto'g'ri." };
  if (!text && !attachment) return { error: "Xabar bo'sh." };
  if (!(await canMessage(user, recipientId))) return { error: "Bu foydalanuvchiga yozib bo'lmaydi." };

  const stored = withAttachments(text, attachment ? [attachment] : []);
  const { error } = await db().from("messages").insert({ sender_id: user.id, recipient_id: recipientId, body: stored });
  if (error) return { error: "Yuborib bo'lmadi: " + error.message };
  await pushToUsers([recipientId], { title: `💬 ${user.full_name}`, body: previewText(stored).slice(0, 140), url: `/messages/${user.id}` });
  revalidatePath(`/messages/${recipientId}`);
  return { ok: true };
}
