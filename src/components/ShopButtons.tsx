"use client";

import { useState, useTransition } from "react";
import { Check, ShoppingBag, X } from "lucide-react";
import { buyReward, handleOrder } from "@/app/(app)/shop/actions";

export function BuyButton({ rewardId, price, balance, title }: { rewardId: string; price: number; balance: number; title: string }) {
  const [pending, startTransition] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const enough = balance >= price;
  return (
    <div>
      <button
        type="button"
        disabled={pending || !enough}
        className={`btn w-full ${enough ? "btn-primary" : "btn-outline"}`}
        onClick={() => {
          if (!confirm(`«${title}» ${price} ta sichqon evaziga olinsinmi?`)) return;
          startTransition(async () => {
            const r = await buyReward(rewardId);
            setMsg(r.error ? { ok: false, text: r.error } : { ok: true, text: "Olindi! Ustozdan sovg'angni ol 🎉" });
          });
        }}
      >
        <ShoppingBag size={16} /> {enough ? `🐭 ${price} ga olish` : `Yana ${price - balance} 🐭 kerak`}
      </button>
      {msg && (
        <p className={`mt-2 text-center text-sm font-medium ${msg.ok ? "text-emerald-600" : "text-rose-600"}`}>{msg.text}</p>
      )}
    </div>
  );
}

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
