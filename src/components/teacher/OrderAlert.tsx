"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Mascot } from "@/components/Mascot";

export type PendingOrder = { id: string; student: string; group: string; title: string; emoji: string; price: number; at: string };

const SEEN = "seen-orders-at";

function ago(iso: string) {
  const min = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (min < 1) return "hozirgina";
  if (min < 60) return `${min} daqiqa oldin`;
  const h = Math.round(min / 60);
  return h < 24 ? `${h} soat oldin` : `${Math.round(h / 24)} kun oldin`;
}

/**
 * When a student orders a gift from the shop, the teacher sees it the moment they open the site:
 * a pop-up with the new orders (newer than the last time it was closed). While the site is open,
 * it checks again every 2 minutes.
 */
export function OrderAlert({ orders }: { orders: PendingOrder[] }) {
  const router = useRouter();
  const [fresh, setFresh] = useState<PendingOrder[]>([]);

  useEffect(() => {
    let seen = "";
    try {
      seen = localStorage.getItem(SEEN) ?? "";
    } catch {}
    setFresh(orders.filter((o) => o.at > seen));
  }, [orders]);

  useEffect(() => {
    const t = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, 120000);
    return () => clearInterval(t);
  }, [router]);

  function close() {
    try {
      localStorage.setItem(SEEN, orders[0]?.at ?? new Date().toISOString());
    } catch {}
    setFresh([]);
  }

  if (fresh.length === 0) return null;
  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 p-3 backdrop-blur-[2px] sm:items-center sm:p-4" onClick={close}>
      <div
        role="dialog"
        aria-label="Yangi buyurtmalar"
        className="animate-pop w-full max-w-md overflow-hidden rounded-3xl bg-surface shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative flex items-center gap-3 bg-hero px-5 py-4 text-white">
          <Mascot pose="jump" face="wow" className="-my-3 w-20 shrink-0" />
          <div>
            <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">🛍️ Do'kon</div>
            <div className="font-display text-xl font-bold leading-tight">
              {fresh.length === 1 ? "Yangi buyurtma!" : `${fresh.length} ta yangi buyurtma!`}
            </div>
          </div>
        </div>
        <ul className="max-h-[50vh] divide-y divide-zinc-100 overflow-y-auto">
          {fresh.map((o) => (
            <li key={o.id} className="flex items-center gap-3 px-5 py-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-2xl">{o.emoji}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-semibold text-zinc-900">{o.title}</div>
                <div className="truncate text-sm text-zinc-500">
                  {o.student}
                  {o.group ? ` · ${o.group}` : ""} · {ago(o.at)}
                </div>
              </div>
              <span className="shrink-0 text-sm font-bold text-primary-text">{o.price} 🐭</span>
            </li>
          ))}
        </ul>
        <div className="flex gap-2 border-t border-zinc-100 p-4">
          <button type="button" onClick={close} className="btn btn-outline flex-1">
            Keyinroq
          </button>
          <Link href="/teacher/shop" onClick={close} className="btn btn-primary flex-1">
            Buyurtmalarni ko'rish
          </Link>
        </div>
      </div>
    </div>
  );
}
