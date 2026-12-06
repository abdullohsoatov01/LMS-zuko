"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Keyboard } from "lucide-react";
import type { KeysStep as KeysStepType } from "@/content/types";
import { seededShuffle } from "@/lib/shuffle";

const MODIFIERS = ["Ctrl", "Shift", "Alt"] as const;

/** "ctrl + shift+s" → "Ctrl+Shift+S" (modifiers first, fixed order). */
function normalize(combo: string) {
  const parts = combo.split("+").map((p) => p.trim()).filter(Boolean);
  const mods = MODIFIERS.filter((m) => parts.some((p) => p.toLowerCase() === m.toLowerCase()));
  const rest = parts.filter((p) => !MODIFIERS.some((m) => m.toLowerCase() === p.toLowerCase()));
  return [...mods, ...rest.map((k) => (k.length === 1 ? k.toUpperCase() : k))].join("+");
}

/** The key itself from a keydown, by physical position (works with Cyrillic layouts too). */
function keyName(e: KeyboardEvent): string | null {
  const c = e.code;
  if (/^Key[A-Z]$/.test(c)) return c.slice(3);
  if (/^Digit\d$/.test(c)) return c.slice(5);
  if (/^F\d{1,2}$/.test(c)) return c;
  const map: Record<string, string> = {
    Enter: "Enter", NumpadEnter: "Enter", Escape: "Esc", Backspace: "Backspace", Delete: "Delete", Tab: "Tab", Space: "Space",
    Home: "Home", End: "End", PageUp: "PageUp", PageDown: "PageDown",
    ArrowLeft: "←", ArrowRight: "→", ArrowUp: "↑", ArrowDown: "↓",
    Equal: "=", Minus: "-", NumpadAdd: "=", NumpadSubtract: "-", Comma: ",", Period: ".",
  };
  return map[c] ?? null;
}

export function Keycaps({ combo, tone = "plain" }: { combo: string; tone?: "plain" | "good" | "bad" }) {
  const color =
    tone === "good" ? "border-emerald-400 bg-emerald-50 text-emerald-700" : tone === "bad" ? "border-rose-300 bg-rose-50 text-rose-600" : "border-zinc-300 bg-surface text-zinc-800";
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {combo.split("+").map((k, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {i > 0 && <span className="text-zinc-400">+</span>}
          <kbd className={`min-w-11 rounded-xl border-2 border-b-4 px-3 py-1.5 text-center font-mono text-lg font-bold ${color}`}>{k}</kbd>
        </span>
      ))}
    </span>
  );
}

/** «Press the shortcut»: listens to the real keyboard; two tries; phones pick from options. */
export function KeysStep({ step, onAnswer }: { step: KeysStepType; onAnswer: (correct: boolean) => void }) {
  const target = normalize(step.keys);
  const [pressed, setPressed] = useState<string | null>(null);
  const [tries, setTries] = useState(0);
  const [done, setDone] = useState<null | boolean>(null);
  const [noKeyboard, setNoKeyboard] = useState(false);
  const [picked, setPicked] = useState<string | null>(null);
  const triesRef = useRef(0);
  const doneRef = useRef(false);

  const choices = useMemo(() => seededShuffle([step.keys, ...step.options], step.question), [step]);

  useEffect(() => {
    if (window.matchMedia("(pointer: coarse)").matches && !window.matchMedia("(pointer: fine)").matches) setNoKeyboard(true);
  }, []);

  function finish(ok: boolean) {
    doneRef.current = true;
    setDone(ok);
    onAnswer(ok);
  }

  useEffect(() => {
    if (noKeyboard) return;
    function onKey(e: KeyboardEvent) {
      if (doneRef.current) return;
      // Typing somewhere else (e.g. the Qorinvoy chat) is not an answer.
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      const key = keyName(e);
      if (!key) return; // a lone Ctrl/Shift/Alt: wait for the rest of the combo
      const combo = normalize([e.ctrlKey || e.metaKey ? "Ctrl" : "", e.shiftKey ? "Shift" : "", e.altKey ? "Alt" : "", key].filter(Boolean).join("+"));
      // Plain letters while nothing else is held are just typing — ignore them unless the answer is a single key.
      const isShortcutish = e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || key.length > 1 || !target.includes("+");
      if (!isShortcutish) return;
      e.preventDefault(); // stop the browser's own Save/Print/Find dialogs
      e.stopPropagation();
      setPressed(combo);
      if (combo === target) return finish(true);
      triesRef.current += 1;
      setTries(triesRef.current);
      if (triesRef.current >= 2) finish(false);
    }
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [noKeyboard, target]);

  return (
    <div className="animate-pop">
      <div className="mb-2 eyebrow !text-primary-text">⌨️ Klaviaturada bos</div>
      <h2 className="mb-6 text-2xl font-semibold text-zinc-900">{step.question}</h2>

      {!noKeyboard ? (
        <div
          className={`flex min-h-40 flex-col items-center justify-center gap-4 rounded-3xl border-2 border-dashed p-6 text-center ${
            done === true ? "border-emerald-300 bg-emerald-50/60" : done === false ? "border-amber-300 bg-amber-50/60" : "border-zinc-300 bg-surface"
          }`}
        >
          {done === null && !pressed && (
            <>
              <Keyboard size={36} className="animate-pulse text-primary" />
              <p className="text-[15px] text-zinc-500">Kerakli tugmalarni birga bosib ushlang — men tekshiraman 🐾</p>
            </>
          )}
          {pressed && done === null && (
            <>
              <Keycaps combo={pressed} tone="bad" />
              <p className="font-semibold text-amber-600">Bu emas! Yana bir urinish qoldi 💪</p>
            </>
          )}
          {done === true && (
            <>
              <Keycaps combo={target} tone="good" />
              <p className="font-semibold text-emerald-600">To'g'ri bosding! ✨</p>
            </>
          )}
          {done === false && (
            <>
              <div className="text-sm text-zinc-500">To'g'ri javob:</div>
              <Keycaps combo={target} tone="good" />
            </>
          )}
          {step.explanation && done !== null && <p className="max-w-md text-[15px] text-zinc-600">{step.explanation}</p>}
        </div>
      ) : (
        <div className="space-y-3">
          {choices.map((c) => {
            const right = normalize(c) === target;
            const cls =
              done !== null && right ? "choice-correct" : done !== null && picked === c ? "choice-wrong animate-shake" : picked === c ? "choice-selected" : "";
            return (
              <button key={c} type="button" disabled={done !== null} onClick={() => setPicked(c)} className={`choice flex items-center ${cls}`}>
                <Keycaps combo={c} />
              </button>
            );
          })}
          {done === null && (
            <button type="button" disabled={!picked} onClick={() => finish(normalize(picked!) === target)} className="btn btn-primary btn-lg mt-3 w-full">
              Tekshirish
            </button>
          )}
          {step.explanation && done !== null && <p className="text-[15px] text-zinc-600">{step.explanation}</p>}
        </div>
      )}

      {done === null && (
        <button type="button" onClick={() => setNoKeyboard((v) => !v)} className="mt-4 text-sm font-medium text-zinc-400 underline-offset-4 hover:text-zinc-700 hover:underline">
          {noKeyboard ? "⌨️ Klaviaturada bosaman" : "📱 Klaviaturam yo'q — variantdan tanlayman"}
        </button>
      )}
      {tries > 0 && done === null && <span className="sr-only">1 ta xato urinish</span>}
    </div>
  );
}
