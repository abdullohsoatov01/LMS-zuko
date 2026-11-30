"use client";

import { useState, useTransition } from "react";
import { BellRing, ChevronDown, Plus, Trash2 } from "lucide-react";
import { addPayment, deletePayment, remindDebtors, setDiscount } from "@/app/teacher/payments/actions";
import { ActionForm, Field } from "@/components/Forms";
import type { PaymentMethod } from "@/lib/db";
import { METHOD_LABEL, formatMonth, formatSum } from "@/lib/payments";
import { Avatar } from "@/components/Avatar";

export type PaymentView = { id: string; amount: number; month: string; method: PaymentMethod; note: string; paid_at: string };
export type LedgerMonthView = { month: string; charge: number; skipped?: "frozen" | "left" | "free" };

type Props = {
  student: { id: string; full_name: string; avatar: string; group: string; discount: number; frozen: boolean };
  fee: number;
  monthly: number;
  balance: number;
  paid: number;
  months: LedgerMonthView[];
  payments: PaymentView[];
  currentMonth: string;
};

function formatDay(iso: string) {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
}

/** One student row of the payments page; opens into the add-payment form, discount and history. */
export function PaymentPanel({ student, fee, monthly, balance, paid, months, payments, currentMonth }: Props) {
  const [open, setOpen] = useState(false);
  const [discount, setDiscountValue] = useState(String(student.discount));
  const [pending, startTransition] = useTransition();
  const monthOptions = [...new Set([...months.map((m) => m.month), currentMonth])].sort().reverse();

  return (
    <li className="px-4 py-3 sm:px-5">
      {/* Phones: name on top, money below; wider screens: one row. */}
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full flex-wrap items-center gap-x-3 gap-y-2 text-left sm:flex-nowrap">
        <span className="text-xl"><Avatar value={student.avatar} /></span>
        <div className="min-w-0 flex-1">
          <div className="truncate font-medium text-zinc-900">
            {student.full_name} {student.frozen && <span title="Muzlatilgan">❄️</span>}
          </div>
          <div className="text-sm text-zinc-500">
            {student.group} · oyiga {formatSum(monthly)}
            {student.discount > 0 && ` (−${student.discount}%)`}
          </div>
        </div>
        <div className="order-last w-full pl-9 text-left sm:order-none sm:w-auto sm:pl-0 sm:text-right">
          {balance > 0 ? (
            <span className="badge bg-rose-50 text-rose-600">Qarz: {formatSum(balance)}</span>
          ) : (
            <span className="badge badge-green">{balance < 0 ? `Oldindan: ${formatSum(-balance)}` : "To'langan"}</span>
          )}
          <div className="mt-0.5 text-xs text-zinc-400">Jami to'lagan: {formatSum(paid)}</div>
        </div>
        <ChevronDown size={18} className={`shrink-0 text-zinc-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <div className="rounded-xl border border-zinc-200 p-4">
            <h3 className="mb-3 font-semibold text-zinc-900">To'lov qabul qilish</h3>
            <ActionForm action={addPayment} submitLabel="Saqlash" submitIcon={<Plus size={16} />} successText="To'lov saqlandi.">
              <input type="hidden" name="user_id" value={student.id} />
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Summa (so'm)" htmlFor={`amount-${student.id}`}>
                  <input
                    id={`amount-${student.id}`}
                    name="amount"
                    inputMode="numeric"
                    className="input"
                    defaultValue={balance > 0 ? balance : monthly || ""}
                    required
                  />
                </Field>
                <Field label="Qaysi oy uchun" htmlFor={`month-${student.id}`}>
                  <select id={`month-${student.id}`} name="month" className="input" defaultValue={currentMonth}>
                    {monthOptions.map((m) => (
                      <option key={m} value={m}>
                        {formatMonth(m)}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="To'lov turi" htmlFor={`method-${student.id}`}>
                  <select id={`method-${student.id}`} name="method" className="input" defaultValue="cash">
                    {(Object.keys(METHOD_LABEL) as PaymentMethod[]).map((m) => (
                      <option key={m} value={m}>
                        {METHOD_LABEL[m]}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Izoh" htmlFor={`note-${student.id}`}>
                  <input id={`note-${student.id}`} name="note" className="input" maxLength={200} placeholder="ixtiyoriy" />
                </Field>
              </div>
            </ActionForm>

            <div className="mt-4 flex items-end gap-2 border-t border-zinc-100 pt-4">
              <Field label="Chegirma (%)" htmlFor={`discount-${student.id}`}>
                <input
                  id={`discount-${student.id}`}
                  type="number"
                  min={0}
                  max={100}
                  className="input w-28"
                  value={discount}
                  onChange={(e) => setDiscountValue(e.target.value)}
                />
              </Field>
              <button
                type="button"
                className="btn btn-outline"
                disabled={pending || discount === String(student.discount)}
                onClick={() => startTransition(() => setDiscount(student.id, Number(discount)))}
              >
                Saqlash
              </button>
              <span className="pb-2.5 text-xs text-zinc-500">Guruh narxi: {formatSum(fee)}</span>
            </div>
          </div>

          <div className="rounded-xl border border-zinc-200 p-4">
            <h3 className="mb-3 font-semibold text-zinc-900">Oylar</h3>
            <ul className="mb-4 flex flex-wrap gap-1.5 text-xs">
              {months
                .filter((m) => m.skipped !== "free")
                .reverse()
                .map((m) => (
                  <li
                    key={m.month}
                    className={`rounded-md px-2 py-1 ${m.skipped ? "bg-sky-50 text-sky-700" : "bg-zinc-100 text-zinc-700"}`}
                    title={m.skipped === "frozen" ? "Muzlatilgan — hisoblanmadi" : m.skipped === "left" ? "Chiqib ketgan" : undefined}
                  >
                    {formatMonth(m.month)}: {m.skipped ? (m.skipped === "frozen" ? "❄️ 0" : "—") : formatSum(m.charge)}
                  </li>
                ))}
            </ul>
            <h3 className="mb-2 font-semibold text-zinc-900">To'lovlar tarixi</h3>
            {payments.length === 0 ? (
              <p className="text-sm text-zinc-500">Hali to'lov yo'q.</p>
            ) : (
              <ul className="divide-y divide-zinc-100 text-sm">
                {payments.map((p) => (
                  <li key={p.id} className="flex items-center gap-2 py-2">
                    <span className="w-24 shrink-0 text-zinc-500">{formatDay(p.paid_at)}</span>
                    <span className="flex-1">
                      <b className="text-zinc-900">{formatSum(p.amount)}</b> · {formatMonth(p.month)} · {METHOD_LABEL[p.method]}
                      {p.note && <span className="text-zinc-500"> · {p.note}</span>}
                    </span>
                    <button
                      type="button"
                      className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
                      title="O'chirish"
                      disabled={pending}
                      onClick={() => {
                        if (confirm(`${formatSum(p.amount)} to'lov o'chirilsinmi?`)) startTransition(() => deletePayment(p.id));
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </li>
  );
}

export function RemindDebtorsButton({ classId, debtors }: { classId: string | null; debtors: number }) {
  const [pending, startTransition] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  return (
    <div className="flex items-center gap-2">
      {note && <span className="text-sm text-zinc-600">{note}</span>}
      <button
        type="button"
        className="btn btn-outline"
        disabled={pending || debtors === 0}
        onClick={() => {
          if (!confirm(`${debtors} ta qarzdorning ota-onasiga Telegram orqali eslatma yuborilsinmi?`)) return;
          startTransition(async () => {
            const r = await remindDebtors(classId);
            setNote(r.error ?? `Yuborildi: ${r.sent} ta o'quvchi (Telegram ulangan ota-onalarga).`);
          });
        }}
      >
        <BellRing size={16} /> Qarzdorlarga eslatma
      </button>
    </div>
  );
}
