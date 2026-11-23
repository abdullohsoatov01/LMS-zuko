import type { PaymentMethod, PaymentRow, StudentEventRow, StudentStatus } from "./db";

/** "1250000" → "1 250 000 so'm" */
export function formatSum(amount: number) {
  const sign = amount < 0 ? "−" : "";
  const digits = String(Math.abs(Math.round(amount))).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  return `${sign}${digits} so'm`;
}

export const METHOD_LABEL: Record<PaymentMethod, string> = { cash: "Naqd", card: "Karta", transfer: "O'tkazma" };

const MONTHS = ["Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr"];

/** "2026-11" → "Noyabr 2026" */
export function formatMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

export function nextMonth(month: string) {
  const [y, m] = month.split("-").map(Number);
  return m === 12 ? `${y + 1}-01` : `${y}-${String(m + 1).padStart(2, "0")}`;
}

/** The fee after the student's discount. */
export function discounted(fee: number, discountPercent: number) {
  return Math.round((fee * (100 - Math.min(100, Math.max(0, discountPercent)))) / 100);
}

type StudentForLedger = {
  class_id: string | null;
  status: StudentStatus;
  discount_percent: number;
  created_at: string;
};

export type LedgerMonth = {
  month: string;
  classId: string | null;
  /** What the month costs after discount; 0 when not charged. */
  charge: number;
  /** Why a month is free: frozen, left, or before the group's billing started. */
  skipped?: "frozen" | "left" | "free";
};

export type Ledger = { months: LedgerMonth[]; charged: number; paid: number; balance: number };

/**
 * Monthly charges from the month the student joined up to this month. Each month is charged by the
 * group the student was in on its first day (on the join day for the first month), at that group's fee
 * minus the discount. A month starting while frozen, or after leaving, is not charged.
 * balance > 0 means the student owes money; < 0 means they paid ahead.
 */
export function buildLedger(
  student: StudentForLedger,
  events: StudentEventRow[],
  /** The group's fee for that month (0 before the group's billing starts). */
  feeOf: (classId: string | null, month: string) => number,
  payments: Pick<PaymentRow, "amount">[],
  today: string,
): Ledger {
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date) || a.created_at.localeCompare(b.created_at));
  const joined = sorted.find((e) => e.kind === "joined")?.date ?? student.created_at.slice(0, 10);
  // Students added before history existed: their first group is the one they were moved out of first.
  const firstMove = sorted.find((e) => e.kind === "moved");
  const initialClass = firstMove?.from_class ?? student.class_id;

  function stateOn(date: string) {
    let classId = initialClass;
    let status: StudentStatus = "active";
    for (const e of sorted) {
      if (e.date > date) break;
      if (e.kind === "joined" || e.kind === "moved") classId = e.to_class ?? classId;
      else if (e.kind === "frozen") status = "frozen";
      else if (e.kind === "unfrozen" || e.kind === "returned") status = "active";
      else if (e.kind === "left") status = "left";
    }
    return { classId, status };
  }

  const months: LedgerMonth[] = [];
  const last = today.slice(0, 7);
  for (let month = joined.slice(0, 7); month <= last; month = nextMonth(month)) {
    const day = month === joined.slice(0, 7) ? joined : `${month}-01`;
    const { classId, status } = stateOn(day);
    if (status !== "active") {
      months.push({ month, classId, charge: 0, skipped: status });
      continue;
    }
    const fee = feeOf(classId, month);
    months.push(
      fee > 0
        ? { month, classId, charge: discounted(fee, student.discount_percent) }
        : { month, classId, charge: 0, skipped: "free" },
    );
  }

  const charged = months.reduce((n, m) => n + m.charge, 0);
  const paid = payments.reduce((n, p) => n + p.amount, 0);
  return { months, charged, paid, balance: charged - paid };
}
