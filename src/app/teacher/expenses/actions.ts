"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { EXPENSE_CATEGORIES, getExpenses, pendingRecurring, saveExpenses, type Expense, type ExpenseCategory } from "@/lib/expenses";
import type { FormResult } from "@/components/Forms";

type Fields = { date: string; category: string; amount: string | number; note: string; recurring: boolean };

/** Validates the fields of one expense; returns the clean values or an error. */
function clean(f: Fields): { error: string } | Omit<Expense, "id" | "createdAt" | "fromId"> {
  const date = String(f.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return { error: "Sanani tanlang." };
  const category = String(f.category ?? "") as ExpenseCategory;
  if (!EXPENSE_CATEGORIES.some((c) => c.id === category)) return { error: "Turini tanlang." };
  const amount = Number(String(f.amount ?? "").replace(/\D/g, ""));
  if (!Number.isInteger(amount) || amount <= 0 || amount > 10_000_000_000) return { error: "Summani to'g'ri kiriting." };
  return { date, category, amount, note: String(f.note ?? "").trim().slice(0, 200), recurring: Boolean(f.recurring) };
}

const sortList = (list: Expense[]) => list.sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt));

export async function addExpense(_: FormResult, form: FormData): Promise<FormResult> {
  const teacher = await requireTeacher();
  const v = clean({
    date: String(form.get("date") ?? ""),
    category: String(form.get("category") ?? ""),
    amount: String(form.get("amount") ?? ""),
    note: String(form.get("note") ?? ""),
    recurring: form.get("recurring") === "on",
  });
  if ("error" in v) return { error: v.error };
  const month = v.date.slice(0, 7);
  try {
    const list = await getExpenses(teacher.id, month);
    list.push({ id: randomUUID(), createdAt: new Date().toISOString(), ...v });
    await saveExpenses(teacher.id, month, sortList(list));
  } catch (e) {
    return { error: "Saqlab bo'lmadi: " + (e as Error).message };
  }
  revalidatePath("/teacher/expenses");
  return { ok: true };
}

/** Changes one expense. A new date in another month moves it to that month's file. */
export async function updateExpense(month: string, id: string, fields: Fields): Promise<{ error?: string }> {
  const teacher = await requireTeacher();
  if (!/^\d{4}-\d{2}$/.test(month)) return { error: "Oy noto'g'ri." };
  const v = clean(fields);
  if ("error" in v) return { error: v.error };
  const list = await getExpenses(teacher.id, month);
  const old = list.find((e) => e.id === id);
  if (!old) return { error: "Topilmadi." };
  const updated: Expense = { ...old, ...v };
  const newMonth = v.date.slice(0, 7);
  try {
    if (newMonth === month) {
      await saveExpenses(teacher.id, month, sortList(list.map((e) => (e.id === id ? updated : e))));
    } else {
      const target = await getExpenses(teacher.id, newMonth);
      await saveExpenses(teacher.id, newMonth, sortList([...target, updated]));
      await saveExpenses(
        teacher.id,
        month,
        list.filter((e) => e.id !== id),
      );
    }
  } catch (e) {
    return { error: "Saqlab bo'lmadi: " + (e as Error).message };
  }
  revalidatePath("/teacher/expenses");
  return {};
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

/** Copies last month's recurring expenses (rent, salaries…) into this month, same day of the month. */
export async function copyRecurring(month: string): Promise<{ error?: string; copied?: number }> {
  const teacher = await requireTeacher();
  if (!/^\d{4}-\d{2}$/.test(month)) return { error: "Oy noto'g'ri." };
  const list = await getExpenses(teacher.id, month);
  const todo = await pendingRecurring(teacher.id, month, list);
  if (todo.length === 0) return { copied: 0 };
  const [y, m] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  for (const e of todo) {
    const day = Math.min(Number(e.date.slice(8, 10)), lastDay);
    list.push({ ...e, id: randomUUID(), date: `${month}-${String(day).padStart(2, "0")}`, createdAt: new Date().toISOString(), fromId: e.id, recurring: true });
  }
  await saveExpenses(teacher.id, month, sortList(list));
  revalidatePath("/teacher/expenses");
  return { copied: todo.length };
}
