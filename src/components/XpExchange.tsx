"use client";

import { useState, useTransition } from "react";
import { ArrowRight, Minus, Plus } from "lucide-react";
import { exchangeXp } from "@/app/(app)/exchange-actions";
import { DEFAULT_ECONOMY } from "@/lib/economy-defaults";

/** XP → mice exchange at the teacher's rate. The leaderboard keeps the full XP. */
export function XpExchange({
  spendable: initialSpendable,
  mice: initialMice,
  xpPerPack: XP_PER_PACK = DEFAULT_ECONOMY.xpPerPack,
  micePerPack: MICE_PER_PACK = DEFAULT_ECONOMY.micePerPack,
}: {
  spendable: number;
  mice: number;
  /** The teacher's rate (economy settings). */
  xpPerPack?: number;
  micePerPack?: number;
}) {
  const [spendable, setSpendable] = useState(initialSpendable);
  const [mice, setMice] = useState(initialMice);
  const max = Math.floor(spendable / XP_PER_PACK);
  const [packs, setPacks] = useState(max > 0 ? 1 : 0);
  const [note, setNote] = useState<{ ok?: string; error?: string }>({});
  const [pending, start] = useTransition();

  const change = (d: number) => setPacks((p) => Math.min(max, Math.max(max > 0 ? 1 : 0, p + d)));

  return (
    <section className="card overflow-hidden">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-zinc-900">⚡ XP → 🐭 almashtirish</h2>
          <p className="text-sm text-zinc-500">
            {XP_PER_PACK} XP = {MICE_PER_PACK} sichqon. Reytingdagi XP'ing kamaymaydi.
          </p>
        </div>
        <div className="text-right text-sm">
          <div className="font-display text-xl font-bold text-zinc-900">{spendable} XP</div>
          <div className="text-xs text-zinc-500">almashtirsa bo'ladi</div>
        </div>
      </div>

      <div className="flex flex-col items-center gap-4 p-5 sm:flex-row">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => change(-1)} disabled={packs <= 1 || pending} className="btn btn-outline btn-sm px-2" aria-label="Kamaytirish">
            <Minus size={16} />
          </button>
          <div className="min-w-[88px] rounded-xl bg-amber-50 px-3 py-2 text-center">
            <div className="font-display text-lg font-bold text-amber-700">{packs * XP_PER_PACK} XP</div>
          </div>
          <button type="button" onClick={() => change(1)} disabled={packs >= max || pending} className="btn btn-outline btn-sm px-2" aria-label="Ko'paytirish">
            <Plus size={16} />
          </button>
        </div>
        <ArrowRight className="hidden text-zinc-400 sm:block" />
        <div className="min-w-[88px] rounded-xl bg-primary-soft px-3 py-2 text-center">
          <div className="font-display text-lg font-bold text-primary-text">{packs * MICE_PER_PACK} 🐭</div>
        </div>
        <div className="flex flex-1 flex-wrap justify-end gap-2">
          {max > 1 && (
            <button type="button" onClick={() => setPacks(max)} disabled={pending} className="btn btn-ghost btn-sm">
              Hammasi ({max * XP_PER_PACK} XP)
            </button>
          )}
          <button
            type="button"
            disabled={packs < 1 || pending}
            onClick={() =>
              start(async () => {
                const r = await exchangeXp(packs);
                if (r.error) return setNote({ error: r.error });
                setSpendable(r.spendable ?? 0);
                setMice(r.mice ?? mice);
                const left = Math.floor((r.spendable ?? 0) / XP_PER_PACK);
                setPacks(left > 0 ? 1 : 0);
                setNote({ ok: `+${r.gained} 🐭 qo'shildi! Endi ${r.mice} ta sichqoning bor.` });
              })
            }
            className="btn btn-primary"
          >
            {pending ? "..." : "Almashtirish"}
          </button>
        </div>
      </div>

      {max < 1 && !note.ok && (
        <p className="border-t border-zinc-100 px-5 py-3 text-sm text-zinc-500">
          Almashtirish uchun kamida {XP_PER_PACK} XP kerak. Test yech, darsga kel — XP to'pla! (Hozir: {mice} 🐭)
        </p>
      )}
      {note.ok && <p className="border-t border-zinc-100 bg-emerald-50 px-5 py-3 text-sm font-medium text-emerald-700">{note.ok}</p>}
      {note.error && <p className="border-t border-zinc-100 bg-rose-50 px-5 py-3 text-sm font-medium text-rose-600">{note.error}</p>}
    </section>
  );
}
