import { db } from "./db";

/**
 * The center's expenses: one JSON file a teacher a month in the private Storage bucket «finance»
 * (`expenses/<teacherId>/<YYYY-MM>.json`), so no SQL is needed.
 */
const BUCKET = "finance";

export { EXPENSE_CATEGORIES, prevMonthOf, type Expense, type ExpenseCategory } from "./expense-categories";
import { prevMonthOf, type Expense } from "./expense-categories";

const path = (teacherId: string, month: string) => `expenses/${teacherId}/${month}.json`;

let ready = false;
async function ensureBucket() {
  if (ready) return;
  const { data } = await db().storage.getBucket(BUCKET);
  if (!data) await db().storage.createBucket(BUCKET, { public: false });
  ready = true;
}

export async function getExpenses(teacherId: string, month: string): Promise<Expense[]> {
  try {
    const { data } = await db().storage.from(BUCKET).download(path(teacherId, month));
    if (!data) return [];
    const list = JSON.parse(await data.text());
    return Array.isArray(list) ? (list as Expense[]) : [];
  } catch {
    return [];
  }
}

export async function saveExpenses(teacherId: string, month: string, list: Expense[]) {
  await ensureBucket();
  const { error } = await db()
    .storage.from(BUCKET)
    .upload(path(teacherId, month), new Blob([JSON.stringify(list)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
  if (error) throw new Error(error.message);
}

/** Last month's recurring expenses that aren't in this month yet (a copy stays recurring, so the chain goes on). */
export async function pendingRecurring(teacherId: string, month: string, current?: Expense[]) {
  const [prev, now] = await Promise.all([getExpenses(teacherId, prevMonthOf(month)), current ? Promise.resolve(current) : getExpenses(teacherId, month)]);
  const copied = new Set(now.map((e) => e.fromId).filter(Boolean));
  return prev.filter((e) => e.recurring && !copied.has(e.id));
}
