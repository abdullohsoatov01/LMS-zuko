"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import confetti from "canvas-confetti";
import { Check, ShoppingBag, Target, X } from "lucide-react";
import { buyReward, cancelMyOrder } from "@/app/(app)/shop/actions";
import { RewardPicture } from "./RewardImage";

export type ShopReward = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  price: number;
  stock: number | null;
  image?: string;
  bought: number;
};

type Filter = "all" | "can" | "cheap" | "expensive";
const FILTERS: [Filter, string][] = [
  ["all", "Hammasi"],
  ["can", "Olsa bo'ladi"],
  ["cheap", "Arzon → qimmat"],
  ["expensive", "Qimmat → arzon"],
];
const GOAL_KEY = "shop-goal";

function readGoal() {
  try {
    return localStorage.getItem(GOAL_KEY);
  } catch {
    return null;
  }
}

function Progress({ value, max }: { value: number; max: number }) {
  const pct = Math.min(100, Math.round((value / Math.max(1, max)) * 100));
  return (
    <div className="h-2 overflow-hidden rounded-full bg-zinc-100">
      <div className={`h-full rounded-full transition-all ${pct >= 100 ? "bg-emerald-500" : "bg-primary"}`} style={{ width: `${pct}%` }} />
    </div>
  );
}

/** The student's shop: wallet goal, filters, and gift cards with an in-card confirm step. */
export function ShopGrid({ rewards, balance }: { rewards: ShopReward[]; balance: number }) {
  const router = useRouter();
  const [filter, setFilter] = useState<Filter>("all");
  const [goal, setGoal] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<string | null>(null);
  const [message, setMessage] = useState<{ id: string; ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();

  useEffect(() => setGoal(readGoal()), []);

  function toggleGoal(id: string) {
    const next = goal === id ? null : id;
    setGoal(next);
    try {
      if (next) localStorage.setItem(GOAL_KEY, next);
      else localStorage.removeItem(GOAL_KEY);
    } catch {}
  }

  const shown = useMemo(() => {
    const list = rewards.filter((r) => (filter === "can" ? balance >= r.price && (r.stock === null || r.stock > 0) : true));
    if (filter === "expensive") return [...list].sort((a, b) => b.price - a.price);
    return [...list].sort((a, b) => a.price - b.price);
  }, [rewards, filter, balance]);

  const goalReward = rewards.find((r) => r.id === goal);
  const nextTarget = rewards
    .filter((r) => r.price > balance && (r.stock === null || r.stock > 0))
    .sort((a, b) => a.price - b.price)[0];

  function buy(r: ShopReward) {
    setMessage(null);
    startTransition(async () => {
      const res = await buyReward(r.id);
      setConfirming(null);
      if (res.error) {
        setMessage({ id: r.id, ok: false, text: res.error });
        return;
      }
      setMessage({ id: r.id, ok: true, text: "Olindi! Ustozdan sovg'angni ol 🎉" });
      if (goal === r.id) toggleGoal(r.id);
      confetti({ particleCount: 120, spread: 75, origin: { y: 0.7 } });
      router.refresh();
    });
  }

  return (
    <div className="space-y-4">
      {(goalReward || nextTarget) && (
        <div className="grid gap-3 sm:grid-cols-2">
          {goalReward && (
            <div className="card flex items-center gap-3 border-primary/40 p-4">
              <span className="text-3xl">{goalReward.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow flex items-center gap-1">
                  <Target size={12} /> Mening maqsadim
                </div>
                <div className="truncate font-semibold text-zinc-900">{goalReward.title}</div>
                <div className="mt-1.5">
                  <Progress value={balance} max={goalReward.price} />
                </div>
                <div className="mt-1 text-xs text-zinc-500">
                  {balance >= goalReward.price ? "Yetarli — olishing mumkin! 🎉" : `Yana ${goalReward.price - balance} 🐭 kerak`}
                </div>
              </div>
            </div>
          )}
          {nextTarget && nextTarget.id !== goalReward?.id && (
            <div className="card flex items-center gap-3 p-4">
              <span className="text-3xl">{nextTarget.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="eyebrow">Eng yaqin sovg'a</div>
                <div className="truncate font-semibold text-zinc-900">{nextTarget.title}</div>
                <div className="mt-1.5">
                  <Progress value={balance} max={nextTarget.price} />
                </div>
                <div className="mt-1 text-xs text-zinc-500">Yana {nextTarget.price - balance} 🐭 to'plasang bo'ladi</div>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="inline-flex flex-wrap rounded-lg border border-zinc-200 bg-zinc-100/70 p-1">
        {FILTERS.map(([f, label]) => (
          <button
            key={f}
            type="button"
            onClick={() => setFilter(f)}
            className={`rounded-md px-3.5 py-1.5 text-sm transition ${
              filter === f ? "bg-surface font-medium text-zinc-900 shadow-sm" : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <div className="card p-6 text-center text-[15px] text-zinc-500">
          Hozircha bunday sovg'a yo'q. Darsda faol bo'l — ustoz sichqon beradi 🐭
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((r) => {
            const soldOut = r.stock !== null && r.stock <= 0;
            const enough = balance >= r.price;
            const isGoal = goal === r.id;
            return (
              <div key={r.id} className={`card card-hover flex flex-col overflow-hidden ${isGoal ? "ring-2 ring-primary" : ""}`}>
                <div className="relative">
                  <RewardPicture image={r.image} emoji={r.emoji} title={r.title} className="h-44" />
                  <span className="absolute right-3 top-3 rounded-full bg-[#1d1b4b] px-3 py-1 text-sm font-bold text-white shadow-[0_2px_0_#ff6a13]">
                    🐭 {r.price}
                  </span>
                  {enough && !soldOut && (
                    <span className="absolute left-3 top-3 rounded-full bg-emerald-500 px-2.5 py-1 text-xs font-bold text-white">
                      Olsa bo'ladi!
                    </span>
                  )}
                  {r.bought >= 3 && (
                    <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-bold text-zinc-800">
                      🔥 Mashhur
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-5 pt-4">
                  <div className="flex items-start gap-2">
                    <h3 className="min-w-0 flex-1 font-semibold text-zinc-900">
                      {r.emoji} {r.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleGoal(r.id)}
                      title={isGoal ? "Maqsaddan olib tashlash" : "Maqsad qilish"}
                      className={`rounded-md p-1 transition ${isGoal ? "text-primary-text" : "text-zinc-300 hover:text-zinc-600"}`}
                    >
                      <Target size={18} />
                    </button>
                  </div>
                  {r.description && <p className="mt-2 text-sm text-zinc-600">{r.description}</p>}
                  <p className="mt-2 text-xs text-zinc-400">
                    {r.stock === null ? "Cheklanmagan" : r.stock > 0 ? `Qoldi: ${r.stock} ta` : "Tugagan"}
                  </p>
                  {!enough && !soldOut && (
                    <div className="mt-3">
                      <Progress value={balance} max={r.price} />
                      <div className="mt-1 text-xs text-zinc-500">
                        🐭 {balance} / {r.price}
                      </div>
                    </div>
                  )}

                  <div className="mt-auto pt-4">
                    {soldOut ? (
                      <button type="button" disabled className="btn btn-outline w-full">
                        Tugagan
                      </button>
                    ) : confirming === r.id ? (
                      <div className="rounded-xl bg-primary-soft p-3">
                        <p className="mb-2 text-center text-sm font-medium text-zinc-800">
                          🐭 {r.price} sarflanadi. Qoladi: {balance - r.price}
                        </p>
                        <div className="flex gap-2">
                          <button type="button" disabled={pending} onClick={() => buy(r)} className="btn btn-primary btn-sm flex-1">
                            <Check size={14} /> {pending ? "..." : "Ha, olaman"}
                          </button>
                          <button type="button" onClick={() => setConfirming(null)} className="btn btn-outline btn-sm">
                            <X size={14} /> Yo'q
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        disabled={!enough || pending}
                        onClick={() => setConfirming(r.id)}
                        className={`btn w-full ${enough ? "btn-primary" : "btn-outline"}`}
                      >
                        <ShoppingBag size={16} /> {enough ? `🐭 ${r.price} ga olish` : `Yana ${r.price - balance} 🐭 kerak`}
                      </button>
                    )}
                    {message?.id === r.id && (
                      <p className={`mt-2 text-center text-sm font-medium ${message.ok ? "text-emerald-600" : "text-rose-600"}`}>
                        {message.text}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Lets the student take back a gift the teacher hasn't handed over yet. */
export function CancelOrderButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="flex items-center gap-2">
      {error && <span className="text-xs text-rose-600">{error}</span>}
      <button
        type="button"
        disabled={pending}
        className="btn btn-ghost btn-sm px-2 text-zinc-500 hover:text-rose-600"
        onClick={() => {
          if (!confirm("Buyurtma bekor qilinsinmi? Sichqonlaring qaytariladi.")) return;
          startTransition(async () => {
            const r = await cancelMyOrder(orderId);
            if (r.error) setError(r.error);
            else router.refresh();
          });
        }}
      >
        <X size={14} /> Bekor qilish
      </button>
    </span>
  );
}
