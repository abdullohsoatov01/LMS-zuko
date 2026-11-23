"use server";

import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { getLedgers } from "@/lib/billing";
import { db, USER_COLUMNS, type PaymentMethod, type User } from "@/lib/db";
import { ownClass } from "@/lib/guards";
import { escapeTg, notifyParents, telegramEnabled } from "@/lib/notify";
import { formatMonth, formatSum } from "@/lib/payments";
import { getTeacherClasses } from "@/lib/queries";
import type { FormResult } from "@/components/Forms";

const METHODS: PaymentMethod[] = ["cash", "card", "transfer"];

async function ownStudentRow(teacherId: string, studentId: string) {
  const { data } = await db().from("users").select(USER_COLUMNS).eq("id", studentId).eq("role", "student").maybeSingle();
  const student = data as unknown as User | null;
  if (!student?.class_id) throw new Error("O'quvchi topilmadi");
  await ownClass(teacherId, student.class_id);
  return student;
}

function refresh() {
  revalidatePath("/teacher/payments");
  revalidatePath("/teacher/groups", "layout");
}

export async function addPayment(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const student = await ownStudentRow(teacher.id, String(form.get("user_id") ?? ""));
  const amount = Number(String(form.get("amount") ?? "").replace(/\D/g, ""));
  if (!Number.isInteger(amount) || amount <= 0 || amount > 100_000_000) return { error: "Summani to'g'ri kiriting." };
  const month = String(form.get("month") ?? "");
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month)) return { error: "Oyni tanlang." };
  const method = String(form.get("method") ?? "cash") as PaymentMethod;
  if (!METHODS.includes(method)) return { error: "To'lov turini tanlang." };
  const note = String(form.get("note") ?? "").trim().slice(0, 200);

  const { error } = await db()
    .from("payments")
    .insert({ user_id: student.id, class_id: student.class_id, amount, month, method, note });
  if (error) return { error: "Saqlab bo'lmadi: " + error.message };

  const classes = await getTeacherClasses(teacher.id);
  const balance = (await getLedgers([student], classes)).get(student.id)?.ledger.balance ?? 0;
  await notifyParents([
    {
      userId: student.id,
      text:
        `💳 <b>To'lov qabul qilindi</b>\n${escapeTg(student.full_name)}: ${formatSum(amount)} (${formatMonth(month)} uchun).\n` +
        (balance > 0 ? `Qolgan qarz: ${formatSum(balance)}` : balance < 0 ? `Oldindan to'langan: ${formatSum(-balance)}` : "Qarz yo'q ✅"),
    },
  ]);
  refresh();
  return { ok: true };
}

export async function deletePayment(id: string) {
  const teacher = await requireTeacher();
  const { data } = await db().from("payments").select("user_id").eq("id", id).maybeSingle();
  if (!data) return;
  await ownStudentRow(teacher.id, data.user_id as string);
  await db().from("payments").delete().eq("id", id);
  refresh();
}

export async function setDiscount(studentId: string, percent: number) {
  const teacher = await requireTeacher();
  await ownStudentRow(teacher.id, studentId);
  const value = Math.round(Number(percent));
  if (!Number.isFinite(value) || value < 0 || value > 100) throw new Error("Chegirma 0–100%");
  await db().from("users").update({ discount_percent: value }).eq("id", studentId);
  refresh();
}

/** Sends a debt reminder to the Telegram of every debtor's parents. Returns how many students had debt. */
export async function remindDebtors(classId: string | null): Promise<{ error?: string; sent?: number }> {
  const teacher = await requireTeacher();
  if (!telegramEnabled()) return { error: "Telegram bot ulanmagan (TELEGRAM_BOT_TOKEN)." };
  const classes = await getTeacherClasses(teacher.id);
  const ids = classId ? [(await ownClass(teacher.id, classId)).id] : classes.map((c) => c.id);
  if (ids.length === 0) return { sent: 0 };
  const { data } = await db().from("users").select(USER_COLUMNS).in("class_id", ids).eq("role", "student").eq("status", "active");
  const students = (data ?? []) as unknown as User[];
  const ledgers = await getLedgers(students, classes);
  const debtors = students.filter((s) => (ledgers.get(s.id)?.ledger.balance ?? 0) > 0);
  await notifyParents(
    debtors.map((s) => ({
      userId: s.id,
      text:
        `🔔 <b>To'lov eslatmasi</b>\n${escapeTg(s.full_name)} bo'yicha to'lanmagan summa: ` +
        `<b>${formatSum(ledgers.get(s.id)!.ledger.balance)}</b>.\nIltimos, to'lovni o'z vaqtida amalga oshiring. Rahmat!`,
    })),
  );
  return { sent: debtors.length };
}
