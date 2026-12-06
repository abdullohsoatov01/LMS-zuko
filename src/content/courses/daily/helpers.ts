import type { ClassifyStep, KeysStep, OrderStep, QuizStep, TextStep } from "../../types";

/** «Press it on the keyboard»: `combo` like "Ctrl+S"; `wrong` are the choices shown on phones. */
export const keys = (question: string, combo: string, wrong: string[], explanation?: string): KeysStep => ({
  type: "keys",
  question,
  keys: combo,
  options: wrong,
  ...(explanation ? { explanation } : {}),
});

/** Short builders for lesson steps, so course files read like a list of questions. */
export const text = (emoji: string, title: string, body: string): TextStep => ({ type: "text", emoji, title, body });

export const q = (question: string, options: string[], correct: number | number[], explanation?: string): QuizStep => ({
  type: "quiz",
  question,
  options,
  correct,
  ...(explanation ? { explanation } : {}),
});

export const order = (question: string, items: string[], explanation?: string): OrderStep => ({
  type: "order",
  question,
  items,
  ...(explanation ? { explanation } : {}),
});

export const sort = (
  question: string,
  buckets: [id: string, label: string, emoji: string][],
  items: [text: string, bucket: string][],
  explanation?: string,
): ClassifyStep => ({
  type: "classify",
  question,
  buckets: buckets.map(([id, label, emoji]) => ({ id, label, emoji })),
  items: items.map(([text, bucket]) => ({ text, bucket })),
  ...(explanation ? { explanation } : {}),
});
