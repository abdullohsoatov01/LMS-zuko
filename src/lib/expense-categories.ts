/** Expense categories and types — pure, safe for client components. Storage: lib/expenses.ts. */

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

export type Expense = {
  id: string;
  date: string;
  category: ExpenseCategory;
  amount: number;
  note: string;
  createdAt: string;
  /** Repeats every month (rent, salaries): offered for copying into the next month. */
  recurring?: boolean;
  /** Set on a copy: the id of the recurring expense it was copied from (so it isn't copied twice). */
  fromId?: string;
};

export const prevMonthOf = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
};
