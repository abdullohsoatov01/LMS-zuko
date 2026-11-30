"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, Pencil, X } from "lucide-react";
import { updateStudentInfo, type StudentInfoInput } from "@/app/teacher/actions";

/**
 * «Ma'lumotlar» on the teacher's student page: the details list, and ✏️ to edit name, phones,
 * birth year and login in place.
 */
export function StudentInfoEditor({
  studentId,
  details,
  initial,
  startEditing = false,
}: {
  studentId: string;
  details: [string, string][];
  initial: StudentInfoInput;
  /** Opened from the ⋮ menu («Ma'lumotlarini tahrirlash»): start with the form open and in view. */
  startEditing?: boolean;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(startEditing);
  const formRef = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (startEditing) formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [startEditing]);
  const [v, setV] = useState<StudentInfoInput>(initial);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [pending, start] = useTransition();
  const set = (k: keyof StudentInfoInput) => (e: React.ChangeEvent<HTMLInputElement>) => setV((x) => ({ ...x, [k]: e.target.value }));

  if (!editing) {
    return (
      <div>
        <dl className="divide-y divide-zinc-100 px-5 text-[15px]">
          {details.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-4 py-2.5">
              <dt className="text-zinc-500">{label}</dt>
              <dd className="text-right font-medium text-zinc-900">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center gap-3 border-t border-zinc-100 px-5 py-3">
          <button
            type="button"
            onClick={() => {
              setV(initial);
              setError(null);
              setSaved(false);
              setEditing(true);
            }}
            className="btn btn-outline btn-sm"
          >
            <Pencil size={14} /> Tahrirlash
          </button>
          {saved && <span className="text-sm text-emerald-600">✓ Saqlandi</span>}
        </div>
      </div>
    );
  }

  const field = (k: keyof StudentInfoInput, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}, hint?: string) => (
    <label className="block">
      <span className="label">{label}</span>
      <input value={v[k]} onChange={set(k)} className="input" {...props} />
      {hint && <span className="mt-1 block text-xs text-zinc-500">{hint}</span>}
    </label>
  );

  return (
    <form
      ref={formRef}
      className="space-y-3 p-5"
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        start(async () => {
          const r = await updateStudentInfo(studentId, v);
          if (r.error) setError(r.error);
          else {
            setEditing(false);
            setSaved(true);
            router.refresh();
          }
        });
      }}
    >
      <div className="grid gap-3 sm:grid-cols-2">
        {field("first_name", "Ism", { required: true, maxLength: 40, autoComplete: "off" })}
        {field("last_name", "Familiya", { required: true, maxLength: 40, autoComplete: "off" })}
        {field("phone", "Telefon", { inputMode: "tel", placeholder: "90 123 45 67" })}
        {field("parent_phone", "Ota-onasining telefoni", { inputMode: "tel", placeholder: "90 123 45 67" }, "Bot ota-onani shu raqam orqali taniydi")}
        {field("birth_year", "Tug'ilgan yili", { inputMode: "numeric", placeholder: "2013", maxLength: 4 })}
        {field("username", "Login", { autoComplete: "off", autoCapitalize: "none", spellCheck: false }, "O'quvchi saytga shu bilan kiradi — o'zgartirsangiz, unga ayting")}
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <button type="submit" disabled={pending} className="btn btn-primary btn-sm">
          <Check size={15} /> {pending ? "Saqlanmoqda..." : "Saqlash"}
        </button>
        <button type="button" disabled={pending} onClick={() => setEditing(false)} className="btn btn-outline btn-sm">
          <X size={15} /> Bekor qilish
        </button>
      </div>
    </form>
  );
}
