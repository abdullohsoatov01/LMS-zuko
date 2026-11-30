import Link from "next/link";
import { Plus } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { getLedgers } from "@/lib/billing";
import { db, USER_COLUMNS, type User } from "@/lib/db";
import { getEconomy } from "@/lib/economy";
import { EXPENSE_CATEGORIES, getExpenses, pendingRecurring, prevMonthOf, type Expense } from "@/lib/expenses";
import { todayString } from "@/lib/gamification";
import { formatMonth, formatSum, nextMonth } from "@/lib/payments";
import { getTeacherClasses } from "@/lib/queries";
import { getTestStudentIds } from "@/lib/test-students";
import { PageHeader, StatTile } from "@/components/AppShell";
import { ActionForm, Field } from "@/components/Forms";
import { AmountInput, CopyRecurringBanner, CsvButton, ExpenseRow, FinanceChart, type MonthPoint } from "@/components/teacher/Finance";
import { addExpense } from "./actions";

export const metadata = { title: "Xarajatlar" };

const TZ = "+05:00";
/** Table cells: numbers only (the header says so'm), so four columns fit a phone. */
const fmtNum = (n: number) => Math.round(n).toLocaleString("en-US").replace(/,/g, " ");

/**
 * The center's money for a month: income received vs expected, expenses by category, net profit,
 * six months at a glance, recurring costs carried over in one tap.
 */
export default async function ExpensesPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const teacher = await requireTeacher();
  const current = todayString().slice(0, 7);
  const { m } = await searchParams;
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) && m <= current ? m : current;
  const months: string[] = [];
  for (let mm = month, i = 0; i < 6; i++, mm = prevMonthOf(mm)) months.unshift(mm);
  const from6 = `${months[0]}-01`;
  const to = `${nextMonth(month)}-01`;

  const classes = await getTeacherClasses(teacher.id);
  const { data: studentData } = classes.length
    ? await db()
        .from("users")
        .select(USER_COLUMNS)
        .in(
          "class_id",
          classes.map((c) => c.id),
        )
        .eq("role", "student")
    : { data: [] };
  const allStudents = (studentData ?? []) as unknown as User[];
  const testIds = await getTestStudentIds(allStudents.map((s) => s.id));
  const students = allStudents.filter((s) => !testIds.has(s.id));
  const ids = students.map((s) => s.id);

  const [expenseByMonth, econ, { data: payData }, { data: orderData }, ledgers] = await Promise.all([
    Promise.all(months.map((mm) => getExpenses(teacher.id, mm))),
    getEconomy(),
    ids.length ? db().from("payments").select("amount, paid_at, class_id").in("user_id", ids).gte("paid_at", `${from6}T00:00:00${TZ}`).lt("paid_at", `${to}T00:00:00${TZ}`) : Promise.resolve({ data: [] }),
    ids.length ? db().from("reward_orders").select("price, handled_at").in("user_id", ids).eq("status", "given").gte("handled_at", from6).lt("handled_at", to) : Promise.resolve({ data: [] }),
    getLedgers(students, classes).catch(() => new Map()),
  ]);
  const payments = (payData ?? []) as { amount: number; paid_at: string; class_id: string | null }[];
  const monthOf = (iso: string) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Tashkent" }).format(new Date(iso)).slice(0, 7);

  // Per month: income received, expenses (+ shop gifts valued at «1 🐭 = N so'm» unless entered by hand).
  const series = months.map((mm, i) => {
    const list = expenseByMonth[i];
    const income = payments.filter((p) => monthOf(p.paid_at) === mm).reduce((n, p) => n + p.amount, 0);
    const gifts = list.some((e) => e.category === "prizes")
      ? 0
      : (orderData ?? []).filter((o) => o.handled_at && monthOf(o.handled_at as string) === mm).reduce((n, o) => n + ((o.price as number) ?? 0), 0) * econ.somPerMouse;
    return { month: mm, list, income, gifts, spent: list.reduce((n, e) => n + e.amount, 0) + gifts };
  });
  const now = series[series.length - 1];
  const prev = series[series.length - 2];
  const expenses: Expense[] = now.list;
  const profit = now.income - now.spent;
  // Comparing makes sense only when there was money in at least one of the two months.
  const prevProfit = prev && (prev.income > 0 || now.income > 0) ? prev.income - prev.spent : null;

  // Expected this month: each active student's charge for the month; debt = what's still unpaid overall.
  let expected = 0;
  let debt = 0;
  let debtors = 0;
  for (const s of students) {
    const l = ledgers.get(s.id)?.ledger;
    if (!l) continue;
    expected += l.months.find((x: { month: string; charge: number }) => x.month === month)?.charge ?? 0;
    if (l.balance > 0) {
      debt += l.balance;
      debtors++;
    }
  }
  const byGroup = classes
    .map((c) => ({
      name: c.name,
      income: payments.filter((p) => p.class_id === c.id && monthOf(p.paid_at) === month).reduce((n, p) => n + p.amount, 0),
      students: students.filter((s) => s.class_id === c.id && s.status === "active").length,
    }))
    .filter((g) => g.income > 0 || g.students > 0)
    .sort((a, b) => b.income - a.income);

  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    total: expenses.filter((e) => e.category === c.id).reduce((n, e) => n + e.amount, 0) + (c.id === "prizes" ? now.gifts : 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const pending = month === current ? await pendingRecurring(teacher.id, month, expenses) : [];
  const chart: MonthPoint[] = series.map((s) => ({ month: s.month, label: formatMonth(s.month), income: s.income, spent: s.spent }));
  const catLabel = (id: string) => EXPENSE_CATEGORIES.find((c) => c.id === id)?.label ?? id;
  const csv: (string | number)[][] = [
    ["Oy", formatMonth(month)],
    ["Daromad (tushgan)", now.income],
    ["Xarajat", now.spent],
    ["Sof foyda", profit],
    [],
    ["Sana", "Turi", "Summa", "Izoh", "Doimiy"],
    ...expenses.map((e) => [e.date, catLabel(e.category), e.amount, e.note, e.recurring ? "ha" : ""]),
    ...(now.gifts ? [[month, "Sovg'alar (do'kon, avtomatik)", now.gifts, "", ""]] : []),
  ];
  const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : 0);

  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader
        title="Xarajatlar"
        mascot="think"
        subtitle={`${formatMonth(month)} · daromad, xarajat va sof foyda`}
        actions={<CsvButton filename={`zuko-moliya-${month}.csv`} rows={csv} />}
      />

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {[...months].reverse().map((mm) => (
          <Link
            key={mm}
            href={mm === current ? "/teacher/expenses" : `/teacher/expenses?m=${mm}`}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold ${mm === month ? "border-primary bg-primary text-white" : "border-zinc-200 bg-surface text-zinc-700"}`}
          >
            {formatMonth(mm)}
          </Link>
        ))}
        {month !== current && (
          <Link href="/teacher/expenses" className="shrink-0 rounded-full border border-zinc-200 bg-surface px-4 py-1.5 text-sm font-semibold text-primary-text">
            Bu oy →
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<span className="text-lg">💵</span>} label="Tushgan daromad" value={formatSum(now.income)} />
        <StatTile icon={<span className="text-lg">🧾</span>} label="Xarajat" value={formatSum(now.spent)} />
        <StatTile
          icon={<span className="text-lg">{profit >= 0 ? "📈" : "📉"}</span>}
          label="Sof foyda"
          value={<span className={profit >= 0 ? "text-emerald-600" : "text-rose-600"}>{formatSum(profit)}</span>}
        />
        <StatTile
          icon={<span className="text-lg">%</span>}
          label={prevProfit !== null ? "O'tgan oyga nisbatan" : "Rentabellik"}
          value={
            prevProfit !== null && prevProfit !== 0 ? (
              <span className={profit >= prevProfit ? "text-emerald-600" : "text-rose-600"}>
                {profit >= prevProfit ? "▲" : "▼"} {Math.abs(Math.round(((profit - prevProfit) / Math.abs(prevProfit)) * 100))}%
              </span>
            ) : now.income ? (
              `${pct(profit, now.income)}%`
            ) : (
              "—"
            )
          }
        />
      </div>

      {month === current && (
        <CopyRecurringBanner month={month} items={pending.map((e) => ({ label: `${catLabel(e.category)}${e.note ? ` (${e.note})` : ""}`, amount: e.amount }))} />
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Oxirgi 6 oy</h2>
          <FinanceChart data={chart} current={month} />
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Daromad: kutilgan va tushgan</h2>
          <div className="mb-1 flex justify-between text-sm">
            <span className="text-zinc-600">Tushdi {formatSum(now.income)}</span>
            <span className="text-zinc-400">kutilgan {formatSum(expected)}</span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-zinc-100">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${Math.min(100, pct(now.income, expected))}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-zinc-500">
            {expected ? `${pct(now.income, expected)}% yig'ildi.` : "Bu oy uchun oylik to'lov belgilanmagan."} Umumiy qarz: <b className="text-rose-600">{formatSum(debt)}</b> ({debtors} ta o'quvchi) ·{" "}
            <Link href="/teacher/payments" className="text-primary-text underline">
              To'lovlar
            </Link>
          </p>
          {byGroup.length > 0 && (
            <ul className="mt-4 space-y-2 border-t border-zinc-100 pt-3 text-sm">
              {byGroup.map((g) => (
                <li key={g.name} className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-zinc-700">
                    {g.name} <span className="text-xs text-zinc-400">· {g.students} o'quvchi</span>
                  </span>
                  <b className="shrink-0 text-zinc-900">{formatSum(g.income)}</b>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1fr_1.2fr]">
        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 flex items-center gap-2 font-semibold text-zinc-900">
            <Plus size={18} className="text-primary-text" /> Xarajat qo'shish
          </h2>
          <ActionForm action={addExpense} submitLabel="Saqlash" successText="Saqlandi.">
            <div className="grid gap-3">
              <Field label="Turi" htmlFor="category">
                <select id="category" name="category" className="input" defaultValue="rent">
                  {EXPENSE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.emoji} {c.label}
                    </option>
                  ))}
                </select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label="Summa (so'm)" htmlFor="amount">
                  <AmountInput name="amount" required />
                </Field>
                <Field label="Sana" htmlFor="date">
                  <input id="date" name="date" type="date" className="input" required defaultValue={month === current ? todayString() : `${month}-01`} />
                </Field>
              </div>
              <Field label="Izoh" htmlFor="note">
                <input id="note" name="note" className="input" maxLength={200} placeholder="Masalan: noyabr ijarasi" />
              </Field>
              <label className="flex items-center gap-2 text-sm text-zinc-700">
                <input type="checkbox" name="recurring" /> Har oy takrorlanadi (ijara, ish haqi…)
              </label>
            </div>
          </ActionForm>
        </section>

        <section className="card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">Qayerga ketdi</h2>
          {byCategory.length === 0 ? (
            <p className="text-sm text-zinc-500">Bu oy hali xarajat kiritilmagan.</p>
          ) : (
            <ul className="space-y-2.5">
              {byCategory.map((c) => (
                <li key={c.id}>
                  <div className="mb-1 flex items-center justify-between text-sm">
                    <span className="text-zinc-700">
                      {c.emoji} {c.label} <span className="text-xs text-zinc-400">{pct(c.total, now.spent)}%</span>
                    </span>
                    <b className="text-zinc-900">{formatSum(c.total)}</b>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, pct(c.total, now.spent))}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-4 overflow-hidden">
        <h2 className="border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900 sm:px-5">
          Ro'yxat <span className="text-sm font-normal text-zinc-400">· {expenses.length + (now.gifts ? 1 : 0)} ta</span>
        </h2>
        <ul className="divide-y divide-zinc-100">
          {now.gifts > 0 && (
            <li className="flex items-center gap-3 px-4 py-3 text-sm sm:px-5">
              <span className="text-xl">🎁</span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-zinc-900">Sichqon do'konidan berilgan sovg'alar</div>
                <div className="text-xs text-zinc-500">Avtomatik: berilgan sovg'alar × 1 🐭 = {formatSum(econ.somPerMouse)}. Qo'lda «Sovg'alar» kiritsangiz, bu qator o'chadi.</div>
              </div>
              <b className="text-zinc-900">{formatSum(now.gifts)}</b>
            </li>
          )}
          {expenses.map((e) => (
            <ExpenseRow key={e.id} month={month} e={e} />
          ))}
          {expenses.length === 0 && now.gifts === 0 && <li className="px-5 py-6 text-center text-sm text-zinc-500">Hali yozuv yo'q.</li>}
        </ul>
      </section>

      {/* The chart's numbers as a table (accessible view; also what the orange bars mean in light mode). */}
      <section className="card mt-4 overflow-hidden">
        <table className="w-full text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-left text-zinc-500">
              <th className="px-2.5 py-2.5 font-medium sm:px-4">Oy <span className="font-normal text-zinc-400">(so'm)</span></th>
              <th className="px-2.5 py-2.5 sm:px-4 text-right font-medium">Daromad</th>
              <th className="px-2.5 py-2.5 sm:px-4 text-right font-medium">Xarajat</th>
              <th className="px-2.5 py-2.5 sm:px-4 text-right font-medium">Foyda</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100">
            {[...series].reverse().map((s) => (
              <tr key={s.month} className={s.month === month ? "bg-primary-soft/40" : ""}>
                <td className="px-2.5 py-2 sm:px-4">{formatMonth(s.month)}</td>
                <td className="whitespace-nowrap px-2.5 py-2 text-right sm:px-4">{fmtNum(s.income)}</td>
                <td className="whitespace-nowrap px-2.5 py-2 text-right sm:px-4">{fmtNum(s.spent)}</td>
                <td className={`whitespace-nowrap px-2.5 py-2 text-right font-semibold sm:px-4 ${s.income - s.spent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{fmtNum(s.income - s.spent)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
