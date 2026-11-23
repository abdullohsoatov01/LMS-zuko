"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Keyboard, RotateCcw, Trophy, Zap } from "lucide-react";
import { saveTypingResult, type TypingSaveResult } from "@/app/(app)/typing/actions";
import { randomWords, type TypingLang } from "@/lib/typing-words";

const DURATIONS = [15, 30, 60];
const LINE = 44; // px, one line of words

type Phase = "ready" | "running" | "done";
type Stats = { wpm: number; raw: number; accuracy: number; correctWords: number; errors: number };

function computeStats(words: string[], typed: string[], current: string, keys: { total: number; correct: number }, seconds: number): Stats {
  // Count characters of fully typed words (plus the space after each) — the usual WPM rule.
  let correctChars = 0;
  let allChars = 0;
  let correctWords = 0;
  typed.forEach((t, i) => {
    allChars += t.length + 1;
    if (t === words[i]) {
      correctChars += t.length + 1;
      correctWords++;
    }
  });
  if (current && words[typed.length]?.startsWith(current)) correctChars += current.length;
  allChars += current.length;
  const minutes = Math.max(seconds, 1) / 60;
  return {
    wpm: Math.round(correctChars / 5 / minutes),
    raw: Math.round(allChars / 5 / minutes),
    accuracy: keys.total ? Math.round((keys.correct / keys.total) * 100) : 100,
    correctWords,
    errors: keys.total - keys.correct,
  };
}

export function TypingTest({ best: initialBest }: { best: number }) {
  const router = useRouter();
  const [duration, setDuration] = useState(30);
  const [lang, setLang] = useState<TypingLang>("uz");
  const [words, setWords] = useState<string[]>([]);
  const [typed, setTyped] = useState<string[]>([]);
  const [current, setCurrent] = useState("");
  const [phase, setPhase] = useState<Phase>("ready");
  const [left, setLeft] = useState(30);
  const [focused, setFocused] = useState(false);
  const [offset, setOffset] = useState(0);
  const [result, setResult] = useState<(Stats & { save?: TypingSaveResult }) | null>(null);
  const [best, setBest] = useState(initialBest);

  const keys = useRef({ total: 0, correct: 0 });
  const startedAt = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const activeWord = useRef<HTMLSpanElement>(null);

  const reset = useCallback(
    (d = duration, l = lang) => {
      setWords(randomWords(l));
      setTyped([]);
      setCurrent("");
      setPhase("ready");
      setLeft(d);
      setOffset(0);
      setResult(null);
      keys.current = { total: 0, correct: 0 };
      setTimeout(() => input.current?.focus(), 0);
    },
    [duration, lang],
  );

  // Words are random, so they're only made in the browser (no hydration mismatch).
  useEffect(() => reset(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const finish = useCallback(() => {
    setPhase("done");
    const stats = computeStats(words, typed, current, keys.current, duration);
    setResult(stats);
    saveTypingResult({ wpm: stats.wpm, raw: stats.raw, accuracy: stats.accuracy, duration, lang })
      .then((save) => {
        setResult({ ...stats, save });
        if (save.best) setBest(save.best);
        router.refresh();
      })
      .catch(() => {});
  }, [words, typed, current, duration, lang, router]);

  // Countdown.
  useEffect(() => {
    if (phase !== "running") return;
    const id = setInterval(() => {
      const remaining = Math.max(0, duration - Math.floor((performance.now() - startedAt.current) / 1000));
      setLeft(remaining);
    }, 100);
    return () => clearInterval(id);
  }, [phase, duration]);
  useEffect(() => {
    if (phase === "running" && left === 0) finish();
  }, [left, phase, finish]);

  // Keep the active word on the first or second visible line.
  useLayoutEffect(() => {
    const el = activeWord.current;
    if (!el) return;
    setOffset(Math.max(0, el.offsetTop - LINE));
  }, [typed.length]);

  function onChange(value: string) {
    if (phase === "done") return;
    if (phase === "ready") {
      if (!value.trim()) return;
      startedAt.current = performance.now();
      setPhase("running");
    }
    const word = words[typed.length] ?? "";
    if (value.endsWith(" ")) {
      const entry = value.trim();
      if (!entry) return setCurrent("");
      keys.current.total++;
      if (entry === word) keys.current.correct++; // the space after a right word is a right key
      setTyped((t) => [...t, entry]);
      setCurrent("");
      return;
    }
    if (value.length > current.length) {
      const added = value.slice(current.length);
      for (let i = 0; i < added.length; i++) {
        keys.current.total++;
        if (word[current.length + i] === added[i]) keys.current.correct++;
      }
    }
    setCurrent(value.slice(0, word.length + 10));
  }

  const live = useMemo(() => {
    if (phase !== "running") return null;
    const seconds = duration - left;
    return seconds > 0 ? computeStats(words, typed, current, keys.current, seconds).wpm : 0;
  }, [phase, duration, left, words, typed, current]);

  const option = (active: boolean) =>
    `rounded-md px-3 py-1 text-sm font-semibold transition ${active ? "bg-primary text-white" : "text-zinc-500 hover:text-zinc-900"}`;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          <div className="inline-flex rounded-lg border border-zinc-200 bg-surface p-1">
            {DURATIONS.map((d) => (
              <button
                key={d}
                type="button"
                className={option(duration === d)}
                onClick={() => {
                  setDuration(d);
                  reset(d, lang);
                }}
              >
                {d} s
              </button>
            ))}
          </div>
          <div className="inline-flex rounded-lg border border-zinc-200 bg-surface p-1">
            {(["uz", "en"] as TypingLang[]).map((l) => (
              <button
                key={l}
                type="button"
                className={option(lang === l)}
                onClick={() => {
                  setLang(l);
                  reset(duration, l);
                }}
              >
                {l === "uz" ? "O'zbekcha" : "English"}
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 font-mono text-lg font-bold">
          <span className={phase === "running" ? "text-primary-text" : "text-zinc-400"}>{left}s</span>
          <span className="text-zinc-900">
            {live ?? "—"} <span className="text-xs font-semibold text-zinc-400">WPM</span>
          </span>
        </div>
      </div>

      {phase !== "done" ? (
        <div
          ref={box}
          onClick={() => input.current?.focus()}
          className="card relative cursor-text overflow-hidden px-5 py-4 sm:px-7"
          style={{ height: LINE * 3 + 32 }}
        >
          <input
            ref={input}
            value={current}
            onChange={(e) => onChange(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onKeyDown={(e) => {
              if (e.key === "Tab") {
                e.preventDefault();
                reset();
              }
            }}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-label="Shu yerga yoz"
            className="absolute h-px w-px opacity-0"
          />
          <div
            className="relative flex flex-wrap content-start font-mono text-[22px] transition-transform duration-150 sm:text-2xl"
            style={{ transform: `translateY(-${offset}px)`, lineHeight: `${LINE}px` }}
          >
            {words.map((w, i) => {
              const done = i < typed.length;
              const active = i === typed.length;
              const t = done ? typed[i] : active ? current : "";
              const extra = t.length > w.length ? t.slice(w.length) : "";
              return (
                <span
                  key={i}
                  ref={active ? activeWord : undefined}
                  className={`relative mr-3 ${done && t !== w ? "underline decoration-rose-400 decoration-2 underline-offset-[6px]" : ""}`}
                >
                  {w.split("").map((ch, j) => {
                    const state = j < t.length ? (t[j] === ch ? "ok" : "bad") : "todo";
                    return (
                      <span key={j} className="relative">
                        {active && j === t.length && focused && (
                          <span className="absolute -left-px top-1.5 h-7 w-0.5 animate-pulse rounded bg-primary" />
                        )}
                        <span className={state === "ok" ? "text-zinc-900" : state === "bad" ? "text-rose-500" : "text-zinc-300"}>{ch}</span>
                      </span>
                    );
                  })}
                  {extra && <span className="text-rose-400/80">{extra}</span>}
                  {active && t.length >= w.length && focused && (
                    <span className="absolute -right-0.5 top-1.5 h-7 w-0.5 animate-pulse rounded bg-primary" />
                  )}
                </span>
              );
            })}
          </div>
          {!focused && (
            <div className="absolute inset-0 flex items-center justify-center bg-surface/70 text-[15px] font-semibold text-zinc-600 backdrop-blur-[2px]">
              <Keyboard size={18} className="mr-2" /> Boshlash uchun shu yerni bos va yozishni boshla
            </div>
          )}
        </div>
      ) : (
        result && (
          <div className="card animate-pop p-6 text-center">
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                { label: "Tezlik", value: `${result.wpm}`, unit: "WPM" },
                { label: "Aniqlik", value: `${result.accuracy}`, unit: "%" },
                { label: "To'g'ri so'zlar", value: `${result.correctWords}`, unit: "" },
                { label: "Xato harflar", value: `${result.errors}`, unit: "" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="eyebrow">{s.label}</div>
                  <div className="font-display text-4xl font-bold text-zinc-900">
                    {s.value}
                    <span className="ml-1 text-base text-zinc-400">{s.unit}</span>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2 text-sm">
              {result.save?.record && (
                <span className="badge badge-amber px-3 py-1 text-sm">
                  <Trophy size={14} className="mr-1" /> Yangi rekord!
                </span>
              )}
              {result.save && result.save.xp > 0 && (
                <span className="badge badge-green px-3 py-1 text-sm">
                  <Zap size={14} className="mr-1" /> +{result.save.xp} XP
                </span>
              )}
              {result.accuracy < 85 && (
                <span className="badge badge-gray px-3 py-1 text-sm">Rekord uchun aniqlik kamida 85% bo'lsin</span>
              )}
              <span className="text-zinc-500">Xom tezlik: {result.raw} WPM · Rekordim: {best} WPM</span>
            </div>
          </div>
        )
      )}

      <div className="mt-4 flex items-center justify-center gap-3 text-sm text-zinc-500">
        <button type="button" onClick={() => reset()} className="btn btn-outline btn-sm">
          <RotateCcw size={14} /> Qaytadan
        </button>
        <span className="hidden sm:inline">
          yoki <kbd className="rounded border border-zinc-300 px-1.5 font-mono text-xs">Tab</kbd>
        </span>
      </div>
    </div>
  );
}
