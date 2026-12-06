"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { getLedgers } from "@/lib/billing";
import { db, USER_COLUMNS, type User } from "@/lib/db";
import { escapeTg, notifyParents, telegramApi } from "@/lib/notify";
import { getTeacherClasses } from "@/lib/queries";
import { closeReceipt, readReceipt } from "@/lib/receipts";
import { paymentReceivedText } from "@/lib/tg-messages";

/** The receipt, checked to belong to one of this teacher's students. */
async function ownReceipt(key: string) {
  const teacher = await requireTeacher();
  const meta = await readReceipt(key);
  if (!meta) throw new Error("Chek topilmadi (allaqachon ko'rib chiqilgan bo'lishi mumkin).");
  const classes = await getTeacherClasses(teacher.id);
  const mine = new Set(classes.map((c) => c.id));
  if (!meta.students.some((s) => s.classId && mine.has(s.classId))) throw new Error("Bu chek sizning o'quvchingizniki emas.");
  return { meta, classes, mine };
}

/** Records the payment from a receipt and tells the parents it was received. */
export async function confirmReceipt(key: string, studentId: string, amountRaw: string, month: string): Promise<{ error?: string }> {
  const { meta, classes, mine } = await ownReceipt(key);
  const amount = Number(amountRaw.replace(/\D/g, ""));
  if (!Number.isInteger(amount) || amount <= 0 || amount > 100_000_000) return { error: "Summani kiriting." };
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return { error: "Oyni tanlang." };
  if (!meta.students.some((s) => s.id === studentId)) return { error: "O'quvchini tanlang." };

  const { data } = await db().from("users").select(USER_COLUMNS).eq("id", studentId).maybeSingle();
  const student = data as unknown as User | null;
  if (!student?.class_id || !mine.has(student.class_id)) return { error: "O'quvchi topilmadi." };

  const { error } = await db()
    .from("payments")
    .insert({ user_id: student.id, class_id: student.class_id, amount, month, method: "card", note: "Karta orqali · Telegram chek" });
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };
  await closeReceipt(meta, "done");

  const balance = (await getLedgers([student], classes)).get(student.id)?.ledger.balance ?? 0;
  await notifyParents([{ userId: student.id, ...paymentReceivedText(student.full_name, amount, month, balance) }]);
  revalidatePath("/teacher/payments");
  revalidatePath("/teacher/groups", "layout");
  return {};
}

/** Turns a receipt down and tells that chat why. */
export async function rejectReceipt(key: string, reason: string): Promise<{ error?: string }> {
  const { meta } = await ownReceipt(key);
  await closeReceipt(meta, "rejected");
  const why = reason.trim().slice(0, 300);
  await telegramApi("sendMessage", {
    chat_id: meta.chatId,
    parse_mode: "HTML",
    text:
      `⚠️ <b>Chek tasdiqlanmadi</b>\n` +
      (why ? `Sabab: ${escapeTg(why)}\n` : "") +
      `\nIltimos, to'lovni tekshirib, chekni qaytadan yuboring yoki ustozga yozing. 🐱`,
  });
  revalidatePath("/teacher/payments");
  return {};
}
