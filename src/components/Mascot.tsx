"use client";

import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import { mascotSvg, type MascotFace, type MascotPose, type MascotWear } from "@/lib/mascot";

/** What the signed-in student bought for Zuko: every cat on their pages wears it. */
const WearContext = createContext<MascotWear>({});
export function MascotWearProvider({ wear, children }: { wear: MascotWear; children: React.ReactNode }) {
  return <WearContext.Provider value={wear}>{children}</WearContext.Provider>;
}

const IDLE_FX = ["zk-fx-hop", "zk-fx-wiggle", "zk-fx-tilt", "zk-fx-squish"];
const CLICK_FX = ["zk-fx-spin", "zk-fx-jelly", "zk-fx-hop", "zk-fx-wiggle"];
const BURST: Record<MascotFace, string[]> = {
  proud: ["⭐", "✨", "👑"],
  happy: ["✨", "🎉", "⭐"],
  kind: ["💛", "🌸", "✨"],
  think: ["💡", "❓", "✨"],
  wow: ["⚡", "🤩", "✨"],
  cool: ["😎", "🔥", "⭐"],
  sleep: ["💤", "🌙", "⭐"],
  love: ["❤️", "💖", "💕"],
};

function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

type Burst = { id: number; emoji: string; x: number; dx: number; rot: number };

// One shared pointer listener for every cat on the page (instead of one each). Per frame it first
// reads all positions, then writes all eye offsets, so the browser lays out once; off-screen cats skip.
const watchers = new Set<HTMLElement>();
let pointer: { x: number; y: number } | null = null;
let frame = 0;

function updateEyes() {
  frame = 0;
  if (!pointer) return;
  const { x, y } = pointer;
  const vh = window.innerHeight;
  const moves: [HTMLElement, string, string][] = [];
  for (const el of watchers) {
    const r = el.getBoundingClientRect();
    if (r.bottom < 0 || r.top > vh) continue;
    const dx = x - (r.left + r.width / 2);
    const dy = y - (r.top + r.height / 3);
    const dist = Math.hypot(dx, dy) || 1;
    const reach = Math.min(1, dist / 160) * 3.5;
    moves.push([el, `${((dx / dist) * reach).toFixed(1)}px`, `${((dy / dist) * reach).toFixed(1)}px`]);
  }
  for (const [el, lx, ly] of moves) {
    el.style.setProperty("--zk-lx", lx);
    el.style.setProperty("--zk-ly", ly);
  }
}

function onPointerMove(e: PointerEvent) {
  pointer = { x: e.clientX, y: e.clientY };
  if (!frame) frame = requestAnimationFrame(updateEyes);
}

function watchPointer(el: HTMLElement) {
  if (watchers.size === 0) window.addEventListener("pointermove", onPointerMove, { passive: true });
  watchers.add(el);
  return () => {
    watchers.delete(el);
    if (watchers.size === 0) window.removeEventListener("pointermove", onPointerMove);
  };
}

/**
 * Zuko the cat. Size it with a width class, e.g. className="w-40".
 * Animated by default: he breathes, blinks, twitches his ears, follows the cursor with his eyes,
 * fidgets now and then, and reacts with a little show when clicked.
 */
export function Mascot({
  pose = "lie",
  face = "proud",
  hat = false,
  wear,
  animate = true,
  interactive = true,
  className = "",
}: {
  pose?: MascotPose;
  face?: MascotFace;
  hat?: boolean;
  /** Outfit; defaults to the signed-in student's (MascotWearProvider). Pass {} for a bare cat. */
  wear?: MascotWear;
  animate?: boolean;
  /** Fidgets on its own and reacts to clicks. */
  interactive?: boolean;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [fx, setFx] = useState<string | null>(null);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const ctxWear = useContext(WearContext);
  const w = wear ?? ctxWear;
  const html = useMemo(() => mascotSvg({ pose, face, hat, wear: w }), [pose, face, hat, w]);
  const lively = animate && interactive;

  function play(list: string[]) {
    // Clear first so the same effect can replay back to back.
    setFx(null);
    requestAnimationFrame(() => setFx(list[Math.floor(Math.random() * list.length)]));
  }

  // Now and then do a little something on his own.
  useEffect(() => {
    if (!lively || prefersReducedMotion()) return;
    let timer: ReturnType<typeof setTimeout>;
    const next = () => {
      timer = setTimeout(() => {
        if (document.visibilityState === "visible") play(IDLE_FX);
        next();
      }, 5000 + Math.random() * 7000);
    };
    next();
    return () => clearTimeout(timer);
  }, [lively]);

  // Eyes follow the mouse a few units at most.
  useEffect(() => {
    if (!animate || prefersReducedMotion() || !ref.current) return;
    return watchPointer(ref.current);
  }, [animate]);

  function onClick() {
    if (!lively || prefersReducedMotion()) return;
    play(CLICK_FX);
    const emojis = BURST[face];
    const now = Date.now();
    const fresh = Array.from({ length: 4 }, (_, i) => ({
      id: now + i,
      emoji: emojis[i % emojis.length],
      x: 25 + Math.random() * 50,
      dx: (Math.random() - 0.5) * 60,
      rot: (Math.random() - 0.5) * 60,
    }));
    setBursts((b) => [...b, ...fresh]);
    setTimeout(() => setBursts((b) => b.filter((x) => !fresh.includes(x))), 1100);
  }

  return (
    <span
      ref={ref}
      aria-hidden="true"
      onClick={onClick}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setFx(null);
      }}
      className={`zk-mascot relative inline-block shrink-0 select-none [&_svg]:block [&_svg]:h-auto [&_svg]:w-full ${
        animate ? "zk-anim" : ""
      } ${lively ? "zk-interactive cursor-pointer" : ""} ${fx ?? ""} ${className}`}
    >
      <span className="contents" dangerouslySetInnerHTML={{ __html: html }} />
      {bursts.map((b) => (
        <span
          key={b.id}
          className="zk-burst"
          style={{ "--x": `${b.x}%`, "--dx": `${b.dx}px`, "--rot": `${b.rot}deg` } as React.CSSProperties}
        >
          {b.emoji}
        </span>
      ))}
    </span>
  );
}
