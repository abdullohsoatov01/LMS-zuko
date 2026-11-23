"use client";

import { useActionState, useState } from "react";
import { Plus, Save } from "lucide-react";
import { createClass, updateGroup } from "@/app/teacher/actions";
import type { ClassRow } from "@/lib/db";
import { EVEN_DAYS, ODD_DAYS, WEEKDAYS } from "@/lib/schedule";

export type CourseOption = { id: string; title: string; emoji: string };

/**
 * The group form. Without `group` it opens a new group (and then goes straight to adding students);
 * with it, it edits that group's settings. Classes meet 3 times a week, so new groups start on odd days.
 */
export function GroupSettingsForm({ group, courses }: { group?: ClassRow; courses: CourseOption[] }) {
  const creating = !group;
  const [state, action, pending] = useActionState(creating ? createClass : updateGroup, undefined);
  const [days, setDays] = useState<number[]>(group?.days?.length ? group.days : ODD_DAYS);

  const toggle = (d: number) => setDays((ds) => (ds.includes(d) ? ds.filter((x) => x !== d) : [...ds, d].sort()));

  return (
    <form action={action} className="card max-w-2xl p-5">
      {group && <input type="hidden" name="class_id" value={group.id} />}
      {days.map((d) => (
        <input key={d} type="hidden" name="days" value={d} />
      ))}
      <h2 className="text-base font-semibold text-zinc-900">{creating ? "Yangi guruh ochish" : "Guruh va jadval"}</h2>
      <p className="mb-5 text-sm text-zinc-500">
        Darslar haftasiga 3 marta. Kunlar va soat o'qituvchi bosh sahifasida «Bugungi darslar», o'quvchida esa «Keyingi
        dars» bo'lib chiqadi.
      </p>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="name">
            Guruh nomi <span className="text-rose-500">*</span>
          </label>
          <input
            id="name"
            name="name"
            className="input"
            defaultValue={group?.name}
            maxLength={60}
            placeholder="Masalan: Python-1, Frontend-3"
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="course_id">
            Yo'nalish (kurs)
          </label>
          <select id="course_id" name="course_id" className="input" defaultValue={group?.course_id ?? ""}>
            <option value="">— tanlanmagan —</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.emoji} {c.title}
              </option>
            ))}
          </select>
        </div>

        <div className="sm:col-span-2">
          <span className="label">
            Dars kunlari <span className="text-rose-500">*</span>
            <span className="ml-2 font-normal text-zinc-500">({days.length} kun tanlangan)</span>
          </span>
          <div className="flex flex-wrap gap-1.5">
            {WEEKDAYS.map((w) => (
              <button
                key={w.n}
                type="button"
                onClick={() => toggle(w.n)}
                aria-pressed={days.includes(w.n)}
                title={w.full}
                className={`btn btn-sm w-11 border ${
                  days.includes(w.n) ? "border-primary bg-primary text-white" : "border-zinc-300 bg-surface text-zinc-600"
                }`}
              >
                {w.short}
              </button>
            ))}
            <span className="mx-1 self-center text-zinc-300">|</span>
            <button type="button" onClick={() => setDays(ODD_DAYS)} className="btn btn-outline btn-sm">
              Toq kunlar (Du-Chor-Ju)
            </button>
            <button type="button" onClick={() => setDays(EVEN_DAYS)} className="btn btn-outline btn-sm">
              Juft kunlar (Se-Pay-Sha)
            </button>
          </div>
        </div>

        <div>
          <label className="label" htmlFor="start_time">
            Dars soati <span className="text-rose-500">*</span>
          </label>
          <input
            id="start_time"
            name="start_time"
            type="time"
            className="input"
            defaultValue={group?.start_time ?? ""}
            required
          />
        </div>
        <div>
          <label className="label" htmlFor="duration_min">
            Davomiyligi
          </label>
          <select id="duration_min" name="duration_min" className="input" defaultValue={group?.duration_min ?? 90}>
            {[45, 60, 80, 90, 120, 150].map((m) => (
              <option key={m} value={m}>
                {m} daqiqa
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="room">
            Xona
          </label>
          <input id="room" name="room" className="input" defaultValue={group?.room ?? ""} placeholder="Masalan: 12-xona" />
        </div>
        <div>
          <label className="label" htmlFor="start_date">
            Guruh boshlangan sana
          </label>
          <input id="start_date" name="start_date" type="date" className="input" defaultValue={group?.start_date ?? ""} />
        </div>
        <div>
          <label className="label" htmlFor="monthly_fee">
            Oylik to'lov (so'm)
          </label>
          <input
            id="monthly_fee"
            name="monthly_fee"
            inputMode="numeric"
            className="input"
            defaultValue={group?.monthly_fee ? String(group.monthly_fee) : ""}
            placeholder="Masalan: 450000"
          />
        </div>
        <div>
          <label className="label" htmlFor="billing_start">
            To'lov qaysi oydan hisoblanadi
          </label>
          <input id="billing_start" name="billing_start" type="month" className="input" defaultValue={group?.billing_start ?? ""} />
          <p className="mt-1 text-xs text-zinc-500">
            Bo'sh qoldirsangiz — joriy oy. Undan oldingi oylar qarz bo'lib chiqmaydi.
          </p>
        </div>
      </div>

      {state?.error && <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{state.error}</p>}
      {state?.ok && <p className="mt-4 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">Saqlandi</p>}

      <div className="mt-5 flex justify-end">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {creating ? <Plus size={16} /> : <Save size={16} />}
          {pending ? "Saqlanmoqda..." : creating ? "Guruhni ochish" : "Saqlash"}
        </button>
      </div>
    </form>
  );
}
