import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { requireTeacher } from "@/lib/auth";
import { db } from "@/lib/db";
import { getEconomy } from "@/lib/economy";
import { EXPENSE_CATEGORIES, getExpenses } from "@/lib/expenses";
import { todayString } from "@/lib/gamification";
import { formatMonth, formatSum, nextMonth } from "@/lib/payments";
import { getTeacherClasses } from "@/lib/queries";
import { formatShortDate } from "@/lib/schedule";
import { PageHeader, StatTile } from "@/components/AppShell";
import { ActionButton, ActionForm, Field } from "@/components/Forms";
import { addExpense, deleteExpense } from "./actions";

export const metadata = { title: "Xarajatlar" };

const prevMonth = (m: string) => {
  const [y, mo] = m.split("-").map(Number);
  return mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
};

/** Money in, money out, what's left: payments received vs the center's expenses for a month. */
export default async function ExpensesPage({ searchParams }: { searchParams: Promise<{ m?: string }> }) {
  const teacher = await requireTeacher();
  const current = todayString().slice(0, 7);
  const { m } = await searchParams;
  const month = m && /^\d{4}-(0[1-9]|1[0-2])$/.test(m) && m <= current ? m : current;
  const from = `${month}-01`;
  const to = `${nextMonth(month)}-01`;

  const classes = await getTeacherClasses(teacher.id);
  const { data: studentData } = classes.length
    ? await db().from("users").select("id").in("class_id", classes.map((c) => c.id)).eq("role", "student")
    : { data: [] };
  const ids = (studentData ?? []).map((s) => s.id as string);
  const [expenses, econ, { data: payData }, { data: orderData }] = await Promise.all([
    getExpenses(teacher.id, month),
    getEconomy(),
    ids.length ? db().from("payments").select("amount").in("user_id", ids).gte("paid_at", `${from}T00:00:00+05:00`).lt("paid_at", `${to}T00:00:00+05:00`) : Promise.resolve({ data: [] }),
    ids.length ? db().from("reward_orders").select("price").in("user_id", ids).eq("status", "given").gte("handled_at", from).lt("handled_at", to) : Promise.resolve({ data: [] }),
  ]);

  const income = (payData ?? []).reduce((n, p) => n + ((p.amount as number) ?? 0), 0);
  // Gifts handed out from the mice shop, valued at the teacher's «1 🐭 = N so'm» (unless entered by hand).
  const manualPrizes = expenses.some((e) => e.category === "prizes");
  const autoPrizes = manualPrizes ? 0 : (orderData ?? []).reduce((n, o) => n + ((o.price as number) ?? 0), 0) * econ.somPerMouse;
  const spent = expenses.reduce((n, e) => n + e.amount, 0) + autoPrizes;
  const profit = income - spent;
  const byCategory = EXPENSE_CATEGORIES.map((c) => ({
    ...c,
    total: expenses.filter((e) => e.category === c.id).reduce((n, e) => n + e.amount, 0) + (c.id === "prizes" ? autoPrizes : 0),
  }))
    .filter((c) => c.total > 0)
    .sort((a, b) => b.total - a.total);

  const months: string[] = [];
  for (let mm = current, i = 0; i < 6; i++, mm = prevMonth(mm)) months.push(mm);

  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="Xarajatlar" mascot="think" subtitle={`${formatMonth(month)} · daromad, xarajat va sof foyda`} />

      <div className="mb-4 flex gap-2 overflow-x-auto pb-1">
        {months.map((mm) => (
          <Link
            key={mm}
            href={mm === current ? "/teacher/expenses" : `/teacher/expenses?m=${mm}`}
            className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold ${mm === month ? "border-primary bg-primary text-white" : "border-zinc-200 bg-surface text-zinc-700"}`}
          >
            {formatMonth(mm)}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatTile icon={<span className="text-lg">💵</span>} label="Daromad (to'lovlar)" value={formatSum(income)} />
        <StatTile icon={<span className="text-lg">🧾</span>} label="Xarajat" value={formatSum(spent)} />
        <StatTile
          icon={<span className="text-lg">{profit >= 0 ? "📈" : "📉"}</span>}
          label="Sof foyda"
          value={<span className={profit >= 0 ? "text-emerald-600" : "text-rose-600"}>{formatSum(profit)}</span>}
        />
        <StatTile icon={<span className="text-lg">%</span>} label="Rentabellik" value={income ? `${Math.round((profit / income) * 100)}%` : "—"} />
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
                  <input id="amount" name="amount" inputMode="numeric" className="input" required placeholder="1 500 000" />
                </Field>
                <Field label="Sana" htmlFor="date">
                  <input id="date" name="date" type="date" className="input" required defaultValue={month === current ? todayString() : `${month}-01`} />
                </Field>
              </div>
              <Field label="Izoh" htmlFor="note">
                <input id="note" name="note" className="input" maxLength={200} placeholder="Masalan: noyabr ijarasi" />
              </Field>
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
                      {c.emoji} {c.label}
                    </span>
                    <b className="text-zinc-900">{formatSum(c.total)}</b>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(3, (c.total / spent) * 100)}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card mt-4 overflow-hidden">
        <h2 className="border-b border-zinc-200 px-4 py-3 font-semibold text-zinc-900 sm:px-5">Ro'yxat</h2>
        <ul className="divide-y divide-zinc-100">
          {autoPrizes > 0 && (
            <li className="flex items-center gap-3 px-4 py-3 text-sm sm:px-5">
              <span className="text-xl">🎁</span>
              <div className="min-w-0 flex-1">
                <div className="font-medium text-zinc-900">Sichqon do'konidan berilgan sovg'alar</div>
                <div className="text-xs text-zinc-500">Avtomatik: berilgan sovg'alar × 1 🐭 = {formatSum(econ.somPerMouse)}. Qo'lda «Sovg'alar» kiritsangiz, bu qator o'chadi.</div>
              </div>
              <b className="text-zinc-900">{formatSum(autoPrizes)}</b>
            </li>
          )}
          {expenses.map((e) => {
            const c = EXPENSE_CATEGORIES.find((x) => x.id === e.category);
            return (
              <li key={e.id} className="flex items-center gap-3 px-4 py-3 text-sm sm:px-5">
                <span className="text-xl">{c?.emoji}</span>
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-zinc-900">{c?.label}</div>
                  <div className="truncate text-xs text-zinc-500">
                    {formatShortDate(e.date)}
                    {e.note ? ` · ${e.note}` : ""}
                  </div>
                </div>
                <b className="shrink-0 text-zinc-900">{formatSum(e.amount)}</b>
                <ActionButton action={deleteExpense.bind(null, month, e.id)} confirmText="Bu xarajat o'chirilsinmi?" title="O'chirish">
                  <Trash2 size={14} />
                </ActionButton>
              </li>
            );
          })}
          {expenses.length === 0 && autoPrizes === 0 && <li className="px-5 py-6 text-center text-sm text-zinc-500">Hali yozuv yo'q.</li>}
        </ul>
      </section>
    </div>
  );
}
