"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Gift } from "lucide-react";
import { claimQuest } from "@/app/(app)/wardrobe/actions";
import { itemById } from "@/lib/wardrobe-items";
import type { QuestState } from "@/lib/quests";

const ddmm = (d: string) => `${d.slice(8, 10)}.${d.slice(5, 7)}`;

/** This week's Zuko quest: progress, and a mystery wardrobe item when it's done. */
export function QuestCard({ quest }: { quest: QuestState }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [won, setWon] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ratio = quest.progress / quest.target;

  return (
    <section
      className={`card mb-6 overflow-hidden ${quest.done && !quest.claimed && !won ? "ring-2 ring-amber-400" : ""}`}
    >
      <div className="flex items-center gap-4 p-4 sm:p-5">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 text-3xl shadow">
          {quest.claimed || won ? "✅" : quest.emoji}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-wide text-amber-600">
            Haftalik topshiriq · {ddmm(quest.monday)}–{ddmm(quest.ends)}
          </div>
          <div className="font-display text-lg font-bold leading-tight text-zinc-900">{quest.title}</div>
          <div className="mt-2 flex items-center gap-2">
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-zinc-100">
              <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-orange-500 transition-all" style={{ width: `${Math.max(4, ratio * 100)}%` }} />
            </div>
            <span className="text-sm font-semibold text-zinc-700">
              {quest.progress}/{quest.target} {quest.unit}
            </span>
          </div>
          <p className="mt-1 text-xs text-zinc-500">
            {won
              ? `🎉 Mukofot: ${itemById(won)?.emoji ?? "🎁"} ${itemById(won)?.name ?? "yangi narsa"} — pastdagi do'konda sizniki!`
              : quest.claimed
                ? "Mukofot olindi. Dushanba kuni yangi topshiriq!"
                : quest.done
                  ? "Bajarildi! Sirli sovg'ani oling 👇"
                  : `${quest.hint} · Mukofot: 🎁 sirli noyob narsa`}
          </p>
        </div>
      </div>
      {quest.done && !quest.claimed && !won && (
        <button
          type="button"
          disabled={pending}
          onClick={() =>
            start(async () => {
              const r = await claimQuest();
              if (r.error) setError(r.error);
              else {
                setWon(r.itemId ?? "xp");
                router.refresh();
              }
            })
          }
          className="flex w-full items-center justify-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 py-3 font-display font-bold text-white transition hover:brightness-105"
        >
          <Gift size={18} /> {pending ? "Ochilmoqda..." : "Sirli sovg'ani ochish"}
        </button>
      )}
      {error && <p className="px-5 pb-3 text-sm text-rose-600">{error}</p>}
    </section>
  );
}
