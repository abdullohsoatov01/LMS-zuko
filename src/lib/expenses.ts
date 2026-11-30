import { db } from "./db";

/**
 * The center's expenses: one JSON file a teacher a month in the private Storage bucket «finance»
 * (`expenses/<teacherId>/<YYYY-MM>.json`), so no SQL is needed.
 */
const BUCKET = "finance";

export const EXPENSE_CATEGORIES = [
  { id: "rent", label: "Ijara", emoji: "🏢" },
  { id: "salary", label: "Ish haqi", emoji: "👩‍🏫" },
  { id: "utilities", label: "Kommunal", emoji: "💡" },
  { id: "internet", label: "Internet va aloqa", emoji: "🌐" },
  { id: "ads", label: "Reklama", emoji: "📣" },
  { id: "equipment", label: "Jihozlar", emoji: "💻" },
  { id: "prizes", label: "Sovg'alar (do'kon)", emoji: "🎁" },
  { id: "other", label: "Boshqa", emoji: "📦" },
] as const;
export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number]["id"];

export type Expense = { id: string; date: string; category: ExpenseCategory; amount: number; note: string; createdAt: string };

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
