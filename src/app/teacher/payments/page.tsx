import Link from "next/link";
import { AlertTriangle, Banknote, TrendingUp, Users, Wallet } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { getLedgers } from "@/lib/billing";
import { db, USER_COLUMNS, type User } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { discounted, formatMonth, formatSum } from "@/lib/payments";
import { getTeacherClasses } from "@/lib/queries";
import { EmptyState, PageHeader, StatTile } from "@/components/AppShell";
import { ClassFilter } from "@/components/teacher/ClassFilter";
import { PaymentPanel, RemindDebtorsButton } from "@/components/teacher/PaymentPanel";
import { ReceiptInbox, type InboxReceipt } from "@/components/teacher/ReceiptInbox";
import { pendingReceipts } from "@/lib/receipts";

type Filter = "all" | "debt" | "paid";

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<{ class?: string; show?: string }> }) {
  const teacher = await requireTeacher();
  const classes = await getTeacherClasses(teacher.id);
  const { class: classParam, show } = await searchParams;
  const current = classes.find((c) => c.id === classParam)?.id ?? null;
  const filter: Filter = show === "debt" || show === "paid" ? show : "all";
  const ids = current ? [current] : classes.map((c) => c.id);

  const { data } = ids.length
    ? await db().from("users").select(USER_COLUMNS).in("class_id", ids).eq("role", "student").neq("status", "left").order("full_name")
    : { data: [] };
  const students = (data ?? []) as unknown as User[];
  const ledgers = await getLedgers(students, classes);
  const month = todayString().slice(0, 7);
  const byId = new Map(classes.map((c) => [c.id, c]));

  const rows = students.map((s) => {
    const entry = ledgers.get(s.id)!;
    const group = byId.get(s.class_id ?? "");
    const fee = group?.monthly_fee ?? 0;
    return { s, entry, group, fee, monthly: discounted(fee, s.discount_percent) };
  });
  const debtors = rows.filter((r) => r.entry.ledger.balance > 0);
  const totalDebt = debtors.reduce((n, r) => n + r.entry.ledger.balance, 0);
  const expected = rows.reduce((n, r) => n + (r.entry.ledger.months.find((m) => m.month === month)?.charge ?? 0), 0);
  const collected = rows.reduce(
    (n, r) => n + r.entry.payments.filter((p) => p.paid_at.slice(0, 7) === month).reduce((a, p) => a + p.amount, 0),
    0,
  );
  const shown = rows.filter((r) =>
    filter === "debt" ? r.entry.ledger.balance > 0 : filter === "paid" ? r.entry.ledger.balance <= 0 : true,
  );
  const noFee = classes.filter((c) => ids.includes(c.id) && !c.monthly_fee);

  // Receipts parents sent to the bot (only those about this teacher's students).
  const mine = new Set(classes.map((c) => c.id));
  const suggestedFor = (id: string) => {
    const r = rows.find((x) => x.s.id === id);
    if (!r) return 0;
    return r.entry.ledger.balance > 0 ? r.entry.ledger.balance : r.monthly;
  };
  const receipts: InboxReceipt[] = (await pendingReceipts().catch(() => []))
    .filter((r) => r.students.some((s) => s.classId && mine.has(s.classId)))
    .map((r) => ({
      key: r.key,
      imageUrl: r.imageUrl,
      caption: r.caption,
      sentAt: r.sentAt,
      students: r.students
        .filter((s) => s.classId && mine.has(s.classId))
        .map((s) => ({ id: s.id, name: s.name, group: byId.get(s.classId ?? "")?.name ?? "", suggested: suggestedFor(s.id) })),
    }));
  const q = (show?: Filter) => {
    const p = new URLSearchParams();
    if (current) p.set("class", current);
    if (show && show !== "all") p.set("show", show);
    const s = p.toString();
    return `/teacher/payments${s ? `?${s}` : ""}`;
  };

  return (
    <>
      <PageHeader
        title="To'lovlar"
        mascot="think"
        subtitle={`${formatMonth(month)} · oylik to'lovlar, qarzdorlar va chegirmalar`}
        actions={<RemindDebtorsButton classId={current} debtors={debtors.length} />}
      />

      {classes.length === 0 ? (
        <EmptyState>Avval guruh oching va unga oylik to'lovni kiriting.</EmptyState>
      ) : (
        <>
          <ClassFilter classes={classes} current={current} basePath="/teacher/payments" allowAll />

          <ReceiptInbox receipts={receipts} month={month} />

          {noFee.length > 0 && (
            <p className="mb-4 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" />
              <span>
                Oylik to'lov kiritilmagan guruhlar:{" "}
                {noFee.map((c, i) => (
                  <span key={c.id}>
                    {i > 0 && ", "}
                    <Link href={`/teacher/groups/${c.id}?tab=settings`} className="font-semibold underline">
                      {c.name}
                    </Link>
                  </span>
                ))}
                . Guruh sozlamalarida kiriting.
              </span>
            </p>
          )}

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatTile icon={<Wallet size={18} />} label="Bu oy kutilmoqda" value={formatSum(expected)} />
            <StatTile icon={<Banknote size={18} />} label="Bu oy tushdi" value={formatSum(collected)} />
            <StatTile icon={<TrendingUp size={18} />} label="Umumiy qarz" value={formatSum(totalDebt)} />
            <StatTile icon={<Users size={18} />} label="Qarzdorlar" value={`${debtors.length} / ${rows.length}`} />
          </div>

          <div className="mt-5 inline-flex rounded-lg border border-zinc-200 bg-zinc-100/70 p-1">
            {(
              [
                ["all", "Hammasi"],
                ["debt", `Qarzdorlar (${debtors.length})`],
                ["paid", "To'laganlar"],
              ] as [Filter, string][]
            ).map(([f, label]) => (
              <Link
                key={f}
                href={q(f)}
                className={`rounded-md px-3.5 py-1.5 text-[15px] transition ${
                  filter === f ? "bg-surface font-medium text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {label}
              </Link>
            ))}
          </div>

          {shown.length === 0 ? (
            <EmptyState className="mt-4" face="happy">
              {filter === "debt" ? "Qarzdor yo'q — hamma to'lagan! 🎉" : "Bu yerda o'quvchi yo'q."}
            </EmptyState>
          ) : (
            <ul className="card mt-4 divide-y divide-zinc-200 overflow-hidden">
              {shown.map(({ s, entry, group, fee, monthly }) => (
                <PaymentPanel
                  key={s.id}
                  student={{
                    id: s.id,
                    full_name: s.full_name,
                    avatar: s.avatar,
                    group: group?.name ?? "—",
                    discount: s.discount_percent,
                    frozen: s.status === "frozen",
                  }}
                  fee={fee}
                  monthly={monthly}
                  balance={entry.ledger.balance}
                  paid={entry.ledger.paid}
                  months={entry.ledger.months.map((m) => ({ month: m.month, charge: m.charge, skipped: m.skipped }))}
                  payments={entry.payments.map((p) => ({
                    id: p.id,
                    amount: p.amount,
                    month: p.month,
                    method: p.method,
                    note: p.note,
                    paid_at: p.paid_at,
                  }))}
                  currentMonth={month}
                />
              ))}
            </ul>
          )}

          <p className="mt-4 text-sm text-zinc-500">
            Oy narxi — 1-kundagi guruhi bo'yicha. Muzlatilgan oy hisoblanmaydi.
          </p>
        </>
      )}
    </>
  );
}
