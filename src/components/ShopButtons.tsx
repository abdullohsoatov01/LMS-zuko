"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import { Check, Pencil, Save, X } from "lucide-react";
import { handleOrder, updateReward } from "@/app/(app)/shop/actions";

export function OrderButtons({ orderId }: { orderId: string }) {
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex gap-1.5">
      <button
        type="button"
        disabled={pending}
        className="btn btn-success btn-sm"
        onClick={() => startTransition(() => handleOrder(orderId, "given"))}
      >
        <Check size={14} /> Berildi
      </button>
      <button
        type="button"
        disabled={pending}
        className="btn btn-outline btn-sm"
        title="Bekor qilish — sichqonlar qaytariladi"
        onClick={() => {
          if (confirm("Buyurtma bekor qilinsinmi? Sichqonlar o'quvchiga qaytariladi.")) startTransition(() => handleOrder(orderId, "cancelled"));
        }}
      >
        <X size={14} /> Bekor
      </button>
    </div>
  );
}

type EditableReward = { id: string; emoji: string; title: string; price: number; stock: number | null; description: string };

/** Pencil button that opens an inline form to change a gift. */
export function EditRewardButton({ reward }: { reward: EditableReward }) {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(updateReward, undefined);
  useEffect(() => {
    if (state?.ok) setOpen(false);
  }, [state]);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn btn-ghost btn-sm px-2" title="Tahrirlash">
        <Pencil size={16} />
      </button>
    );
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setOpen(false)}>
      <form
        action={action}
        onClick={(e) => e.stopPropagation()}
        className="card w-full max-w-md space-y-3 p-5 shadow-xl"
      >
        <input type="hidden" name="id" value={reward.id} />
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-zinc-900">Sovg'ani tahrirlash</h3>
          <button type="button" onClick={() => setOpen(false)} className="btn btn-ghost btn-sm px-2" aria-label="Yopish">
            <X size={16} />
          </button>
        </div>
        <div className="grid grid-cols-[72px_1fr] gap-3">
          <label>
            <span className="label">Emoji</span>
            <input name="emoji" className="input text-center text-xl" defaultValue={reward.emoji} maxLength={8} />
          </label>
          <label>
            <span className="label">Nomi</span>
            <input name="title" className="input" defaultValue={reward.title} maxLength={80} required />
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <label>
            <span className="label">Narxi (🐭)</span>
            <input name="price" type="number" min={1} className="input" defaultValue={reward.price} required />
          </label>
          <label>
            <span className="label">Soni</span>
            <input name="stock" type="number" min={0} className="input" defaultValue={reward.stock ?? ""} placeholder="cheklanmagan" />
          </label>
        </div>
        <label className="block">
          <span className="label">Tavsif</span>
          <textarea name="description" rows={2} className="input" defaultValue={reward.description} maxLength={300} />
        </label>
        {state?.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{state.error}</p>}
        <div className="flex justify-end">
          <button type="submit" disabled={pending} className="btn btn-primary">
            <Save size={16} /> {pending ? "Saqlanmoqda..." : "Saqlash"}
          </button>
        </div>
      </form>
    </div>
  );
}
