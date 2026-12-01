"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Expand, MessageSquareText, Printer } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import type { Slide } from "@/lib/lesson-kit-rules";

const W = 1280;
const H = 720;

/** Same order every time for a slide, but the right answer isn't always first. */
function shuffled(points: string[], seed: string) {
  let h = 0;
  for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return points
    .map((p, i) => ({ p, correct: i === 0, k: (h = (h * 1103515245 + 12345) >>> 0) }))
    .sort((a, b) => a.k - b.k);
}

function Points({ items, dark = false, size = 34 }: { items: string[]; dark?: boolean; size?: number }) {
  return (
    <ul className="space-y-5">
      {items.map((p, i) => (
        <li key={i} className="flex items-start gap-5" style={{ fontSize: size, lineHeight: 1.25 }}>
          <span className="mt-[0.35em] h-4 w-4 shrink-0 rounded-full bg-[#ff6a13]" />
          <span className={dark ? "text-white" : "text-[#1b1740]"}>{p}</span>
        </li>
      ))}
    </ul>
  );
}

function Footer({ no, total, title, dark }: { no: number; total: number; title: string; dark: boolean }) {
  return (
    <div className={`absolute inset-x-16 bottom-8 flex items-center justify-between text-[18px] font-semibold ${dark ? "text-white/45" : "text-[#1b1740]/35"}`}>
      <span>🐱 Zuko · {title}</span>
      <span className="tabular-nums">
        {no} / {total}
      </span>
    </div>
  );
}

/** One slide drawn on a fixed 1280×720 canvas (scaled to the screen from outside). */
function SlideView({ s, i, total, lessonNo, lessonTitle, revealed }: { s: Slide; i: number; total: number; lessonNo: number; lessonTitle: string; revealed: boolean }) {
  const pts = s.points ?? [];
  const foot = (dark: boolean) => <Footer no={i + 1} total={total} title={lessonTitle} dark={dark} />;

  switch (s.kind) {
    case "cover":
      return (
        <div className="relative flex h-full w-full items-center overflow-hidden bg-gradient-to-br from-[#17143a] via-[#231a55] to-[#3a1f5c] px-20">
          <div className="absolute -right-24 -top-24 h-[420px] w-[420px] rounded-full bg-[#ff6a13]/25 blur-3xl" />
          <div className="absolute -bottom-32 left-1/3 h-[360px] w-[360px] rounded-full bg-[#7c5cff]/25 blur-3xl" />
          <div className="relative z-10 w-[760px]">
            <span className="inline-block rounded-full bg-[#ff6a13] px-5 py-2 text-[22px] font-bold text-white">{lessonNo}-dars</span>
            <h1 className={`mt-7 font-display font-extrabold leading-[1.04] text-white ${s.title.length > 34 ? "text-[56px]" : s.title.length > 22 ? "text-[66px]" : "text-[78px]"}`}>
              {s.emoji} {s.title}
            </h1>
            {s.sub && <p className="mt-6 text-[32px] leading-snug text-[#ffcfa8]">{s.sub}</p>}
          </div>
          <div className="absolute bottom-10 right-16 z-10 w-[380px]">
            <Mascot pose="jump" face="happy" interactive={false} className="w-full" />
          </div>
          {foot(true)}
        </div>
      );
    case "hook":
      return (
        <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden bg-[#ff6a13] px-24 text-center">
          <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(#fff 2px, transparent 2px)", backgroundSize: "36px 36px" }} />
          <div className="relative text-[110px] leading-none">{s.emoji ?? "🤔"}</div>
          {s.big && <div className="relative mt-4 font-display text-[150px] font-extrabold leading-none text-white drop-shadow-[0_6px_0_rgba(0,0,0,0.12)]">{s.big}</div>}
          <h2 className="relative mt-6 font-display text-[64px] font-extrabold leading-[1.08] text-white">{s.title}</h2>
          {s.sub && <p className="relative mt-5 max-w-[960px] text-[32px] text-white/90">{s.sub}</p>}
          {foot(true)}
        </div>
      );
    case "compare":
      return (
        <div className="relative flex h-full w-full flex-col bg-[#fff5eb] px-16 pb-24 pt-14">
          <h2 className="font-display text-[56px] font-extrabold text-[#1b1740]">
            {s.emoji} {s.title}
          </h2>
          <div className="my-auto grid grid-cols-2 gap-10 pt-8">
            {[
              { c: s.left!, ok: false },
              { c: s.right!, ok: true },
            ].map(({ c, ok }) => (
              <div key={String(ok)} className={`rounded-[32px] border-4 p-10 ${ok ? "border-emerald-400 bg-emerald-50" : "border-rose-300 bg-rose-50"}`}>
                <div className={`mb-7 flex items-center gap-4 font-display text-[40px] font-extrabold ${ok ? "text-emerald-700" : "text-rose-600"}`}>
                  <span className={`flex h-14 w-14 items-center justify-center rounded-full text-[30px] text-white ${ok ? "bg-emerald-500" : "bg-rose-500"}`}>{ok ? "✓" : "✕"}</span>
                  {c.title}
                </div>
                <ul className="space-y-4">
                  {c.points.map((p, k) => (
                    <li key={k} className="text-[30px] leading-snug text-[#1b1740]">
                      {p}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          {foot(false)}
        </div>
      );
    case "steps":
      return (
        <div className="relative flex h-full w-full flex-col bg-white px-16 pb-24 pt-14">
          <h2 className="font-display text-[56px] font-extrabold text-[#1b1740]">
            {s.emoji} {s.title}
          </h2>
          <div className={`my-auto grid gap-6 pt-10 ${pts.length <= 3 ? "grid-cols-3" : pts.length === 4 ? "grid-cols-4" : "grid-cols-5"}`}>
            {pts.map((p, k) => (
              <div key={k} className="relative rounded-[28px] bg-[#fff1e3] p-7 pt-16">
                <span className="absolute -top-8 left-7 flex h-16 w-16 items-center justify-center rounded-full bg-[#ff6a13] font-display text-[34px] font-extrabold text-white shadow-[0_6px_0_#c24e08]">
                  {k + 1}
                </span>
                {k < pts.length - 1 && <span className="absolute -right-6 top-1/2 z-10 -translate-y-1/2 text-[36px] text-[#ff6a13]">➜</span>}
                <p className="text-[30px] font-semibold leading-snug text-[#1b1740]">{p.replace(/^\s*\d+\s*[.)-]\s*/, "")}</p>
              </div>
            ))}
          </div>
          {foot(false)}
        </div>
      );
    case "example":
      return (
        <div className="relative flex h-full w-full flex-col bg-[#0f0d24] px-16 pb-24 pt-14">
          <h2 className="font-display text-[54px] font-extrabold text-white">
            {s.emoji} {s.title}
          </h2>
          <div className="my-auto overflow-hidden rounded-[24px] border border-white/10 bg-[#1a1736] shadow-2xl">
            <div className="flex gap-2.5 border-b border-white/10 px-6 py-4">
              <span className="h-4 w-4 rounded-full bg-[#ff5f57]" />
              <span className="h-4 w-4 rounded-full bg-[#febc2e]" />
              <span className="h-4 w-4 rounded-full bg-[#28c840]" />
            </div>
            <div className="space-y-4 px-10 py-9 font-mono text-[34px] leading-snug">
              {pts.map((p, k) => (
                <div key={k} className="flex gap-6">
                  <span className="w-8 shrink-0 text-right text-white/25">{k + 1}</span>
                  <span className="text-[#a5f3fc]">{p}</span>
                </div>
              ))}
            </div>
          </div>
          {foot(true)}
        </div>
      );
    case "task":
      return (
        <div className="relative h-full w-full bg-gradient-to-br from-[#eef0ff] to-[#f6ecff] px-16 pt-14">
          <div className="flex items-center gap-5">
            <h2 className="font-display text-[56px] font-extrabold text-[#1b1740]">
              {s.emoji ?? "✍️"} {s.title}
            </h2>
            {s.sub && <span className="rounded-full bg-[#4f46e5] px-6 py-2 text-[26px] font-bold text-white">⏱ {s.sub}</span>}
          </div>
          <div className="mt-12 space-y-5">
            {pts.map((p, k) => (
              <div key={k} className="flex items-center gap-6 rounded-[24px] bg-white px-8 py-6 shadow-sm">
                <span className="h-11 w-11 shrink-0 rounded-xl border-4 border-[#4f46e5]/40" />
                <span className="text-[32px] text-[#1b1740]">{p}</span>
              </div>
            ))}
          </div>
          <div className="absolute bottom-16 right-14 w-[200px]">
            <Mascot pose="sit" face="think" interactive={false} className="w-full" />
          </div>
          {foot(false)}
        </div>
      );
    case "quiz": {
      const opts = shuffled(pts, s.title);
      return (
        <div className="relative h-full w-full bg-[#1b1740] px-16 pt-14">
          <span className="rounded-full bg-[#ff6a13] px-5 py-2 text-[22px] font-bold text-white">❓ Savol</span>
          <h2 className="mt-7 font-display text-[54px] font-extrabold leading-tight text-white">{s.title}</h2>
          <div className="mt-12 grid grid-cols-2 gap-6">
            {opts.map((o, k) => (
              <div
                key={k}
                className={`flex items-center gap-6 rounded-[24px] border-4 px-8 py-6 text-[32px] transition-all duration-500 ${
                  revealed ? (o.correct ? "scale-[1.03] border-emerald-400 bg-emerald-500 text-white" : "border-white/5 bg-white/5 text-white/35") : "border-white/15 bg-white/10 text-white"
                }`}
              >
                <span className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-full font-display text-[28px] font-extrabold ${revealed && o.correct ? "bg-white text-emerald-600" : "bg-white/15"}`}>
                  {revealed && o.correct ? "✓" : "ABCD"[k]}
                </span>
                {o.p}
              </div>
            ))}
          </div>
          {!revealed && <p className="mt-10 text-[22px] text-white/40">Javobni ko'rsatish — «Probel» yoki bosing</p>}
          {foot(true)}
        </div>
      );
    }
    case "win":
      return (
        <div className="relative flex h-full w-full items-center overflow-hidden bg-gradient-to-br from-[#ff6a13] via-[#ff4f6d] to-[#a53cff] px-20">
          {["🎉", "⭐", "✨", "🏆", "🎊", "💫"].map((e, k) => (
            <span key={k} className="absolute text-[64px] opacity-80" style={{ left: `${8 + k * 15}%`, top: `${k % 2 ? 10 : 78}%` }}>
              {e}
            </span>
          ))}
          <div className="relative z-10 w-[720px]">
            <h2 className="font-display text-[80px] font-extrabold leading-[1.02] text-white">
              {s.emoji} {s.title}
            </h2>
            {s.sub && <p className="mt-6 text-[34px] leading-snug text-white/90">{s.sub}</p>}
            {pts.length > 0 && (
              <div className="mt-8">
                <Points items={pts} dark size={28} />
              </div>
            )}
          </div>
          <div className="absolute bottom-12 right-20 z-10 w-[360px]">
            <Mascot pose="dance" face="love" interactive={false} className="w-full" />
          </div>
          {foot(true)}
        </div>
      );
    default:
      // concept
      return (
        <div className="relative flex h-full w-full items-center gap-16 bg-[#fff5eb] px-20">
          <div className="flex h-[300px] w-[300px] shrink-0 items-center justify-center rounded-full bg-white text-[150px] shadow-[0_20px_60px_-20px_rgba(255,106,19,0.45)]">
            {s.emoji ?? "💡"}
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-[60px] font-extrabold leading-[1.05] text-[#1b1740]">{s.title}</h2>
            {s.big && <div className="mt-4 inline-block rounded-2xl bg-[#ff6a13] px-6 py-2 font-display text-[44px] font-extrabold text-white">{s.big}</div>}
            {s.sub && <p className="mt-4 text-[28px] text-[#1b1740]/60">{s.sub}</p>}
            <div className="mt-9">
              <Points items={pts} />
            </div>
          </div>
          {foot(false)}
        </div>
      );
  }
}

/** Fits the 1280×720 canvas into its box. */
function Fit({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.5);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(Math.min(el.clientWidth / W, el.clientHeight / H)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={box} className="relative flex h-full w-full items-center justify-center overflow-hidden">
      <div className="shrink-0 overflow-hidden rounded-xl shadow-2xl" style={{ width: W * scale, height: H * scale }}>
        <div style={{ width: W, height: H, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
      </div>
    </div>
  );
}

/** The presenter: arrows / space to move, F full screen, N notes, P print (PDF). */
export function SlideDeck({ slides, lessonNo, lessonTitle, backHref }: { slides: Slide[]; lessonNo: number; lessonTitle: string; backHref: string }) {
  const [i, setI] = useState(0);
  const [revealed, setRevealed] = useState<Set<number>>(new Set());
  const [notes, setNotes] = useState(true);
  const root = useRef<HTMLDivElement>(null);
  const s = slides[i];

  const next = useCallback(() => {
    if (slides[i].kind === "quiz" && !revealed.has(i)) return setRevealed((r) => new Set(r).add(i));
    setI((x) => Math.min(slides.length - 1, x + 1));
  }, [i, revealed, slides]);
  const prev = useCallback(() => setI((x) => Math.max(0, x - 1)), []);
  const full = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    else root.current?.requestFullscreen().catch(() => {});
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) (e.preventDefault(), next());
      else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) (e.preventDefault(), prev());
      else if (e.key === "Home") setI(0);
      else if (e.key === "End") setI(slides.length - 1);
      else if (e.key.toLowerCase() === "f") full();
      else if (e.key.toLowerCase() === "n") setNotes((n) => !n);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev, full, slides.length]);

  // Swipe on phones and tablets.
  const touch = useRef<number | null>(null);

  return (
    <>
      <style>{`@media print { @page { size: 1280px 720px; margin: 0 } body { background: #fff !important } .zk-deck-screen { display: none !important } .zk-deck-print { display: block !important } .zk-deck-print > div { width: 1280px; height: 720px; page-break-after: always; break-after: page; overflow: hidden } }`}</style>

      <div ref={root} className="zk-deck-screen flex h-[100dvh] flex-col bg-[#0b0a1c] text-white">
        <header className="flex items-center gap-2 px-3 py-2 sm:px-5">
          <Link href={backHref} className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white" aria-label="Orqaga">
            <ArrowLeft size={20} />
          </Link>
          <div className="min-w-0 flex-1 truncate text-sm font-semibold text-white/80">
            {lessonNo}-dars · {lessonTitle}
          </div>
          <span className="mr-1 text-sm tabular-nums text-white/50">
            {i + 1}/{slides.length}
          </span>
          <button type="button" onClick={() => setNotes((n) => !n)} className={`rounded-lg p-2 transition hover:bg-white/10 ${notes ? "text-[#ffb37a]" : "text-white/60"}`} title="Ustoz izohlari (N)">
            <MessageSquareText size={19} />
          </button>
          <button type="button" onClick={() => window.print()} className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white" title="PDF / chop etish">
            <Printer size={19} />
          </button>
          <button type="button" onClick={full} className="rounded-lg p-2 text-white/60 transition hover:bg-white/10 hover:text-white" title="To'liq ekran (F)">
            <Expand size={19} />
          </button>
        </header>

        <div
          className="relative min-h-0 flex-1 cursor-pointer px-2 sm:px-6"
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            if (e.clientX - r.left < r.width * 0.3) prev();
            else next();
          }}
          onTouchStart={(e) => (touch.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            if (touch.current === null) return;
            const dx = e.changedTouches[0].clientX - touch.current;
            touch.current = null;
            if (Math.abs(dx) > 50) {
              e.preventDefault();
              if (dx < 0) next();
              else prev();
            }
          }}
        >
          <Fit>
            <div key={i} className="zk-step-in h-full w-full">
              <SlideView s={s} i={i} total={slides.length} lessonNo={lessonNo} lessonTitle={lessonTitle} revealed={revealed.has(i)} />
            </div>
          </Fit>
        </div>

        <div className="px-3 pb-3 pt-2 sm:px-6">
          <div className="mb-2 flex items-center gap-2">
            <button type="button" onClick={prev} disabled={i === 0} className="rounded-full bg-white/10 p-2 transition hover:bg-white/20 disabled:opacity-30" aria-label="Oldingi">
              <ChevronLeft size={20} />
            </button>
            <div className="flex flex-1 gap-1">
              {slides.map((_, k) => (
                <button key={k} type="button" onClick={() => setI(k)} className={`h-1.5 flex-1 rounded-full transition ${k <= i ? "bg-[#ff6a13]" : "bg-white/15 hover:bg-white/30"}`} aria-label={`${k + 1}-slayd`} />
              ))}
            </div>
            <button type="button" onClick={next} disabled={i === slides.length - 1 && (s.kind !== "quiz" || revealed.has(i))} className="rounded-full bg-[#ff6a13] p-2 transition hover:bg-[#ff7d33] disabled:opacity-30" aria-label="Keyingi">
              <ChevronRight size={20} />
            </button>
          </div>
          {notes && s.notes && (
            <div className="max-h-28 overflow-y-auto rounded-xl bg-white/5 px-4 py-2.5 text-sm leading-relaxed text-white/75">
              <b className="text-[#ffb37a]">🗣 Ustoz aytadi:</b> {s.notes}
            </div>
          )}
        </div>
      </div>

      {/* Every slide, one per page, for «PDF / chop etish». */}
      <div className="zk-deck-print hidden">
        {slides.map((sl, k) => (
          <div key={k}>
            <SlideView s={sl} i={k} total={slides.length} lessonNo={lessonNo} lessonTitle={lessonTitle} revealed />
          </div>
        ))}
      </div>
    </>
  );
}
