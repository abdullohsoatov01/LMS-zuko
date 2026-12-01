"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, RotateCcw } from "lucide-react";
import { saveLessonResult, type LessonSave } from "@/app/(app)/typing/lesson-actions";
import { FINGER_COLOR, FINGER_NAME, PASS_ACCURACY, SPRINT_SECONDS, allowedKeys, keyFor, lessonNo, lessonText, starsFor, type Lesson } from "@/lib/typing-course";
import { Hands, Keyboard } from "./Keyboard";
import { Mascot } from "../Mascot";

type Phase = "intro" | "running" | "done";
type Result = { wpm: number; accuracy: number; seconds: number; errors: number; ghostWon: boolean; save?: LessonSave };

/** Missed letters across all lessons, kept in this browser: they feed the «Zaif harflarim» lesson. */
const WEAK_KEY = "typing-weak";
function readWeak(): Record<string, number> {
  try {
    return JSON.parse(localStorage.getItem(WEAK_KEY) ?? "{}");
  } catch {
    return {};
  }
}
function saveWeak(add: Record<string, number>) {
  try {
    const all = readWeak();
    // Old mistakes fade so letters you've fixed drop out.
    for (const k of Object.keys(all)) all[k] = Math.floor(all[k] * 0.8);
    for (const [k, n] of Object.entries(add)) all[k] = (all[k] ?? 0) + n;
    localStorage.setItem(WEAK_KEY, JSON.stringify(Object.fromEntries(Object.entries(all).filter(([, n]) => n > 0))));
  } catch {}
}
const topWeak = () =>
  Object.entries(readWeak())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([k]) => k)
    .join("");

function Stat({ label, value, tone = "" }: { label: string; value: React.ReactNode; tone?: string }) {
  return (
    <div className="flex items-baseline gap-1.5 whitespace-nowrap text-sm">
      <span className="text-zinc-400">{label}</span>
      <b className={`font-display text-lg tabular-nums ${tone || "text-zinc-900"}`}>{value}</b>
    </div>
  );
}

/** Zuko against a ghost cat that types at the goal speed. */
function RaceTrack({ me, ghost, goal }: { me: number; ghost: number; goal: number }) {
  const lane = (pct: number, who: React.ReactNode, label: string, mine: boolean) => (
    <div className={`relative h-11 rounded-full ${mine ? "bg-primary-soft" : "bg-zinc-100"}`}>
      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[11px] font-bold uppercase tracking-wide text-zinc-400">{label}</span>
      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-lg">🏁</span>
      <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 transition-[left] duration-200 ease-linear" style={{ left: `calc(${Math.min(100, pct * 100)}% * 0.88 + 6%)` }}>
        {who}
      </div>
    </div>
  );
  return (
    <div className="space-y-1.5">
      {lane(me, <Mascot pose="head" face={me >= ghost ? "happy" : "wow"} interactive={false} className="w-10" />, "Siz", true)}
      {lane(ghost, <span className="text-[28px] opacity-70 grayscale">👻</span>, `${goal} WPM`, false)}
    </div>
  );
}

export function LessonRunner({ lesson, nextId, total, best = 0 }: { lesson: Lesson; nextId: number | null; total: number; best?: number }) {
  const router = useRouter();
  const sprint = lesson.kind === "sprint";
  const goal = lesson.goalWpm ?? 0;
  const [text, setText] = useState("");
  const [pos, setPos] = useState(0);
  const [phase, setPhase] = useState<Phase>("intro");
  const [wrong, setWrong] = useState(false);
  const [errors, setErrors] = useState(0);
  const [errorAt, setErrorAt] = useState<Set<number>>(new Set());
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [now, setNow] = useState(0);
  const [result, setResult] = useState<Result | null>(null);
  const startedAt = useRef(0);
  const input = useRef<HTMLInputElement>(null);
  const current = useRef<HTMLSpanElement>(null);
  const misses = useRef<Record<string, number>>({});
  const learned = useMemo(() => allowedKeys(lesson.id), [lesson.id]);
  const no = lessonNo(lesson.id);

  // Text is random (and the weak letters live in this browser), so it's made on the client only.
  useEffect(() => setText(lessonText(lesson, topWeak())), [lesson]);

  // Position, errors and combo live in refs too: fast typists press the next key before React re-renders,
  // and a press must always see the latest values, not the ones from the last render.
  const posRef = useRef(0);
  const errorsRef = useRef(0);
  const comboRef = useRef(0);
  const doneRef = useRef(false);

  const start = useCallback(() => {
    setText(lessonText(lesson, topWeak()));
    posRef.current = 0;
    errorsRef.current = 0;
    comboRef.current = 0;
    doneRef.current = false;
    misses.current = {};
    setPos(0);
    setErrors(0);
    setCombo(0);
    setBestCombo(0);
    setErrorAt(new Set());
    setResult(null);
    setWrong(false);
    startedAt.current = 0;
    setNow(0);
    setPhase("running");
    setTimeout(() => input.current?.focus(), 0);
  }, [lesson]);

  const finish = useCallback(() => {
    if (doneRef.current) return;
    doneRef.current = true;
    const typed = posRef.current;
    const errs = errorsRef.current;
    const seconds = sprint ? SPRINT_SECONDS : Math.max(1, (performance.now() - startedAt.current) / 1000);
    const wpm = Math.round(typed / 5 / (seconds / 60));
    const accuracy = Math.round((typed / Math.max(1, typed + errs)) * 100);
    const ghostWon = goal > 0 && wpm < goal;
    const base = { wpm, accuracy, seconds: Math.round(seconds), errors: errs, ghostWon };
    setResult(base);
    setPhase("done");
    saveWeak(misses.current);
    saveLessonResult({ lessonId: lesson.id, wpm, accuracy, seconds })
      .then((save) => {
        setResult({ ...base, save });
        router.refresh();
      })
      .catch(() => {});
  }, [sprint, goal, lesson.id, router]);

  const press = useCallback(
    (raw: string) => {
      if (phase !== "running" || !text || doneRef.current) return;
      const ch = raw === "’" ? "'" : raw;
      if (!startedAt.current) startedAt.current = performance.now();
      const at = posRef.current;
      if (at >= text.length) return;
      if (ch === text[at]) {
        setWrong(false);
        posRef.current = at + 1;
        setPos(at + 1);
        comboRef.current += 1;
        setCombo(comboRef.current);
        setBestCombo((b) => Math.max(b, comboRef.current));
        if (at + 1 >= text.length) finish();
      } else {
        errorsRef.current += 1;
        comboRef.current = 0;
        setCombo(0);
        setWrong(true);
        setErrors(errorsRef.current);
        setErrorAt((s) => new Set(s).add(at));
        const want = text[at].toLowerCase();
        if (/[a-z']/.test(want)) misses.current[want] = (misses.current[want] ?? 0) + 1;
      }
    },
    [phase, text, finish],
  );

  // A clock for the live speed, the ghost and the sprint timer.
  useEffect(() => {
    if (phase !== "running") return;
    const t = setInterval(() => {
      if (!startedAt.current) return;
      const n = performance.now();
      setNow(n);
      if (sprint && (n - startedAt.current) / 1000 >= SPRINT_SECONDS) finish();
    }, 200);
    return () => clearInterval(t);
  }, [phase, sprint, finish]);

  // Physical keyboard: every printable key; Space doesn't scroll the page.
  useEffect(() => {
    if (phase !== "running") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key.length !== 1) return;
      e.preventDefault();
      press(e.key);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, press]);

  // Start with Space or Enter from the intro screen, Enter to retry.
  useEffect(() => {
    if (phase !== "intro" && phase !== "done") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Enter" || (phase === "intro" && e.key === " ")) {
        e.preventDefault();
        start();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, start]);

  // Braces matter: newer browsers return a Promise from scrollIntoView, and an effect may only return a cleanup function.
  useEffect(() => {
    current.current?.scrollIntoView({ block: "nearest" });
  }, [pos]);

  const elapsed = startedAt.current && now ? (now - startedAt.current) / 1000 : 0;
  const liveWpm = elapsed > 2 ? Math.round(pos / 5 / (elapsed / 60)) : 0;
  const ghostPct = goal && text ? (elapsed * ((goal * 5) / 60)) / text.length : 0;
  const nextChar = phase === "running" ? text[pos] ?? null : null;
  const target = nextChar ? keyFor(nextChar) : null;
  const introKey = lesson.keys ? keyFor(lesson.keys[0]) : null;
  const stars = result ? starsFor(result.accuracy, lesson, result.wpm) : 0;

  return (
    <div className="space-y-4">
      {phase === "intro" && (
        <section className="card overflow-hidden">
          <div className="hero rounded-none p-6">
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1 text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">
                  {no}-dars / {total}
                  {goal > 0 && ` · 🏁 ${goal} WPM`}
                  {sprint && ` · ⏱ ${SPRINT_SECONDS} soniya`}
                </div>
                <h1 className="font-display text-2xl font-bold">{lesson.title}</h1>
                <p className="mt-2 max-w-xl text-[15px] text-[#fff5eb]/85">{lesson.tip}</p>
                {best > 0 && <p className="mt-2 text-sm font-semibold text-[#ffd23f]">🏆 Rekordingiz: {best} WPM</p>}
              </div>
              <Mascot pose={goal || sprint ? "jump" : "sit"} face={goal || sprint ? "cool" : "happy"} className="hidden w-24 sm:block" />
            </div>
          </div>
          <div className="space-y-4 p-5">
            {lesson.keys && (
              <div className="flex flex-wrap items-center justify-center gap-3">
                {[...lesson.keys].map((k) => {
                  const kf = keyFor(k)!;
                  return (
                    <div key={k} className="flex items-center gap-2 rounded-xl border-2 px-3 py-2" style={{ borderColor: FINGER_COLOR[kf.finger] }}>
                      <span className="flex h-10 w-10 items-center justify-center rounded-lg font-mono text-xl font-bold uppercase text-white" style={{ background: FINGER_COLOR[kf.finger] }}>
                        {k}
                      </span>
                      <span className="text-sm text-zinc-600">{FINGER_NAME[kf.finger]}</span>
                    </div>
                  );
                })}
              </div>
            )}
            {goal > 0 && <RaceTrack me={0} ghost={0} goal={goal} />}
            <div className="hidden space-y-4 sm:block">
              <Hands active={introKey?.finger ?? null} />
              <Keyboard next={lesson.keys ? lesson.keys[0] : null} shift={null} learned={learned || undefined} />
            </div>
            <button type="button" onClick={start} className="btn btn-primary btn-lg w-full">
              {goal ? "Poygani boshlash 🏁" : sprint ? "Sprintni boshlash ⏱" : "Boshlash"} <span className="text-white/70">(Probel)</span>
            </button>
          </div>
        </section>
      )}

      {phase === "running" && (
        <>
          {goal > 0 && <RaceTrack me={text ? pos / text.length : 0} ghost={ghostPct} goal={goal} />}
          <div className="card p-4 sm:p-5" onClick={() => input.current?.focus()}>
            {/* Mobile keyboards need a focused input; desktop keys come through the window listener. */}
            <input
              ref={input}
              autoFocus
              className="absolute h-px w-px opacity-0"
              aria-label="Shu yerga yoz"
              autoCapitalize="off"
              autoCorrect="off"
              autoComplete="off"
              value=""
              // Desktop keys are taken (and prevented) by the keydown listener, so only phone keyboards land here.
              onChange={(e) => {
                const v = e.target.value;
                if (v) press(v.slice(-1));
              }}
            />
            <div className="mb-3 flex flex-wrap items-center gap-x-5 gap-y-1">
              {sprint ? (
                <Stat label="⏱" value={`${Math.max(0, Math.ceil(SPRINT_SECONDS - elapsed))}s`} tone={SPRINT_SECONDS - elapsed < 10 ? "text-rose-600" : ""} />
              ) : (
                <div className="h-2 min-w-[120px] flex-1 overflow-hidden rounded-full bg-zinc-100">
                  <div className="h-full rounded-full bg-gradient-to-r from-[#ffad73] to-primary transition-all" style={{ width: `${(pos / Math.max(1, text.length)) * 100}%` }} />
                </div>
              )}
              <Stat label="⚡" value={liveWpm} tone={goal && liveWpm >= goal ? "text-emerald-600" : ""} />
              <Stat label="✖" value={errors} tone={errors ? "text-rose-600" : ""} />
              {combo >= 10 && (
                <span key={Math.floor(combo / 10)} className="animate-pop whitespace-nowrap font-display text-lg font-bold text-orange-500">
                  🔥 {combo}
                </span>
              )}
            </div>
            <div className="max-h-40 overflow-y-auto font-mono text-2xl leading-[1.8] tracking-wide sm:text-[28px]">
              {[...text].map((ch, i) => {
                const done = i < pos;
                const isNow = i === pos;
                return (
                  <span
                    key={i}
                    ref={isNow ? current : undefined}
                    className={`rounded px-[1px] ${
                      isNow ? (wrong ? "animate-shake bg-rose-500 text-white" : "bg-primary text-white") : done ? (errorAt.has(i) ? "text-amber-600" : "text-emerald-600") : "text-zinc-400"
                    }`}
                  >
                    {ch}
                  </span>
                );
              })}
            </div>
          </div>
          {target && (
            <p className="text-center text-sm text-zinc-600">
              <b style={{ color: FINGER_COLOR[target.finger] }}>{FINGER_NAME[target.finger]}</b> barmoq
              {target.shift && (
                <>
                  {" "}+ <b style={{ color: FINGER_COLOR[target.shift === "left" ? "lp" : "rp"] }}>{target.shift === "left" ? "chap" : "o'ng"} Shift</b>
                </>
              )}
            </p>
          )}
          {/* Phones: the on-screen keyboard opens over the bottom half, so the drawn hands and keyboard step aside. */}
          <p className="rounded-2xl bg-primary-soft px-4 py-2.5 text-center text-sm text-zinc-700 sm:hidden">📱 Matnga bosib yozing. To'g'ri barmoqlarni kompyuterda mashq qiling.</p>
          <div className="hidden space-y-4 sm:block">
            <Hands active={target?.finger ?? null} />
            <Keyboard next={target?.key ?? null} shift={target?.shift ?? null} learned={learned || undefined} />
          </div>
        </>
      )}

      {phase === "done" && result && (
        <section className="card animate-pop overflow-hidden text-center">
          <div className="relative p-6">
            {stars >= 3 && (
              <div className="pointer-events-none absolute inset-x-0 top-2 flex justify-center gap-6 text-3xl">
                {["🎉", "✨", "🏆", "✨", "🎉"].map((e, i) => (
                  <span key={i} className="animate-pop" style={{ animationDelay: `${i * 90}ms` }}>
                    {e}
                  </span>
                ))}
              </div>
            )}
            <Mascot pose={stars >= 3 ? "dance" : stars > 0 ? "jump" : "sit"} face={stars >= 2 ? "love" : stars > 0 ? "happy" : "think"} className="mx-auto w-32" />
            <div className="mt-2 text-4xl tracking-widest">
              {[1, 2, 3].map((n) => (
                <span key={n} className={n <= stars ? "" : "opacity-20 grayscale"}>
                  ⭐
                </span>
              ))}
            </div>
            <h2 className="mt-2 font-display text-2xl font-bold text-zinc-900">
              {stars >= 3 ? "Ajoyib! Mukammal!" : stars > 0 ? (goal ? "Arvohni yengdingiz! 🏁" : "Barakalla, dars o'tildi!") : result.ghostWon && result.accuracy >= PASS_ACCURACY ? "Arvoh birinchi keldi 👻" : "Yana bir urinib ko'r!"}
            </h2>
            {stars === 0 && (
              <p className="mt-1 text-sm text-zinc-500">
                {result.accuracy < PASS_ACCURACY
                  ? `Aniqlik kamida ${PASS_ACCURACY}% bo'lsin. Shoshilmang 🙂`
                  : goal
                    ? `Yana ${goal - result.wpm} WPM qo'shsangiz — yutasiz!`
                    : "Kamida 10 WPM kerak."}
              </p>
            )}
            {result.save?.record && <div className="badge badge-amber mt-3 px-3 py-1 text-sm">🏆 Yangi rekord!</div>}
            <div className="mx-auto mt-5 grid max-w-lg grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: "Tezlik", value: `${result.wpm} WPM` },
                { label: "Aniqlik", value: `${result.accuracy}%` },
                { label: "Xatolar", value: `${result.errors}` },
                { label: "Seriya", value: `🔥 ${bestCombo}` },
              ].map((s) => (
                <div key={s.label} className="rounded-xl bg-zinc-50 p-3">
                  <div className="eyebrow">{s.label}</div>
                  <div className="font-display text-xl font-bold text-zinc-900">{s.value}</div>
                </div>
              ))}
            </div>
            {result.save && result.save.xp > 0 && <div className="badge badge-green mt-4 px-3 py-1 text-sm">+{result.save.xp} XP</div>}
            {result.save?.error && (
              <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">Natija saqlanmadi (juda qisqa bo'ldi). Qaytadan yozib ko'ring.</p>
            )}
          </div>
          <div className="flex flex-wrap justify-center gap-2 border-t border-zinc-200 p-4">
            <button type="button" onClick={start} className="btn btn-outline">
              <RotateCcw size={16} /> Qaytadan
            </button>
            {stars > 0 && nextId && (
              <Link href={`/typing/lesson/${nextId}`} className="btn btn-primary">
                Keyingi dars <ArrowRight size={16} />
              </Link>
            )}
            <Link href="/typing" className="btn btn-ghost">
              Barcha darslar
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
