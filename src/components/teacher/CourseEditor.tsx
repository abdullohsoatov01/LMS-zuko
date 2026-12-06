"use client";

import { useState, useTransition } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  FileText,
  HelpCircle,
  ListOrdered,
  Plus,
  Save,
  Shapes,
  Trash2,
  X,
  type LucideIcon,
} from "lucide-react";
import type { Lesson, Step } from "@/content/types";
import type { CoursePayload } from "@/app/teacher/courses/actions";
import type { FormResult } from "../Forms";
import { Mascot } from "../Mascot";

// «Press the shortcut» steps exist only in built-in courses; the editor works with the other kinds.
type StepType = Exclude<Step["type"], "keys">;

/** Editor-friendly shape of a step (plain arrays and indexes instead of ids). */
type DStep =
  | { type: "text"; emoji: string; title: string; body: string }
  | { type: "quiz"; question: string; options: string[]; correct: number[]; explanation: string }
  | { type: "order"; question: string; items: string; explanation: string }
  | {
      type: "classify";
      question: string;
      buckets: { label: string; emoji: string }[];
      items: { text: string; bucket: number }[];
      explanation: string;
    }
  | { type: "code"; title: string; task: string; starter: string; tests: string; solution: string; hint: string };

type DLesson = { id: string; title: string; emoji: string; description: string; steps: DStep[] };

const STEP_TYPES: { type: StepType; label: string; icon: LucideIcon }[] = [
  { type: "text", label: "Matn", icon: FileText },
  { type: "quiz", label: "Test", icon: HelpCircle },
  { type: "order", label: "Tartiblash", icon: ListOrdered },
  { type: "classify", label: "Guruhlash", icon: Shapes },
  { type: "code", label: "Python", icon: Code2 },
];
const LABEL = Object.fromEntries(STEP_TYPES.map((s) => [s.type, s.label])) as Record<StepType, string>;
const LETTERS = ["A", "B", "C", "D", "E", "F"];

function toDraft(step: Step): DStep {
  switch (step.type) {
    case "text":
      return { type: "text", emoji: step.emoji ?? "", title: step.title ?? "", body: step.body };
    case "quiz":
      return {
        type: "quiz",
        question: step.question,
        options: [...step.options],
        correct: Array.isArray(step.correct) ? [...step.correct] : [step.correct],
        explanation: step.explanation ?? "",
      };
    case "order":
      return { type: "order", question: step.question, items: step.items.join("\n"), explanation: step.explanation ?? "" };
    case "classify":
      return {
        type: "classify",
        question: step.question,
        buckets: step.buckets.map((b) => ({ label: b.label, emoji: b.emoji })),
        items: step.items.map((it) => ({ text: it.text, bucket: Math.max(0, step.buckets.findIndex((b) => b.id === it.bucket)) })),
        explanation: step.explanation ?? "",
      };
    case "code":
      return { type: "code", title: step.title, task: step.task, starter: step.starter, tests: step.tests, solution: step.solution, hint: step.hint ?? "" };
    case "keys":
      // Edited as a plain question with the shortcut as the right answer.
      return { type: "quiz", question: step.question, options: [step.keys, ...step.options], correct: [0], explanation: step.explanation ?? "" };
  }
}

function blankStep(type: StepType): DStep {
  switch (type) {
    case "text":
      return { type, emoji: "💡", title: "", body: "" };
    case "quiz":
      return { type, question: "", options: ["", "", ""], correct: [], explanation: "" };
    case "order":
      return { type, question: "", items: "", explanation: "" };
    case "classify":
      return {
        type,
        question: "",
        buckets: [
          { label: "", emoji: "✅" },
          { label: "", emoji: "❌" },
        ],
        items: [
          { text: "", bucket: 0 },
          { text: "", bucket: 1 },
        ],
        explanation: "",
      };
    case "code":
      return { type, title: "", task: "", starter: "# Kodingizni shu yerga yozing\n", tests: "", solution: "", hint: "" };
  }
}

function toPayloadStep(s: DStep) {
  if (s.type === "order") return { ...s, items: s.items.split("\n").map((l) => l.trim()).filter(Boolean) };
  return s;
}

const newId = () => `l-${Math.random().toString(16).slice(2, 10)}`;

function Input({
  label,
  value,
  onChange,
  rows,
  mono,
  placeholder,
  className = "",
}: {
  label?: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  mono?: boolean;
  placeholder?: string;
  className?: string;
}) {
  const cls = `input ${mono ? "font-mono text-[13px]" : ""}`;
  return (
    <label className={`block ${className}`}>
      {label && <span className="label">{label}</span>}
      {rows ? (
        <textarea className={cls} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} spellCheck={!mono} />
      ) : (
        <input className={cls} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  );
}

function StepFields({ step, set }: { step: DStep; set: (s: DStep) => void }) {
  switch (step.type) {
    case "text":
      return (
        <div className="space-y-3">
          <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
            <Input label="Emoji" value={step.emoji} onChange={(emoji) => set({ ...step, emoji })} />
            <Input label="Sarlavha" value={step.title} onChange={(title) => set({ ...step, title })} />
          </div>
          <Input
            label="Matn (Markdown: **qalin**, - ro'yxat, > eslatma)"
            rows={6}
            value={step.body}
            onChange={(body) => set({ ...step, body })}
          />
        </div>
      );
    case "quiz":
      return (
        <div className="space-y-3">
          <Input label="Savol" rows={2} value={step.question} onChange={(question) => set({ ...step, question })} />
          <div>
            <span className="label">Variantlar (to'g'risini ✓ bilan belgilang; bir nechtasini ham bo'ladi)</span>
            <div className="space-y-2">
              {step.options.map((o, k) => {
                const ok = step.correct.includes(k);
                return (
                  <div key={k} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        set({ ...step, correct: ok ? step.correct.filter((c) => c !== k) : [...step.correct, k].sort() })
                      }
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${
                        ok ? "border-emerald-500 bg-emerald-500 text-white" : "border-zinc-200 text-zinc-400 hover:border-emerald-300"
                      }`}
                    >
                      {ok ? <Check size={16} /> : LETTERS[k]}
                    </button>
                    <input
                      className="input"
                      value={o}
                      onChange={(e) => set({ ...step, options: step.options.map((x, m) => (m === k ? e.target.value : x)) })}
                    />
                    <button
                      type="button"
                      disabled={step.options.length <= 2}
                      onClick={() =>
                        set({
                          ...step,
                          options: step.options.filter((_, m) => m !== k),
                          correct: step.correct.filter((c) => c !== k).map((c) => (c > k ? c - 1 : c)),
                        })
                      }
                      className="btn btn-ghost btn-sm px-2"
                    >
                      <X size={15} />
                    </button>
                  </div>
                );
              })}
            </div>
            {step.options.length < 6 && (
              <button type="button" onClick={() => set({ ...step, options: [...step.options, ""] })} className="btn btn-ghost btn-sm mt-2">
                <Plus size={14} /> Variant
              </button>
            )}
          </div>
          <Input label="Izoh (javobdan keyin ko'rsatiladi)" value={step.explanation} onChange={(explanation) => set({ ...step, explanation })} />
        </div>
      );
    case "order":
      return (
        <div className="space-y-3">
          <Input label="Savol" rows={2} value={step.question} onChange={(question) => set({ ...step, question })} />
          <Input
            label="Elementlar TO'G'RI tartibda, har biri yangi qatorda (o'quvchiga aralashtirib ko'rsatiladi)"
            rows={5}
            value={step.items}
            onChange={(items) => set({ ...step, items })}
            placeholder={"Birinchi\nIkkinchi\nUchinchi"}
          />
          <Input label="Izoh" value={step.explanation} onChange={(explanation) => set({ ...step, explanation })} />
        </div>
      );
    case "classify":
      return (
        <div className="space-y-3">
          <Input label="Savol" rows={2} value={step.question} onChange={(question) => set({ ...step, question })} />
          <div>
            <span className="label">Guruhlar (2–4)</span>
            <div className="grid gap-2 sm:grid-cols-2">
              {step.buckets.map((b, k) => (
                <div key={k} className="flex gap-2">
                  <input
                    className="input w-16 text-center"
                    value={b.emoji}
                    onChange={(e) => set({ ...step, buckets: step.buckets.map((x, m) => (m === k ? { ...x, emoji: e.target.value } : x)) })}
                  />
                  <input
                    className="input"
                    placeholder={`${k + 1}-guruh nomi`}
                    value={b.label}
                    onChange={(e) => set({ ...step, buckets: step.buckets.map((x, m) => (m === k ? { ...x, label: e.target.value } : x)) })}
                  />
                  <button
                    type="button"
                    disabled={step.buckets.length <= 2}
                    onClick={() =>
                      set({
                        ...step,
                        buckets: step.buckets.filter((_, m) => m !== k),
                        items: step.items.map((it) => ({ ...it, bucket: it.bucket === k ? 0 : it.bucket > k ? it.bucket - 1 : it.bucket })),
                      })
                    }
                    className="btn btn-ghost btn-sm px-2"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
            {step.buckets.length < 4 && (
              <button
                type="button"
                onClick={() => set({ ...step, buckets: [...step.buckets, { label: "", emoji: "📦" }] })}
                className="btn btn-ghost btn-sm mt-2"
              >
                <Plus size={14} /> Guruh
              </button>
            )}
          </div>
          <div>
            <span className="label">Kartalar va ularning to'g'ri guruhi</span>
            <div className="space-y-2">
              {step.items.map((it, k) => (
                <div key={k} className="flex gap-2">
                  <input
                    className="input"
                    placeholder="Karta matni"
                    value={it.text}
                    onChange={(e) => set({ ...step, items: step.items.map((x, m) => (m === k ? { ...x, text: e.target.value } : x)) })}
                  />
                  <select
                    className="input w-44"
                    value={it.bucket}
                    onChange={(e) => set({ ...step, items: step.items.map((x, m) => (m === k ? { ...x, bucket: Number(e.target.value) } : x)) })}
                  >
                    {step.buckets.map((b, m) => (
                      <option key={m} value={m}>
                        {b.emoji} {b.label || `${m + 1}-guruh`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    disabled={step.items.length <= 2}
                    onClick={() => set({ ...step, items: step.items.filter((_, m) => m !== k) })}
                    className="btn btn-ghost btn-sm px-2"
                  >
                    <X size={15} />
                  </button>
                </div>
              ))}
            </div>
            {step.items.length < 12 && (
              <button type="button" onClick={() => set({ ...step, items: [...step.items, { text: "", bucket: 0 }] })} className="btn btn-ghost btn-sm mt-2">
                <Plus size={14} /> Karta
              </button>
            )}
          </div>
          <Input label="Izoh" value={step.explanation} onChange={(explanation) => set({ ...step, explanation })} />
        </div>
      );
    case "code":
      return (
        <div className="space-y-3">
          <Input label="Nomi" value={step.title} onChange={(title) => set({ ...step, title })} />
          <Input label="Topshiriq (Markdown)" rows={3} value={step.task} onChange={(task) => set({ ...step, task })} />
          <Input label="Boshlang'ich kod" rows={4} mono value={step.starter} onChange={(starter) => set({ ...step, starter })} />
          <Input
            label="Tekshiruv (assert'lar; o'quvchi kodidan keyin ishga tushadi)"
            rows={4}
            mono
            value={step.tests}
            onChange={(tests) => set({ ...step, tests })}
            placeholder={'assert natija == 10, "Natija 10 bo\'lishi kerak"'}
          />
          <Input label="To'g'ri yechim" rows={4} mono value={step.solution} onChange={(solution) => set({ ...step, solution })} />
          <Input label="Maslahat (ixtiyoriy)" value={step.hint} onChange={(hint) => set({ ...step, hint })} />
        </div>
      );
  }
}

function move<T>(list: T[], i: number, dir: -1 | 1) {
  const next = [...list];
  [next[i], next[i + dir]] = [next[i + dir], next[i]];
  return next;
}

export function CourseEditor({
  initial,
  save,
}: {
  initial: Omit<CoursePayload, "lessons"> & { lessons: Lesson[] };
  save: (payload: CoursePayload) => Promise<FormResult>;
}) {
  const [meta, setMeta] = useState({
    title: initial.title,
    emoji: initial.emoji,
    description: initial.description,
    badge_name: initial.badge_name,
    badge_emoji: initial.badge_emoji,
  });
  const [lessons, setLessons] = useState<DLesson[]>(() =>
    initial.lessons.map((l) => ({ id: l.id, title: l.title, emoji: l.emoji, description: l.description, steps: l.steps.map(toDraft) })),
  );
  const [open, setOpen] = useState<number | null>(initial.lessons.length === 0 ? null : 0);
  const [dirty, setDirty] = useState(false);
  const [result, setResult] = useState<FormResult>(undefined);
  const [pending, startTransition] = useTransition();

  const touch = () => {
    setDirty(true);
    setResult(undefined);
  };
  const setLesson = (i: number, change: (l: DLesson) => DLesson) => {
    setLessons((ls) => ls.map((l, j) => (j === i ? change(l) : l)));
    touch();
  };

  function onSave() {
    startTransition(async () => {
      const r = await save({
        ...meta,
        lessons: lessons.map((l) => ({ ...l, steps: l.steps.map(toPayloadStep) })),
      });
      setResult(r);
      if (r?.ok) setDirty(false);
    });
  }

  return (
    <div className="space-y-4">
      <section className="card p-5">
        <h2 className="mb-4 text-lg font-semibold text-zinc-900">Kurs haqida</h2>
        <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
          <Input label="Emoji" value={meta.emoji} onChange={(emoji) => (setMeta({ ...meta, emoji }), touch())} />
          <Input label="Nomi" value={meta.title} onChange={(title) => (setMeta({ ...meta, title }), touch())} />
        </div>
        <Input className="mt-3" label="Tavsif" value={meta.description} onChange={(description) => (setMeta({ ...meta, description }), touch())} />
        <div className="mt-3 grid gap-3 sm:grid-cols-[80px_1fr]">
          <Input label="Nishon" value={meta.badge_emoji} onChange={(badge_emoji) => (setMeta({ ...meta, badge_emoji }), touch())} />
          <Input
            label="Kursni tugatganda beriladigan nishon nomi"
            value={meta.badge_name}
            onChange={(badge_name) => (setMeta({ ...meta, badge_name }), touch())}
          />
        </div>
      </section>

      <div className="flex items-center gap-3">
        <Mascot pose="head" face="happy" className="w-10" />
        <h2 className="text-lg font-semibold text-zinc-900">Darslar ({lessons.length})</h2>
      </div>

      {lessons.map((lesson, i) => {
        const isOpen = open === i;
        return (
          <section key={lesson.id} className={`card overflow-hidden ${isOpen ? "border-primary/40" : ""}`}>
            <div className="flex items-center gap-2 px-4 py-3">
              <button type="button" onClick={() => setOpen(isOpen ? null : i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                {isOpen ? <ChevronDown size={18} className="text-zinc-400" /> : <ChevronRight size={18} className="text-zinc-400" />}
                <span className="text-2xl">{lesson.emoji || "📗"}</span>
                <span className="truncate font-semibold text-zinc-900">
                  {i + 1}. {lesson.title || "Nomsiz dars"}
                </span>
                <span className="badge badge-gray shrink-0">{lesson.steps.length} qadam</span>
              </button>
              <button type="button" disabled={i === 0} onClick={() => (setLessons(move(lessons, i, -1)), touch())} className="btn btn-ghost btn-sm px-2">
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                disabled={i === lessons.length - 1}
                onClick={() => (setLessons(move(lessons, i, 1)), touch())}
                className="btn btn-ghost btn-sm px-2"
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!confirm(`«${lesson.title || "Nomsiz dars"}» o'chirilsinmi?`)) return;
                  setLessons(lessons.filter((_, j) => j !== i));
                  setOpen(null);
                  touch();
                }}
                className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
              >
                <Trash2 size={15} />
              </button>
            </div>

            {isOpen && (
              <div className="border-t border-zinc-200 bg-zinc-50/50 p-4">
                <div className="grid gap-3 sm:grid-cols-[80px_1fr]">
                  <Input label="Emoji" value={lesson.emoji} onChange={(emoji) => setLesson(i, (l) => ({ ...l, emoji }))} />
                  <Input label="Dars nomi" value={lesson.title} onChange={(title) => setLesson(i, (l) => ({ ...l, title }))} />
                </div>
                <Input
                  className="mt-3"
                  label="Qisqa tavsif"
                  value={lesson.description}
                  onChange={(description) => setLesson(i, (l) => ({ ...l, description }))}
                />

                <div className="mt-5 space-y-3">
                  {lesson.steps.map((step, k) => (
                    <div key={k} className="card p-4">
                      <div className="mb-3 flex items-center gap-2">
                        <span className="badge badge-blue">
                          {k + 1}. {LABEL[step.type]}
                        </span>
                        <div className="ml-auto flex gap-1">
                          <button
                            type="button"
                            disabled={k === 0}
                            onClick={() => setLesson(i, (l) => ({ ...l, steps: move(l.steps, k, -1) }))}
                            className="btn btn-ghost btn-sm px-2"
                          >
                            <ArrowUp size={14} />
                          </button>
                          <button
                            type="button"
                            disabled={k === lesson.steps.length - 1}
                            onClick={() => setLesson(i, (l) => ({ ...l, steps: move(l.steps, k, 1) }))}
                            className="btn btn-ghost btn-sm px-2"
                          >
                            <ArrowDown size={14} />
                          </button>
                          <button
                            type="button"
                            onClick={() => setLesson(i, (l) => ({ ...l, steps: l.steps.filter((_, m) => m !== k) }))}
                            className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <StepFields
                        step={step}
                        set={(s) => setLesson(i, (l) => ({ ...l, steps: l.steps.map((x, m) => (m === k ? s : x)) }))}
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="text-sm text-zinc-500">Qadam qo'shish:</span>
                  {STEP_TYPES.map(({ type, label, icon: Icon }) => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setLesson(i, (l) => ({ ...l, steps: [...l.steps, blankStep(type)] }))}
                      className="btn btn-outline btn-sm"
                    >
                      <Icon size={14} /> {label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>
        );
      })}

      <button
        type="button"
        onClick={() => {
          setLessons([...lessons, { id: newId(), title: "", emoji: "📗", description: "", steps: [blankStep("text")] }]);
          setOpen(lessons.length);
          touch();
        }}
        className="btn btn-outline w-full border-dashed"
      >
        <Plus size={16} /> Yangi dars
      </button>

      <div className="sticky bottom-24 z-10 flex flex-wrap items-center gap-3 rounded-xl lg:bottom-0 border border-zinc-200 bg-surface/95 p-3 shadow-lg backdrop-blur">
        {result?.error ? (
          <span className="text-sm font-medium text-rose-600">{result.error}</span>
        ) : result?.ok && !dirty ? (
          <span className="text-sm font-medium text-emerald-600">Saqlandi ✓</span>
        ) : dirty ? (
          <span className="text-sm text-amber-600">Saqlanmagan o'zgarishlar bor</span>
        ) : (
          <span className="text-sm text-zinc-500">O'zgarishlar yo'q</span>
        )}
        <button type="button" onClick={onSave} disabled={pending || !dirty} className="btn btn-primary ml-auto">
          <Save size={16} /> {pending ? "Saqlanmoqda..." : "Saqlash"}
        </button>
      </div>
    </div>
  );
}
