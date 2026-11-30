"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { EXPENSE_CATEGORIES, getExpenses, saveExpenses, type ExpenseCategory } from "@/lib/expenses";
import type { FormResult } from "@/components/Forms";

export async function addExpense(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const date = String(form.get("date") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Sanani tanlang." };
  const category = String(form.get("category") ?? "") as ExpenseCategory;
  if (!EXPENSE_CATEGORIES.some((c) => c.id === category)) return { error: "Turini tanlang." };
  const amount = Number(String(form.get("amount") ?? "").replace(/\D/g, ""));
  if (!Number.isInteger(amount) || amount <= 0 || amount > 10_000_000_000) return { error: "Summani to'g'ri kiriting." };
  const note = String(form.get("note") ?? "").trim().slice(0, 200);
  const month = date.slice(0, 7);
  try {
    const list = await getExpenses(teacher.id, month);
    list.push({ id: randomUUID(), date, category, amount, note, createdAt: new Date().toISOString() });
    list.sort((a, b) => b.date.localeCompare(a.date));
    await saveExpenses(teacher.id, month, list);
  } catch (e) {
    return { error: "Saqlab bo'lmadi: " + (e as Error).message };
  }
  revalidatePath("/teacher/expenses");
  return { ok: true };
}

export async function deleteExpense(month: string, id: string) {
  const teacher = await requireTeacher();
  if (!/^\d{4}-\d{2}$/.test(month)) return;
  const list = await getExpenses(teacher.id, month);
  await saveExpenses(
    teacher.id,
    month,
    list.filter((e) => e.id !== id),
  );
  revalidatePath("/teacher/expenses");
}
