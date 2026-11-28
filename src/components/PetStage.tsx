"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Mascot } from "./Mascot";
import { petAction } from "@/app/(app)/wardrobe/actions";
import { MAX_FAT, PET_ACTIONS, STRENGTH_STAGES, type PetActionId, type PetState } from "@/lib/pet-rules";
import { ITEMS } from "@/lib/wardrobe-items";
import type { MascotFace, MascotPose } from "@/lib/mascot";

type Trick = { pose: MascotPose; face: MascotFace; cls: string; ms: number; burst: string[]; music?: boolean };

const TRICKS: Record<string, Trick> = {
  "trick-laugh": { pose: "sit", face: "happy", cls: "zk-t-laugh", ms: 1600, burst: ["😂", "🤣", "😹"] },
  "trick-kiss": { pose: "head", face: "love", cls: "zk-t-kiss", ms: 1600, burst: ["💋", "❤️", "💕"] },
  "trick-spin": { pose: "dance", face: "happy", cls: "zk-t-spin", ms: 1400, burst: ["🌀", "✨"] },
  "trick-flip": { pose: "jump", face: "wow", cls: "zk-t-flip", ms: 1300, burst: ["⭐", "💫", "✨"] },
  "trick-flex": { pose: "jump", face: "cool", cls: "zk-t-flex", ms: 1800, burst: ["💪", "🔥", "💯"] },
  "trick-dance": { pose: "dance", face: "happy", cls: "zk-t-dance", ms: 4200, burst: ["🎵", "🎶", "🕺", "✨"], music: true },
  "trick-magic": { pose: "sit", face: "wow", cls: "zk-t-magic", ms: 2000, burst: ["🪄", "✨", "🌟"] },
  "trick-acro": { pose: "jump", face: "proud", cls: "zk-t-acro", ms: 2400, burst: ["🤸", "👏", "⭐"] },
};

const ACTION_FX: Record<PetActionId, Omit<Trick, "ms" | "music"> & { ms: number }> = {
  feed: { pose: "sit", face: "love", cls: "zk-t-chomp", ms: 1400, burst: ["🐭", "😋", "❤️"] },
  feast: { pose: "lie", face: "love", cls: "zk-t-chomp", ms: 1800, burst: ["🍗", "🧀", "🐟", "😋"] },
  gym: { pose: "jump", face: "cool", cls: "zk-t-lift", ms: 1600, burst: ["🏋️", "💦", "💪"] },
  "gym-hard": { pose: "jump", face: "cool", cls: "zk-t-lift", ms: 2200, burst: ["🏋️", "💦", "🔥", "💪"] },
};

/** A short cheerful tune for the dance trick (Web Audio, no files). */
function playTune() {
  try {
    const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new Ctx();
    const notes = [523, 659, 784, 659, 698, 880, 784, 659, 523, 587, 659, 784, 1047];
    notes.forEach((f, i) => {
      const t = ctx.currentTime + i * 0.28;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = i % 2 ? "triangle" : "square";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.27);
    });
    // Bass on the beat
    [0, 1, 2, 3].forEach((b) => {
      const t = ctx.currentTime + b * 0.9;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "sine";
      o.frequency.value = 131;
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.32);
    });
    setTimeout(() => ctx.close(), 4500);
  } catch {}
}

function Meter({ label, value, max, color, right }: { label: string; value: number; max: number; color: string; right: string }) {
  return (
    <div>
      <div className="mb-1 flex items-center justify-between text-[13px]">
        <span className="font-semibold text-zinc-700">{label}</span>
        <span className="text-zinc-500">{right}</span>
      </div>
      <div className="h-3 overflow-hidden rounded-full bg-zinc-100">
        <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${Math.max(3, Math.min(100, (value / max) * 100))}%` }} />
      </div>
    </div>
  );
}

type Burst = { id: number; emoji: string; x: number; dx: number; rot: number };

/** «Mening Zukom»: the student's own Zuko — feed him, train him, make him do tricks. */
export function PetStage({ pet, mice, tricks, prices }: { pet: PetState; mice: number; tricks: string[]; prices: Record<PetActionId, number> }) {
  const router = useRouter();
  const [fx, setFx] = useState<{ pose: MascotPose; face: MascotFace; cls: string } | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function show(t: { pose: MascotPose; face: MascotFace; cls: string; ms: number; burst: string[] }) {
    if (timer.current) clearTimeout(timer.current);
    setFx(null);
    requestAnimationFrame(() => setFx({ pose: t.pose, face: t.face, cls: t.cls }));
    const now = Date.now();
    const fresh = Array.from({ length: 7 }, (_, i) => ({
      id: now + i,
      emoji: t.burst[i % t.burst.length],
      x: 15 + Math.random() * 70,
      dx: (Math.random() - 0.5) * 120,
      rot: (Math.random() - 0.5) * 80,
    }));
    fresh.forEach((b, i) => setTimeout(() => setBursts((list) => [...list, b]), i * 160));
    setTimeout(() => setBursts((list) => list.filter((x) => !fresh.includes(x))), 1400 + fresh.length * 160);
    timer.current = setTimeout(() => setFx(null), t.ms);
  }

  async function act(id: PetActionId) {
    setBusy(id);
    setNote(null);
    const r = await petAction(id);
    setBusy(null);
    if (r.error) {
      setNote({ ok: false, text: r.error });
      return;
    }
    show(ACTION_FX[id]);
    setNote({ ok: true, text: id.startsWith("gym") ? "Zuko terlab ishladi! 💪 Kuch oshdi." : "Mazza qilib yedi! 😋" });
    startTransition(() => router.refresh());
  }

  function trick(id: string) {
    const t = TRICKS[id];
    if (!t) return;
    if (t.music) playTune();
    show(t);
  }

  const nextAt = pet.next?.min ?? pet.strength;
  const prevAt = pet.stage.min;
  const ownedTricks = ITEMS.filter((i) => i.slot === "trick" && tricks.includes(i.id));

  return (
    <section className="card mb-6 overflow-hidden">
      <div className="grid gap-0 md:grid-cols-[1.1fr_1fr]">
        {/* The room */}
        <div className="relative flex min-h-[260px] items-end sm:min-h-[320px] justify-center overflow-hidden bg-gradient-to-b from-[#fff1e3] to-[#ffe2c6] px-4 pb-6 pt-10 dark:from-[#1f1c45] dark:to-[#13112e]">
          <div className="absolute inset-x-0 bottom-0 h-16 bg-[#f6c79c]/60 dark:bg-white/5" aria-hidden />
          <div className="absolute left-4 top-4 flex flex-wrap gap-1.5">
            <span className="badge bg-white/80 text-zinc-800 shadow-sm dark:bg-white/10 dark:text-zinc-100">
              {pet.stage.emoji} {pet.stage.name}
            </span>
            <span className="badge bg-white/80 text-zinc-800 shadow-sm dark:bg-white/10 dark:text-zinc-100">
              {pet.fatStage.emoji} {pet.fatStage.name}
            </span>
          </div>
          <span className="absolute bottom-3 left-5 text-3xl opacity-80" aria-hidden>
            🏋️
          </span>
          <span className="absolute bottom-3 right-5 text-3xl opacity-80" aria-hidden>
            🥣
          </span>
          <div className={`relative z-10 ${fx?.cls ?? "zk-t-idle"}`}>
            <Mascot pose={fx?.pose ?? "sit"} face={fx?.face ?? (pet.fat === 0 ? "think" : "proud")} className="w-44 sm:w-60" />
          </div>
          {bursts.map((b) => (
            <span
              key={b.id}
              className="zk-burst z-20 text-2xl"
              style={{ "--x": `${b.x}%`, "--dx": `${b.dx}px`, "--rot": `${b.rot}deg` } as React.CSSProperties}
            >
              {b.emoji}
            </span>
          ))}
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-4 p-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="whitespace-nowrap font-display text-xl font-bold text-zinc-900">Mening Zukom</h2>
            <Link href="/shop" className="badge badge-amber shrink-0 whitespace-nowrap px-3 py-1 text-sm" title="Sichqonlaringiz">
              🐭 {mice.toLocaleString("en-US").replace(/,/g, " ")}
            </Link>
          </div>

          <Meter label="🍽 To'yimlilik" value={pet.fat} max={MAX_FAT} color="bg-gradient-to-r from-amber-300 to-orange-500" right={`${pet.fat} / ${MAX_FAT}`} />
          <Meter
            label="💪 Kuch"
            value={pet.next ? pet.strength - prevAt : 1}
            max={pet.next ? nextAt - prevAt : 1}
            color="bg-gradient-to-r from-sky-400 to-indigo-500"
            right={pet.next ? `${pet.strength} · ${pet.next.emoji} ${pet.next.name}gacha ${nextAt - pet.strength}` : `${pet.strength} · eng yuqori bosqich!`}
          />
          <div className="flex gap-1">
            {STRENGTH_STAGES.map((s, i) => (
              <span
                key={s.name}
                title={`${s.name} (${s.min} kuch)`}
                className={`flex-1 rounded-lg py-1 text-center text-lg ${i <= pet.muscle ? "bg-indigo-100 dark:bg-indigo-500/20" : "bg-zinc-100 opacity-40 grayscale"}`}
              >
                {s.emoji}
              </span>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(PET_ACTIONS) as PetActionId[]).map((id) => {
              const a = PET_ACTIONS[id];
              return (
                <button
                  key={id}
                  type="button"
                  disabled={busy !== null}
                  onClick={() => act(id)}
                  className={`flex flex-col items-start rounded-xl border px-3 py-2.5 text-left transition active:scale-[0.98] disabled:opacity-60 ${
                    id.startsWith("gym") ? "border-indigo-200 bg-indigo-50 hover:bg-indigo-100 dark:border-indigo-500/30 dark:bg-indigo-500/10" : "border-amber-200 bg-amber-50 hover:bg-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10"
                  }`}
                >
                  <span className="font-semibold text-zinc-900">
                    {a.emoji} {busy === id ? "..." : a.label}
                  </span>
                  <span className="text-xs text-zinc-500">
                    {prices[id]} 🐭 · {a.hint}
                  </span>
                </button>
              );
            })}
          </div>

          {note && <p className={`rounded-xl px-3 py-2 text-sm font-medium ${note.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>{note.text}</p>}

          <div>
            <div className="mb-1.5 text-[13px] font-semibold text-zinc-700">🎪 Qiliqlar</div>
            {ownedTricks.length === 0 ? (
              <p className="text-sm text-zinc-500">Hali qiliq yo'q. Pastdagi «Qiliqlar» bo'limidan o'rgating — salto, raqs, akrobatika!</p>
            ) : (
              <div className="flex flex-wrap gap-1.5">
                {ownedTricks.map((t) => (
                  <button key={t.id} type="button" onClick={() => trick(t.id)} className="btn btn-outline btn-sm">
                    {t.emoji} {t.name}
                  </button>
                ))}
              </div>
            )}
          </div>
          <p className="text-xs text-zinc-400">
            Boqilmasa Zuko har 3 kunda ozadi. Mashq yog'ni kuchga aylantiradi: {pet.meals} marta yedi, {pet.workouts} marta mashq qildi.
          </p>
        </div>
      </div>
    </section>
  );
}
