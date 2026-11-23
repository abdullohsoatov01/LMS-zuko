import type { GradeKind, GradeRow } from "./db";

export const KIND_LABEL: Record<GradeKind, string> = {
  class: "Dars",
  homework: "Uy vazifasi",
  exam: "Imtihon",
};

export function average(rows: Pick<GradeRow, "grade">[]) {
  if (rows.length === 0) return null;
  return Math.round((rows.reduce((n, r) => n + r.grade, 0) / rows.length) * 10) / 10;
}

export function averageClass(avg: number | null) {
  if (avg === null) return "badge-gray";
  if (avg >= 4.5) return "badge-green";
  if (avg >= 3.5) return "badge-blue";
  if (avg >= 2.5) return "badge-amber";
  return "bg-rose-50 text-rose-600";
}
