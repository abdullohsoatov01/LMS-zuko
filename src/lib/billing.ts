import { db, type ClassRow, type PaymentRow, type StudentEventRow, type User } from "./db";
import { todayString } from "./gamification";
import { buildLedger, type Ledger } from "./payments";

export type StudentLedger = { student: User; ledger: Ledger; payments: PaymentRow[]; events: StudentEventRow[] };

/** Payment ledgers of the students, using the fees of the given groups. */
export async function getLedgers(students: User[], classes: Pick<ClassRow, "id" | "monthly_fee" | "billing_start">[]) {
  const ids = students.map((s) => s.id);
  if (ids.length === 0) return new Map<string, StudentLedger>();
  const [{ data: payData }, { data: eventData }] = await Promise.all([
    db().from("payments").select("*").in("user_id", ids).order("paid_at", { ascending: false }),
    db().from("student_events").select("*").in("user_id", ids).order("created_at"),
  ]);
  const payments = (payData ?? []) as PaymentRow[];
  const events = (eventData ?? []) as StudentEventRow[];
  const byId = new Map(classes.map((c) => [c.id, c]));
  const feeOf = (id: string | null, month: string) => {
    const c = id ? byId.get(id) : undefined;
    if (!c?.monthly_fee) return 0;
    return c.billing_start && month < c.billing_start ? 0 : c.monthly_fee;
  };
  const today = todayString();

  return new Map(
    students.map((s) => {
      const own = payments.filter((p) => p.user_id === s.id);
      const evs = events.filter((e) => e.user_id === s.id);
      const ledger = buildLedger(s, evs, feeOf, own, today);
      return [s.id, { student: s, ledger, payments: own, events: evs }];
    }),
  );
}

export const EVENT_TEXT: Record<StudentEventRow["kind"], string> = {
  joined: "Guruhga qo'shildi",
  moved: "Boshqa guruhga o'tkazildi",
  frozen: "Muzlatildi",
  unfrozen: "Muzlatishdan chiqdi",
  left: "Chiqib ketdi",
  returned: "Qaytib keldi",
};

/** "12.11.2026 — Python-1 → Python-2 (sabab)" */
export function eventLine(e: StudentEventRow, groupName: (id: string | null) => string | undefined) {
  const [y, m, d] = e.date.split("-");
  const from = groupName(e.from_class);
  const to = groupName(e.to_class);
  const where =
    e.kind === "moved" || e.kind === "returned"
      ? [from, to].filter(Boolean).join(" → ")
      : e.kind === "joined"
        ? (to ?? "")
        : "";
  return `${d}.${m}.${y} — ${EVENT_TEXT[e.kind]}${where ? `: ${where}` : ""}${e.note ? ` (${e.note})` : ""}`;
}
