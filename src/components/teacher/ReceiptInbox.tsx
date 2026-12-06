"use client";

import { useState, useTransition } from "react";
import { Check, X } from "lucide-react";
import { confirmReceipt, rejectReceipt } from "@/app/teacher/payments/receipt-actions";

export type InboxReceipt = {
  key: string;
  imageUrl: string | null;
  caption: string;
  sentAt: string;
  students: { id: string; name: string; group: string; suggested: number }[];
};

function ReceiptCard({ r, month }: { r: InboxReceipt; month: string }) {
  const [studentId, setStudentId] = useState(r.students[0]?.id ?? "");
  const student = r.students.find((s) => s.id === studentId);
  const [amount, setAmount] = useState(student?.suggested ? String(student.suggested) : "");
  const [m, setM] = useState(month);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<"ok" | "no" | null>(null);
  const [pending, start] = useTransition();

  if (done) {
    return (
      <div className={`card p-4 text-sm font-medium ${done === "ok" ? "text-emerald-700" : "text-zinc-500"}`}>
        {done === "ok" ? "✅ Tasdiqlandi — to'lov yozildi, ota-onaga xabar ketdi." : "Rad etildi — ota-onaga sababi yuborildi."}
      </div>
    );
  }

  return (
    <div className="card overflow-hidden sm:flex">
      {r.imageUrl ? (
        <a href={r.imageUrl} target="_blank" rel="noopener noreferrer" className="block shrink-0 bg-zinc-100 sm:w-48">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={r.imageUrl} alt="Chek" className="h-48 w-full object-contain sm:h-full" />
        </a>
      ) : (
        <div className="flex h-32 items-center justify-center bg-zinc-100 text-sm text-zinc-400 sm:w-48">Rasm yo'q</div>
      )}
      <div className="flex-1 space-y-3 p-4">
        <div className="text-xs text-zinc-500">
          {new Date(r.sentAt).toLocaleString("uz-UZ", { timeZone: "Asia/Tashkent" })}
          {r.caption && <span className="ml-2 italic text-zinc-700">«{r.caption}»</span>}
        </div>
        <div className="grid gap-2 sm:grid-cols-3">
          <select
            value={studentId}
            onChange={(e) => {
              setStudentId(e.target.value);
              const s = r.students.find((x) => x.id === e.target.value);
              if (s?.suggested) setAmount(String(s.suggested));
            }}
            className="input"
          >
            {r.students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.group}
              </option>
            ))}
          </select>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} inputMode="numeric" placeholder="Summa (so'm)" className="input" />
          <input type="month" value={m} onChange={(e) => setM(e.target.value)} className="input" />
        </div>
        {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={pending}
            onClick={() =>
              start(async () => {
                const res = await confirmReceipt(r.key, studentId, amount, m);
                if (res.error) setError(res.error);
                else setDone("ok");
              })
            }
            className="btn btn-primary flex-1"
          >
            <Check size={16} /> {pending ? "..." : "Tasdiqlash"}
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => {
              const reason = window.prompt("Nega rad etilyapti? (ota-onaga yuboriladi)", "Summa kartaga tushmadi");
              if (reason === null) return;
              start(async () => {
                const res = await rejectReceipt(r.key, reason);
                if (res.error) setError(res.error);
                else setDone("no");
              });
            }}
            className="btn btn-outline text-rose-600"
          >
            <X size={16} /> Rad etish
          </button>
        </div>
      </div>
    </div>
  );
}

/** Receipts parents sent to the bot, waiting for the teacher to confirm. */
export function ReceiptInbox({ receipts, month }: { receipts: InboxReceipt[]; month: string }) {
  if (receipts.length === 0) return null;
  return (
    <section className="mb-5">
      <h2 className="mb-2 flex items-center gap-2 text-lg font-semibold text-zinc-900">
        🧾 Kelgan cheklar <span className="badge badge-amber">{receipts.length}</span>
      </h2>
      <p className="mb-3 text-sm text-zinc-500">
        Botdan kelgan cheklar — tekshirib tasdiqlang.
      </p>
      <div className="space-y-3">
        {receipts.map((r) => (
          <ReceiptCard key={r.key} r={r} month={month} />
        ))}
      </div>
    </section>
  );
}
