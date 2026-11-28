"use client";

import { useState, useTransition } from "react";
import { Check, RotateCcw } from "lucide-react";
import { resetEconomySettings, saveEconomySettings } from "@/app/teacher/economy/actions";
import { DEFAULT_ECONOMY, ECONOMY_LIMITS, type Economy } from "@/lib/economy-defaults";

type Field = { key: keyof Economy; label: string; hint: string; suffix: string; step?: number };

const SECTIONS: { title: string; emoji: string; fields: Field[] }[] = [
  {
    title: "Darsda avtomatik sichqon",
    emoji: "📒",
    fields: [
      { key: "miceComing", label: "Darsga keldi (+)", hint: "Jurnalda + qo'yilishi bilan beriladi", suffix: "🐭" },
      { key: "miceHomework", label: "Uyga vazifa bajardi (✓)", hint: "Jurnalda ✓ qo'yilishi bilan beriladi", suffix: "🐭" },
    ],
  },
  {
    title: "XP → sichqon almashtirish",
    emoji: "⚡",
    fields: [
      { key: "xpPerPack", label: "Necha XP", hint: "O'quvchi shuncha XP beradi…", suffix: "XP" },
      { key: "micePerPack", label: "…va shuncha sichqon oladi", hint: "0 qo'ysangiz almashtirish o'chadi", suffix: "🐭" },
    ],
  },
  {
    title: "Zukoni boqish va zal",
    emoji: "🐱",
    fields: [
      { key: "petFeed", label: "🐭 Sichqon berish", hint: "+1 to'yimlilik", suffix: "🐭" },
      { key: "petFeast", label: "🍗 Katta ziyofat", hint: "+4 to'yimlilik", suffix: "🐭" },
      { key: "petGym", label: "🏋️ Mashq", hint: "1 yog' → +1 kuch", suffix: "🐭" },
      { key: "petGymHard", label: "💪 Og'ir mashq", hint: "2 yog' → +3 kuch", suffix: "🐭" },
    ],
  },
  {
    title: "Byudjet va ogohlantirish",
    emoji: "💵",
    fields: [
      { key: "somPerMouse", label: "1 sichqon qiymati", hint: "Sovg'alar shu kurs bo'yicha hisoblanadi", suffix: "so'm", step: 100 },
      { key: "planPerStudent", label: "Reja: o'quvchiga oyiga", hint: "«Sichqon hisoboti» shu bilan solishtiradi", suffix: "🐭", step: 0.5 },
      { key: "monthlyWarn", label: "Ogohlantirish chegarasi", hint: "O'quvchi oyiga shundan ko'p olsa, sizga xabar keladi", suffix: "🐭" },
    ],
  },
];

const fmt = (n: number) => Math.round(n).toLocaleString("en-US").replace(/,/g, " ");

export function EconomyForm({ initial, lessonsPerMonth, avgFee, avgXp }: { initial: Economy; lessonsPerMonth: number; avgFee: number; avgXp: number }) {
  const [v, setV] = useState<Economy>(initial);
  const [saved, setSaved] = useState<Economy>(initial);
  const [note, setNote] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const dirty = JSON.stringify(v) !== JSON.stringify(saved);

  // Live estimate: a typical student comes to 90% of lessons, does 60% of homework and exchanges half the XP.
  const fromLessons = lessonsPerMonth * (0.9 * v.miceComing + 0.6 * v.miceHomework);
  const fromXp = v.xpPerPack > 0 ? ((avgXp * 0.5) / v.xpPerPack) * v.micePerPack : 0;
  const perStudent = fromLessons + fromXp;
  const som = perStudent * v.somPerMouse;
  const share = avgFee ? (som / avgFee) * 100 : null;
  const tone = perStudent <= v.planPerStudent ? "text-emerald-600" : perStudent <= v.planPerStudent * 1.3 ? "text-amber-600" : "text-rose-600";

  const set = (key: keyof Economy, raw: string) => {
    const n = Number(raw.replace(",", "."));
    setV((x) => ({ ...x, [key]: Number.isFinite(n) ? n : 0 }));
  };

  return (
    <div className="space-y-4">
      <section className="card sticky top-16 z-10 p-4 shadow-lg sm:top-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <div>
            <div className="text-xs font-semibold uppercase text-zinc-500">Oddiy o'quvchi oyiga</div>
            <div className={`font-display text-2xl font-bold ${tone}`}>~{perStudent.toFixed(1)} 🐭</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase text-zinc-500">So'mda</div>
            <div className="font-display text-2xl font-bold text-zinc-900">{fmt(som)}</div>
          </div>
          <div>
            <div className="text-xs font-semibold uppercase text-zinc-500">Daromaddan</div>
            <div className="font-display text-2xl font-bold text-zinc-900">{share === null ? "—" : `${share.toFixed(1)}%`}</div>
          </div>
          <div className="text-xs text-zinc-500">
            Reja: {v.planPerStudent} 🐭 · darsdan {fromLessons.toFixed(1)} + XP'dan {fromXp.toFixed(1)}
          </div>
        </div>
        <p className="mt-2 text-[11px] text-zinc-400">
          Taxmin: oyiga {lessonsPerMonth} dars, 90% davomat, 60% uyga vazifa, XP'ning yarmi almashtiriladi (o'rtacha {fmt(avgXp)} XP/oy).
        </p>
      </section>

      {SECTIONS.map((s) => (
        <section key={s.title} className="card p-4 sm:p-5">
          <h2 className="mb-3 font-semibold text-zinc-900">
            {s.emoji} {s.title}
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {s.fields.map((f) => {
              const [lo, hi] = ECONOMY_LIMITS[f.key];
              const changed = v[f.key] !== DEFAULT_ECONOMY[f.key];
              return (
                <label key={f.key} className="block rounded-xl border border-zinc-200 p-3">
                  <span className="flex items-center justify-between text-sm font-medium text-zinc-800">
                    {f.label}
                    {changed && <span className="text-[11px] font-normal text-zinc-400">standart: {DEFAULT_ECONOMY[f.key]}</span>}
                  </span>
                  <span className="mt-1.5 flex items-center gap-2">
                    <input
                      type="number"
                      inputMode="decimal"
                      min={lo}
                      max={hi}
                      step={f.step ?? 1}
                      value={v[f.key]}
                      onChange={(e) => set(f.key, e.target.value)}
                      className="input h-11 w-full text-lg font-semibold"
                    />
                    <span className="shrink-0 text-sm text-zinc-500">{f.suffix}</span>
                  </span>
                  <span className="mt-1 block text-xs text-zinc-500">{f.hint}</span>
                </label>
              );
            })}
          </div>
          {s.emoji === "⚡" && (
            <p className="mt-2 text-sm text-zinc-600">
              Hozir: <b>{v.xpPerPack} XP = {v.micePerPack} 🐭</b>
              {v.micePerPack > 0 ? ` (1 🐭 = ${Math.round(v.xpPerPack / v.micePerPack)} XP)` : " — almashtirish o'chirilgan"}
            </p>
          )}
        </section>
      ))}

      {note && <p className={`rounded-xl px-4 py-2.5 text-sm font-medium ${note.ok ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"}`}>{note.text}</p>}

      <div className="sticky bottom-24 z-10 flex flex-wrap gap-2 rounded-2xl border border-zinc-200 bg-surface/95 p-3 shadow-lg backdrop-blur lg:bottom-4">
        <button
          type="button"
          disabled={!dirty || pending}
          onClick={() =>
            start(async () => {
              const r = await saveEconomySettings(v);
              if (r.saved) {
                setV(r.saved);
                setSaved(r.saved);
              }
              setNote(r.error ? { ok: false, text: r.error } : { ok: true, text: "Saqlandi ✓ — darhol hamma joyda ishlaydi." });
            })
          }
          className="btn btn-primary flex-1"
        >
          <Check size={16} /> {pending ? "Saqlanmoqda..." : dirty ? "Saqlash" : "Saqlangan"}
        </button>
        <button
          type="button"
          disabled={pending}
          onClick={() => {
            if (!confirm("Hamma qiymatlar standartga qaytarilsinmi?")) return;
            start(async () => {
              const r = await resetEconomySettings();
              if (r.saved) {
                setV(r.saved);
                setSaved(r.saved);
              }
              setNote(r.error ? { ok: false, text: r.error } : { ok: true, text: "Standart qiymatlar tiklandi." });
            });
          }}
          className="btn btn-outline"
        >
          <RotateCcw size={15} /> Standart
        </button>
      </div>
    </div>
  );
}
