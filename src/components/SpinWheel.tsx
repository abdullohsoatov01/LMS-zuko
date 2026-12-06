"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition } from "react";
import confetti from "canvas-confetti";
import { spinWheel } from "@/app/(app)/wheel/actions";
import { RARITY } from "@/lib/wardrobe-items";
import { SEGMENTS, describePrize, isBigPrize, type Prize } from "@/lib/wheel";
import { Mascot } from "./Mascot";

export type HistoryEntry = { prize: Prize; at: string };

const SEG = 360 / SEGMENTS.length;
const SPIN_MS = 3800;

/** SVG path of one wedge, angles in degrees clockwise from the top. */
function wedge(i: number, r = 96) {
  const a0 = ((i * SEG - 90) * Math.PI) / 180;
  const a1 = (((i + 1) * SEG - 90) * Math.PI) / 180;
  const p = (a: number) => `${(Math.cos(a) * r).toFixed(3)} ${(Math.sin(a) * r).toFixed(3)}`;
  return `M0 0 L${p(a0)} A${r} ${r} 0 0 1 ${p(a1)} Z`;
}

function untilText(ms: number) {
  const min = Math.max(1, Math.ceil(ms / 60000));
  const h = Math.floor(min / 60);
  const m = min % 60;
  return h > 0 ? `${h} soat ${m} daqiqa` : `${m} daqiqa`;
}

function shortTime(iso: string) {
  return new Intl.DateTimeFormat("uz-UZ", { timeZone: "Asia/Tashkent", day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }).format(
    new Date(iso),
  );
}

export function SpinWheel({
  canSpin,
  initialFree,
  initialSpendable,
  initialHistory,
  nextFreeAt,
  cost,
}: {
  canSpin: boolean;
  initialFree: boolean;
  initialSpendable: number;
  initialHistory: HistoryEntry[];
  nextFreeAt: number;
  cost: number;
}) {
  const [free, setFree] = useState(initialFree);
  const [spendable, setSpendable] = useState(initialSpendable);
  const [history, setHistory] = useState(initialHistory);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<Prize | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [now, setNow] = useState<number | null>(null);
  const [, startTransition] = useTransition();
  const [reduced, setReduced] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(mq.matches);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => {
      mq.removeEventListener("change", onChange);
      clearInterval(t);
      if (timer.current) clearTimeout(timer.current);
    };
  }, []);

  const enoughXp = spendable >= cost;
  const busy = spinning;
  const disabled = !canSpin || busy || (!free && !enoughXp);

  function finish(prize: Prize) {
    setSpinning(false);
    setResult(prize);
    setHistory((h) => [{ prize, at: new Date().toISOString() }, ...h].slice(0, 10));
    if (isBigPrize(prize) && !reduced) {
      const gold = describePrize(prize).rarity === "gold";
      const colors = gold ? ["#f59e0b", "#fde68a", "#fbbf24", "#ffffff"] : ["#a855f7", "#ec4899", "#ff6a13", "#ffd23f", "#38bdf8"];
      confetti({ particleCount: gold ? 200 : 120, spread: 90, origin: { y: 0.6 }, colors });
      setTimeout(() => confetti({ particleCount: 80, angle: 60, spread: 60, origin: { x: 0 }, colors }), 300);
      setTimeout(() => confetti({ particleCount: 80, angle: 120, spread: 60, origin: { x: 1 }, colors }), 500);
    }
    setTimeout(() => resultRef.current?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "nearest" }), 50);
  }

  function spin() {
    if (disabled) return;
    setError(null);
    setResult(null);
    setSpinning(true);
    const mode = free ? "free" : "paid";
    startTransition(async () => {
      let res;
      try {
        res = await spinWheel(mode);
      } catch {
        res = { error: "Internet bilan muammo. Qaytadan urinib ko'ring." };
      }
      if (res.error || !res.prize || res.segment === undefined) {
        setSpinning(false);
        setError(res.error ?? "Xatolik yuz berdi.");
        if (res.error?.includes("bepul")) setFree(false);
        return;
      }
      const prize = res.prize;
      if (mode === "free") setFree(false);
      if (res.spendable !== undefined) setSpendable(res.spendable);

      // Land the chosen segment under the pointer, a little off-centre so it looks natural.
      const center = res.segment * SEG + SEG / 2;
      const jitter = (Math.random() - 0.5) * SEG * 0.6;
      const target = (((-center - jitter) % 360) + 360) % 360;
      setRotation((cur) => {
        const base = cur - (((cur % 360) + 360) % 360);
        return base + (reduced ? 360 : 360 * 5) + target;
      });
      timer.current = setTimeout(() => finish(prize), reduced ? 50 : SPIN_MS);
    });
  }

  const view = result ? describePrize(result) : null;
  const msLeft = now === null ? null : nextFreeAt - now;

  return (
    <div className="card overflow-hidden">
      <style>{`
        @keyframes zk-wheel-pop { from { opacity: 0; transform: scale(0.9) translateY(8px); } to { opacity: 1; transform: none; } }
        @media (prefers-reduced-motion: no-preference) { .zk-wheel-pop { animation: zk-wheel-pop 0.35s cubic-bezier(0.2, 0.9, 0.3, 1.3); } }
      `}</style>
      <div className="bg-hero px-4 pb-6 pt-5 text-white">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="rounded-full bg-white/10 px-3 py-1 font-semibold">⚡ {spendable} XP</span>
          {free ? (
            <span className="rounded-full bg-emerald-500 px-3 py-1 font-semibold">🎁 Bugun bepul!</span>
          ) : (
            <span className="rounded-full bg-white/10 px-3 py-1 text-white/80">{cost} XP / aylantirish</span>
          )}
        </div>

        <div className="relative mx-auto mt-5 aspect-square w-full max-w-[330px]">
          {/* Pointer */}
          <div className="absolute left-1/2 top-0 z-20 -translate-x-1/2 -translate-y-1">
            <svg width="34" height="40" viewBox="0 0 34 40" aria-hidden>
              <path d="M17 38 L3 8 A15 15 0 1 1 31 8 Z" fill="#ff6a13" stroke="#fff" strokeWidth="3" />
              <circle cx="17" cy="14" r="5" fill="#fff" />
            </svg>
          </div>

          <div
            className="h-full w-full rounded-full shadow-[0_0_0_6px_#ffffff22,0_12px_30px_-8px_#000a]"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? `transform ${reduced ? 0 : SPIN_MS}ms cubic-bezier(0.15, 0.75, 0.12, 1)` : "none",
            }}
          >
            <svg viewBox="-100 -100 200 200" className="h-full w-full" role="img" aria-label="Baraban">
              <circle r="99" fill="#ffffff" />
              {SEGMENTS.map((s, i) => (
                <path key={i} d={wedge(i)} fill={s.color} stroke="#ffffff" strokeWidth="1" />
              ))}
              {SEGMENTS.map((s, i) => (
                <g key={`t${i}`} transform={`rotate(${i * SEG + SEG / 2})`}>
                  <text y="-70" textAnchor="middle" dominantBaseline="middle" fontSize="15">
                    {s.emoji}
                  </text>
                  <text y="-52" textAnchor="middle" dominantBaseline="middle" fontSize="8.5" fontWeight="800" fill={s.text}>
                    {s.label}
                  </text>
                </g>
              ))}
              {/* Rim lights */}
              {Array.from({ length: SEGMENTS.length * 2 }, (_, i) => {
                const a = ((i * SEG) / 2 - 90) * (Math.PI / 180);
                return <circle key={`l${i}`} cx={Math.cos(a) * 97.5} cy={Math.sin(a) * 97.5} r="1.8" fill={i % 2 ? "#ffd23f" : "#ffffff"} />;
              })}
              <circle r="24" fill="#1d1b4b" stroke="#ffffff" strokeWidth="3" />
            </svg>
          </div>

          {/* Zuko in the hub, does not spin */}
          <div className="pointer-events-none absolute left-1/2 top-1/2 z-10 flex h-[19%] w-[19%] -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <Mascot pose="head" face={spinning ? "wow" : "love"} className="w-full" />
          </div>
        </div>

        <div className="mt-6 flex flex-col items-center gap-2">
          <button type="button" onClick={spin} disabled={disabled} className="btn btn-primary btn-lg w-full max-w-[330px] text-lg disabled:opacity-60">
            {spinning ? "Aylanmoqda..." : free ? "🎡 Aylantirish" : `🎡 ${cost} XP bilan aylantirish`}
          </button>
          <p className="text-center text-[13px] text-white/75">
            {!canSpin
              ? "Faqat o'quvchilar aylantira oladi."
              : !free && !enoughXp
                ? `XP yetmaydi: yana ${cost - spendable} XP kerak. Dars o'tib XP yig'!`
                : free
                  ? "Bugungi bepul aylantirish seni kutyapti!"
                  : msLeft !== null && msLeft > 0
                    ? `Ertaga yana bepul · ${untilText(msLeft)}dan keyin`
                    : msLeft !== null
                      ? "Yangi kun! Sahifani yangilang — bepul aylantirish tayyor."
                      : "Ertaga yana bepul"}
          </p>
        </div>
      </div>

      <div aria-live="polite" ref={resultRef}>
        {error && <p className="m-4 rounded-xl bg-red-50 px-4 py-3 text-sm font-medium text-red-600">{error}</p>}

        {result && view && (
          <div className="zk-wheel-pop m-4 flex items-center gap-4 rounded-2xl border-2 p-4" style={{ borderColor: view.color ?? "#ff6a13" }}>
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl text-5xl"
              style={{ background: `${view.color ?? "#ff6a13"}1f` }}
            >
              {view.emoji}
            </div>
            <div className="min-w-0 flex-1">
              <div className="eyebrow">Sening yutuging!</div>
              <div className="font-display text-xl font-bold text-zinc-900">
                {result.kind === "item" ? view.title : `+${view.title}`}
              </div>
              {view.rarity && (
                <span className="badge mt-1 text-white" style={{ background: RARITY[view.rarity].color }}>
                  {RARITY[view.rarity].name}
                </span>
              )}
              {view.rarity === "gold" && <p className="mt-1 text-xs text-zinc-500">Sirli oltin teri — faqat barabandan chiqadi!</p>}
              {result.kind === "item" && (
                <Link href="/wardrobe" className="btn btn-primary btn-sm mt-3">
                  Garderobga o'tish →
                </Link>
              )}
            </div>
            {isBigPrize(result) && <Mascot pose="dance" face="love" className="hidden w-24 shrink-0 sm:block" />}
          </div>
        )}
      </div>

      {history.length > 0 && (
        <div className="border-t border-zinc-200 px-4 py-4">
          <div className="eyebrow mb-2">Oxirgi yutuqlar</div>
          <ul className="space-y-1.5">
            {history.map((h, i) => {
              const v = describePrize(h.prize);
              return (
                <li key={`${h.at}-${i}`} className="flex items-center gap-3 text-sm">
                  <span className="w-6 text-center text-lg">{v.emoji}</span>
                  <span className="min-w-0 flex-1 truncate font-medium text-zinc-800">
                    {v.title}
                    {v.rarity && (
                      <span className="ml-1.5 text-xs font-bold" style={{ color: v.color ?? undefined }}>
                        {RARITY[v.rarity].name}
                      </span>
                    )}
                  </span>
                  <span className="shrink-0 text-xs text-zinc-400">{shortTime(h.at)}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
