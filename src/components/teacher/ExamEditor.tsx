"use client";

import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Check, Plus, Save, Trash2, X } from "lucide-react";
import type { ExamQuestion } from "@/lib/db";
import type { FormResult } from "../Forms";

type Draft = { question: string; options: string[]; correct: number[] };

const LETTERS = ["A", "B", "C", "D", "E", "F"];

function toDraft(q: ExamQuestion): Draft {
  return { question: q.question, options: [...q.options], correct: Array.isArray(q.correct) ? [...q.correct] : [q.correct] };
}

const blank = (): Draft => ({ question: "", options: ["", "", "", ""], correct: [] });

export function ExamEditor({
  initial,
  save,
}: {
  initial: ExamQuestion[];
  save: (questions: Draft[]) => Promise<FormResult>;
}) {
  const [questions, setQuestions] = useState<Draft[]>(initial.length ? initial.map(toDraft) : [blank()]);
  const [result, setResult] = useState<FormResult>(undefined);
  const [dirty, setDirty] = useState(false);
  const [pending, startTransition] = useTransition();

  function update(i: number, change: (q: Draft) => Draft) {
    setQuestions((qs) => qs.map((q, j) => (j === i ? change(q) : q)));
    setDirty(true);
    setResult(undefined);
  }

  function move(i: number, dir: -1 | 1) {
    setQuestions((qs) => {
      const next = [...qs];
      [next[i], next[i + dir]] = [next[i + dir], next[i]];
      return next;
    });
    setDirty(true);
  }

  function onSave() {
    startTransition(async () => {
      const r = await save(questions);
      setResult(r);
      if (r?.ok) setDirty(false);
    });
  }

  return (
    <div className="space-y-4">
      {questions.map((q, i) => (
        <div key={i} className="card p-5">
          <div className="mb-3 flex items-center gap-2">
            <span className="badge badge-blue">{i + 1}-savol</span>
            {q.correct.length > 1 && <span className="badge badge-violet">Bir nechta javob</span>}
            <div className="ml-auto flex gap-1">
              <button type="button" disabled={i === 0} onClick={() => move(i, -1)} className="btn btn-ghost btn-sm px-2" title="Yuqoriga">
                <ArrowUp size={15} />
              </button>
              <button
                type="button"
                disabled={i === questions.length - 1}
                onClick={() => move(i, 1)}
                className="btn btn-ghost btn-sm px-2"
                title="Pastga"
              >
                <ArrowDown size={15} />
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuestions((qs) => qs.filter((_, j) => j !== i));
                  setDirty(true);
                }}
                className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
                title="Savolni o'chirish"
              >
                <Trash2 size={15} />
              </button>
            </div>
          </div>
          <textarea
            value={q.question}
            onChange={(e) => update(i, (d) => ({ ...d, question: e.target.value }))}
            rows={2}
            className="input"
            placeholder="Savol matni"
            maxLength={1000}
          />
          <p className="mb-2 mt-3 text-xs text-zinc-500">To'g'ri javob(lar)ni ✓ tugmasi bilan belgilang.</p>
          <div className="space-y-2">
            {q.options.map((opt, k) => {
              const isCorrect = q.correct.includes(k);
              return (
                <div key={k} className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      update(i, (d) => ({
                        ...d,
                        correct: isCorrect ? d.correct.filter((c) => c !== k) : [...d.correct, k].sort(),
                      }))
                    }
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-bold transition ${
                      isCorrect
                        ? "border-emerald-500 bg-emerald-500 text-white"
                        : "border-zinc-200 bg-surface text-zinc-400 hover:border-emerald-300"
                    }`}
                    title={isCorrect ? "To'g'ri javob" : "To'g'ri deb belgilash"}
                  >
                    {isCorrect ? <Check size={16} /> : LETTERS[k]}
                  </button>
                  <input
                    value={opt}
                    onChange={(e) =>
                      update(i, (d) => ({ ...d, options: d.options.map((o, m) => (m === k ? e.target.value : o)) }))
                    }
                    className="input"
                    placeholder={`${LETTERS[k]} variant`}
                    maxLength={300}
                  />
                  <button
                    type="button"
                    disabled={q.options.length <= 2}
                    onClick={() =>
                      update(i, (d) => ({
                        ...d,
                        options: d.options.filter((_, m) => m !== k),
                        correct: d.correct.filter((c) => c !== k).map((c) => (c > k ? c - 1 : c)),
                      }))
                    }
                    className="btn btn-ghost btn-sm px-2"
                    title="Variantni o'chirish"
                  >
                    <X size={15} />
                  </button>
                </div>
              );
            })}
          </div>
          {q.options.length < 6 && (
            <button type="button" onClick={() => update(i, (d) => ({ ...d, options: [...d.options, ""] }))} className="btn btn-ghost btn-sm mt-2">
              <Plus size={14} /> Variant qo'shish
            </button>
          )}
        </div>
      ))}

      <div className="sticky bottom-0 z-10 -mx-1 flex flex-wrap items-center gap-3 rounded-xl border border-zinc-200 bg-surface/95 p-3 shadow-lg backdrop-blur">
        <button
          type="button"
          onClick={() => {
            setQuestions((qs) => [...qs, blank()]);
            setDirty(true);
          }}
          className="btn btn-outline"
        >
          <Plus size={16} /> Savol qo'shish
        </button>
        <span className="text-sm text-zinc-500">{questions.length} ta savol</span>
        {result?.error && <span className="text-sm font-medium text-rose-600">{result.error}</span>}
        {result?.ok && !dirty && <span className="text-sm font-medium text-emerald-600">Saqlandi ✓</span>}
        <button type="button" onClick={onSave} disabled={pending || !dirty} className="btn btn-primary ml-auto">
          <Save size={16} /> {pending ? "Saqlanmoqda..." : "Saqlash"}
        </button>
      </div>
    </div>
  );
}
