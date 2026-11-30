"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Copy, Download, Pencil, Repeat, Trash2, X } from "lucide-react";
import { copyRecurring, deleteExpense, updateExpense } from "@/app/teacher/expenses/actions";
import { EXPENSE_CATEGORIES, type Expense } from "@/lib/expense-categories";

const fmt = (n: number) => Math.round(n).toLocaleString("en-US").replace(/,/g, " ");
/** 1 234 000 → "1,2 mln", 345 000 → "345 ming" (axis and bar labels). */
const short = (n: number) => {
  const a = Math.abs(n);
  const s = a >= 1e6 ? `${(a / 1e6).toFixed(a >= 1e7 ? 0 : 1).replace(".", ",")} mln` : a >= 1e3 ? `${Math.round(a / 1e3)} ming` : `${a}`;
  return (n < 0 ? "−" : "") + s;
};

/** Amount field that shows «1 500 000» while typing; the form still posts the digits. */
export function AmountInput({ name, defaultValue = "", required }: { name: string; defaultValue?: string; required?: boolean }) {
  const [v, setV] = useState(defaultValue ? fmt(Number(defaultValue)) : "");
  return (
    <input
      name={name}
      inputMode="numeric"
      required={required}
      value={v}
      onChange={(e) => {
        const digits = e.target.value.replace(/\D/g, "").slice(0, 11);
        setV(digits ? fmt(Number(digits)) : "");
      }}
      placeholder="1 500 000"
      className="input"
    />
  );
}

/** Unambiguous 3-letter months (Iyun / Iyul both start with «Iyu»). */
const SHORT = ["Yan", "Fev", "Mar", "Apr", "May", "Iyn", "Iyl", "Avg", "Sen", "Okt", "Noy", "Dek"];

export type MonthPoint = { month: string; label: string; income: number; spent: number };

/**
 * Income vs expenses for the last months: grouped bars on one axis (both in so'm), profit written under
 * each month, a tooltip on hover/tap. Colors: categorical slots 1 and 2 (validated light + dark);
 * the table below the chart is the accessible view.
 */
export function FinanceChart({ data, current }: { data: MonthPoint[]; current: string }) {
  const [hover, setHover] = useState<string | null>(null);
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.spent]));
  const H = 160;
  if (data.every((d) => !d.income && !d.spent)) {
    return (
      <div className="flex h-[200px] flex-col items-center justify-center gap-1 rounded-xl bg-zinc-50 text-center text-sm text-zinc-500">
        <span className="text-3xl">📊</span>
        Hali ma'lumot yo'q. To'lov yoki xarajat kiritilgach, oylar bo'yicha grafik shu yerda chiqadi.
      </div>
    );
  }
  return (
    <div className="fin-viz">
      <div className="mb-3 flex flex-wrap items-center gap-4 text-sm text-zinc-600">
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm" style={{ background: "var(--fin-income)" }} /> Daromad
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-3 rounded-sm" style={{ background: "var(--fin-spent)" }} /> Xarajat
        </span>
      </div>
      <div className="relative">
        {/* recessive grid: 0, half, max */}
        {[1, 0.5, 0].map((g) => (
          <div key={g} className="absolute inset-x-0 border-t border-dashed border-zinc-200" style={{ top: `${(1 - g) * H}px` }}>
            <span className="absolute -top-2.5 left-0 bg-surface pr-1 text-[10px] text-zinc-400">{g ? short(max * g) : "0"}</span>
          </div>
        ))}
        <div className="relative flex items-end justify-around gap-1 pl-10" style={{ height: H }}>
          {data.map((d) => {
            const on = hover === d.month;
            return (
              <button
                key={d.month}
                type="button"
                onMouseEnter={() => setHover(d.month)}
                onMouseLeave={() => setHover(null)}
                onFocus={() => setHover(d.month)}
                onBlur={() => setHover(null)}
                onClick={() => setHover(on ? null : d.month)}
                className="group relative flex h-full flex-1 items-end justify-center gap-[2px] rounded-md px-0.5 outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`${d.label}: daromad ${fmt(d.income)} so'm, xarajat ${fmt(d.spent)} so'm`}
              >
                {on && <span className="absolute inset-0 rounded-md bg-zinc-100/70" />}
                {(["income", "spent"] as const).map((k) => (
                  <span
                    key={k}
                    className="relative w-full max-w-[22px] rounded-t-[4px]"
                    style={{ height: `${Math.max(d[k] ? 3 : 0, (d[k] / max) * (H - 8))}px`, background: k === "income" ? "var(--fin-income)" : "var(--fin-spent)" }}
                  />
                ))}
                {on && (
                  <span className="pointer-events-none absolute bottom-full z-10 mb-2 w-max rounded-lg border border-zinc-200 bg-surface px-3 py-2 text-left text-xs shadow-lg">
                    <b className="block text-zinc-900">{d.label}</b>
                    <span className="block text-zinc-600">Daromad: {fmt(d.income)}</span>
                    <span className="block text-zinc-600">Xarajat: {fmt(d.spent)}</span>
                    <span className={`block font-semibold ${d.income - d.spent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>Foyda: {fmt(d.income - d.spent)}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      <div className="mt-1 flex justify-around gap-1 pl-10">
        {data.map((d) => (
          <div key={d.month} className="flex-1 text-center">
            <div className={`text-[11px] ${d.month === current ? "font-bold text-zinc-900" : "text-zinc-500"}`}>{SHORT[Number(d.month.slice(5, 7)) - 1]}</div>
            <div className={`text-[10px] font-semibold ${d.income - d.spent >= 0 ? "text-emerald-600" : "text-rose-600"}`}>{d.income || d.spent ? short(d.income - d.spent) : "—"}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** «Last month's rent, salaries…: copy into this month» — one tap at the start of a month. */
export function CopyRecurringBanner({ month, items }: { month: string; items: { label: string; amount: number }[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [note, setNote] = useState<string | null>(null);
  if (items.length === 0) return null;
  const total = items.reduce((n, i) => n + i.amount, 0);
  return (
    <div className="card mt-4 flex flex-wrap items-center gap-3 border-sky-200 bg-sky-50 p-4 dark:bg-sky-500/10">
      <Repeat size={20} className="text-sky-600" />
      <div className="min-w-0 flex-1 text-sm">
        <div className="font-semibold text-zinc-900">O'tgan oydan {items.length} ta doimiy xarajat · {fmt(total)} so'm</div>
        <div className="truncate text-zinc-600">{items.map((i) => i.label).join(", ")}</div>
        {note && <div className="text-emerald-700">{note}</div>}
      </div>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          start(async () => {
            const r = await copyRecurring(month);
            setNote(r.error ?? `${r.copied} ta xarajat qo'shildi ✓`);
            router.refresh();
          })
        }
        className="btn btn-primary btn-sm"
      >
        <Copy size={15} /> {pending ? "..." : "Shu oyga ko'chirish"}
      </button>
    </div>
  );
}

/** One expense: view, ✏️ edit in place, 🗑 delete. */
export function ExpenseRow({ month, e }: { month: string; e: Expense }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [v, setV] = useState({ date: e.date, category: e.category as string, amount: fmt(e.amount), note: e.note, recurring: Boolean(e.recurring) });
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const c = EXPENSE_CATEGORIES.find((x) => x.id === e.category);

  if (!editing) {
    return (
      <li className="flex items-center gap-3 px-4 py-3 text-sm sm:px-5">
        <span className="text-xl">{c?.emoji}</span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 font-medium text-zinc-900">
            {c?.label}
            {e.recurring && (
              <span className="badge bg-sky-50 text-[11px] text-sky-700" title="Har oy takrorlanadi">
                <Repeat size={11} className="mr-0.5 inline" />
                doimiy
              </span>
            )}
          </div>
          <div className="truncate text-xs text-zinc-500">
            {e.date.slice(8, 10)}.{e.date.slice(5, 7)}
            {e.note ? ` · ${e.note}` : ""}
          </div>
        </div>
        <b className="shrink-0 text-zinc-900">{fmt(e.amount)}</b>
        <button type="button" onClick={() => setEditing(true)} className="btn btn-outline btn-sm" title="Tahrirlash">
          <Pencil size={14} />
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!confirm("Bu xarajat o'chirilsinmi?")) return;
            start(async () => {
              await deleteExpense(month, e.id);
              router.refresh();
            });
          }}
          className="btn btn-outline btn-sm"
          title="O'chirish"
        >
          <Trash2 size={14} />
        </button>
      </li>
    );
  }

  return (
    <li className="space-y-2 bg-zinc-50 px-4 py-3 sm:px-5">
      <div className="grid gap-2 sm:grid-cols-[1fr_1fr_140px]">
        <select value={v.category} onChange={(x) => setV({ ...v, category: x.target.value })} className="input">
          {EXPENSE_CATEGORIES.map((k) => (
            <option key={k.id} value={k.id}>
              {k.emoji} {k.label}
            </option>
          ))}
        </select>
        <input
          value={v.amount}
          inputMode="numeric"
          onChange={(x) => {
            const d = x.target.value.replace(/\D/g, "").slice(0, 11);
            setV({ ...v, amount: d ? fmt(Number(d)) : "" });
          }}
          className="input"
        />
        <input type="date" value={v.date} onChange={(x) => setV({ ...v, date: x.target.value })} className="input" />
      </div>
      <input value={v.note} onChange={(x) => setV({ ...v, note: x.target.value })} maxLength={200} placeholder="Izoh" className="input" />
      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input type="checkbox" checked={v.recurring} onChange={(x) => setV({ ...v, recurring: x.target.checked })} /> Har oy takrorlanadi
      </label>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await updateExpense(month, e.id, v);
              if (r.error) setError(r.error);
              else {
                setEditing(false);
                router.refresh();
              }
            })
          }
          className="btn btn-primary btn-sm"
        >
          <Check size={14} /> Saqlash
        </button>
        <button type="button" onClick={() => setEditing(false)} className="btn btn-outline btn-sm">
          <X size={14} /> Bekor
        </button>
      </div>
    </li>
  );
}

/** Downloads the month as a CSV that opens in Excel (UTF-8 with BOM, «;» separators). */
export function CsvButton({ filename, rows }: { filename: string; rows: (string | number)[][] }) {
  return (
    <button
      type="button"
      onClick={() => {
        const esc = (x: string | number) => {
          const s = String(x);
          return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        };
        const csv = "﻿" + rows.map((r) => r.map(esc).join(";")).join("\r\n");
        const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
      }}
      className="btn btn-outline btn-sm"
    >
      <Download size={15} /> Excel (CSV)
    </button>
  );
}
