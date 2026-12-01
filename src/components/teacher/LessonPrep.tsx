"use client";

import { useEffect, useState, useTransition } from "react";
import { BookOpen, CheckCircle2, ChevronDown, Lightbulb, ListChecks, Presentation, RefreshCw, Sparkles, Timer, TriangleAlert } from "lucide-react";
import type { LessonPrep as Prep, PrepTarget } from "@/lib/lesson-prep";
import type { LessonKit } from "@/lib/lesson-kit-rules";
import { getLessonKit, getLessonPrep } from "@/app/teacher/lesson-prep-actions";
import { Mascot } from "@/components/Mascot";

const WEEKDAY = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];

function dayLabel(t: PrepTarget) {
  if (t.isToday) return "Bugun";
  const d = new Date(`${t.date}T00:00:00`);
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return d.toDateString() === tomorrow.toDateString() ? "Ertaga" : WEEKDAY[d.getDay()];
}

/** «Darsga tayyorgarlik» on the teacher's home page: one AI brief per upcoming group lesson. */
export function LessonPrepPanel({ targets }: { targets: PrepTarget[] }) {
  if (targets.length === 0) return null;
  return (
    <section className="mt-4 space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles size={18} className="text-primary" />
        <h2 className="text-lg font-semibold text-zinc-900">Darsga tayyorgarlik</h2>
        <span className="badge badge-blue">AI · metodika asosida</span>
      </div>
      {targets.map((t, i) => (
        <PrepCard key={t.classId} target={t} startOpen={i === 0} />
      ))}
    </section>
  );
}

function PrepCard({ target, startOpen }: { target: PrepTarget; startOpen: boolean }) {
  const [open, setOpen] = useState(startOpen);
  const [lessonId, setLessonId] = useState(target.lessonId);
  const [prep, setPrep] = useState<Prep | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const lesson = target.options.find((o) => o.id === lessonId)!;
  const doneKey = `prep-done:${target.classId}:${lessonId}:${target.date}`;
  const [done, setDone] = useState<number[]>([]);

  function load(refresh = false) {
    setError(null);
    start(async () => {
      const r = await getLessonPrep(target.classId, lessonId, refresh);
      if (r.prep) setPrep(r.prep);
      else setError(r.error ?? "Xato");
    });
  }

  // Loads (from the cache, or by asking the AI) as soon as the card is open.
  useEffect(() => {
    if (open) load();
    try {
      setDone(JSON.parse(localStorage.getItem(doneKey) ?? "[]"));
    } catch {
      setDone([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, lessonId]);

  function toggle(i: number) {
    const next = done.includes(i) ? done.filter((x) => x !== i) : [...done, i];
    setDone(next);
    try {
      localStorage.setItem(doneKey, JSON.stringify(next));
    } catch {}
  }

  const total = prep?.checklist.length ?? 0;
  const ready = total > 0 && done.length >= total;

  return (
    <div className={`card overflow-hidden ${ready ? "border-emerald-300" : ""}`}>
      <button type="button" onClick={() => setOpen((o) => !o)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-zinc-50 sm:px-5">
        <span className={`flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-[11px] font-bold leading-tight ${target.isToday ? "bg-primary text-white" : "bg-primary-soft text-primary-text"}`}>
          {dayLabel(target).slice(0, 5)}
          <span className="font-mono text-[12px]">{target.start ?? ""}</span>
        </span>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-zinc-900">
            {target.group} · {lesson.no}. {lesson.title}
          </div>
          <div className="truncate text-sm text-zinc-500">
            {target.students} ta o'quvchi{target.room ? ` · ${target.room}` : ""}
            {total > 0 && ` · tayyorgarlik ${done.length}/${total}`}
          </div>
        </div>
        {ready && <CheckCircle2 size={20} className="shrink-0 text-emerald-500" />}
        <ChevronDown size={18} className={`shrink-0 text-zinc-400 transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="border-t border-zinc-200 px-4 py-4 sm:px-5">
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <select value={lessonId} onChange={(e) => { setPrep(null); setLessonId(e.target.value); }} className="input w-auto max-w-full flex-1 sm:flex-none" aria-label="Mavzu">
              {target.options.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.no}. {o.title}
                  {o.id === target.lessonId ? " (navbatdagi)" : ""}
                </option>
              ))}
            </select>
            {prep && (
              <button type="button" onClick={() => load(true)} disabled={pending} className="btn btn-outline btn-sm">
                <RefreshCw size={14} className={pending ? "animate-spin" : ""} /> Qayta yaratish
              </button>
            )}
          </div>

          {pending && !prep && (
            <div className="flex items-center gap-3 rounded-2xl bg-primary-soft px-4 py-4">
              <Mascot pose="head" face="think" className="w-12" />
              <div>
                <div className="font-semibold text-zinc-900">Qorinvoy metodikani o'qiyapti…</div>
                <div className="text-sm text-zinc-600">Bugungi mavzu, o'tgan dars natijalari va dars rejasidan qisqa ro'yxat tuzyapman (10–20 soniya).</div>
              </div>
            </div>
          )}
          {error && <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-medium text-rose-600">{error}</p>}

          {prep && (
            <div className={`grid gap-4 lg:grid-cols-2 ${pending ? "opacity-60" : ""}`}>
              <div className="space-y-4">
                <div className="rounded-2xl bg-hero p-4 text-white">
                  <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">🎯 Dars maqsadi</div>
                  <p className="mt-1 text-[15px] leading-snug">{prep.goal}</p>
                  {prep.hook && (
                    <p className="mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm">
                      <b>Boshlash uchun:</b> {prep.hook}
                    </p>
                  )}
                </div>

                <div>
                  <h3 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
                    <ListChecks size={18} className="text-primary" /> Darsdan oldin tayyorlang
                  </h3>
                  <ul className="space-y-1.5">
                    {prep.checklist.map((item, i) => (
                      <li key={i}>
                        <label className={`flex cursor-pointer items-start gap-3 rounded-xl border px-3 py-2.5 text-[15px] transition ${done.includes(i) ? "border-emerald-200 bg-emerald-50 text-zinc-500 line-through" : "border-zinc-200 hover:bg-zinc-50"}`}>
                          <input type="checkbox" checked={done.includes(i)} onChange={() => toggle(i)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#ff6a13]" />
                          <span>{item}</span>
                        </label>
                      </li>
                    ))}
                  </ul>
                  {ready && <p className="mt-2 text-sm font-semibold text-emerald-600">✅ Hammasi tayyor — omad! Qorinvoy siz bilan 🐾</p>}
                </div>

                {prep.watch.length > 0 && (
                  <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <h3 className="mb-1.5 flex items-center gap-2 font-semibold text-amber-900">
                      <TriangleAlert size={16} /> O'quvchilar qayerda adashadi
                    </h3>
                    <ul className="list-disc space-y-1 pl-5 text-sm text-amber-900/90">
                      {prep.watch.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <h3 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
                    <Lightbulb size={18} className="text-primary" /> Nimani va qanday tushuntirish
                  </h3>
                  <ol className="space-y-2">
                    {prep.explain.map((e, i) => (
                      <li key={i} className="rounded-xl border border-zinc-200 p-3">
                        <div className="font-semibold text-zinc-900">
                          {i + 1}. {e.point}
                        </div>
                        {e.how && <div className="mt-1 text-sm text-zinc-600">💡 {e.how}</div>}
                      </li>
                    ))}
                  </ol>
                </div>

                {prep.plan.length > 0 && (
                  <div>
                    <h3 className="mb-2 flex items-center gap-2 font-semibold text-zinc-900">
                      <Timer size={18} className="text-primary" /> 50 daqiqalik reja
                    </h3>
                    <ol className="relative space-y-2 border-l-2 border-dashed border-zinc-200 pl-4">
                      {prep.plan.map((p, i) => (
                        <li key={i} className="relative">
                          <span className="absolute -left-[23px] top-1 h-3 w-3 rounded-full bg-primary ring-4 ring-surface" />
                          <div className="text-sm">
                            <b className="text-zinc-900">
                              {p.step} {p.min && <span className="font-mono text-primary-text">· {p.min}</span>}
                            </b>
                            <div className="text-zinc-600">{p.doing}</div>
                          </div>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {prep.exit && (
                  <p className="rounded-xl bg-primary-soft px-3 py-2.5 text-sm text-zinc-800">
                    🎟️ <b>Chiqish chiptasi:</b> {prep.exit}
                  </p>
                )}
              </div>
            </div>
          )}

          {prep && <KitSection courseId={target.courseId} lessonId={lessonId} />}
        </div>
      )}
    </div>
  );
}

const KIND_ICON: Record<string, string> = { cover: "🎬", hook: "🤔", concept: "💡", compare: "⚖️", steps: "🪜", example: "🧪", task: "✍️", quiz: "❓", win: "🏆" };

/** «Mavzuni chuqur bilish» (what the topic really is and how it works) and, at the end, the AI's ready presentation. */
function KitSection({ courseId, lessonId }: { courseId: string; lessonId: string }) {
  const [kit, setKit] = useState<LessonKit | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);
  const [making, startMaking] = useTransition();

  useEffect(() => {
    let alive = true;
    setKit(undefined);
    getLessonKit(courseId, lessonId).then((r) => alive && setKit(r.kit ?? null)).catch(() => alive && setKit(null));
    return () => {
      alive = false;
    };
  }, [courseId, lessonId]);

  function make() {
    setError(null);
    startMaking(async () => {
      const r = await getLessonKit(courseId, lessonId, true);
      if (r.kit) setKit(r.kit);
      else setError(r.error ?? "Xato");
    });
  }

  if (kit === undefined) return <div className="mt-6 h-24 animate-pulse rounded-2xl bg-zinc-100" />;
  const presentHref = `/present/${courseId}/${lessonId}`;

  if (!kit)
    return (
      <div className="mt-6 flex flex-col items-start gap-3 rounded-2xl border border-dashed border-zinc-300 p-4 sm:flex-row sm:items-center">
        <Mascot pose="head" face="think" className="w-12 shrink-0" />
        <div className="flex-1 text-sm text-zinc-600">
          <b className="text-zinc-900">Mavzuni chuqur tushuntirish va taqdimot</b> hali tayyor emas. Tuzib beraymi?
        </div>
        <button type="button" onClick={make} disabled={making} className="btn btn-primary btn-sm">
          <Sparkles size={14} className={making ? "animate-spin" : ""} /> {making ? "Tuzyapman… (≈1 daqiqa)" : "Ha, tuz"}
        </button>
        {error && <p className="text-sm text-rose-600">{error}</p>}
      </div>
    );

  const k = kit.knowledge;
  return (
    <div className="mt-6 space-y-5 border-t border-zinc-200 pt-5">
      <div>
        <h3 className="flex items-center gap-2 text-lg font-semibold text-zinc-900">
          <BookOpen size={19} className="text-primary" /> Mavzuni chuqur bilish
        </h3>
        <p className="mt-2 rounded-2xl bg-primary-soft px-4 py-3 text-[15px] leading-relaxed text-zinc-800">{k.essence}</p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <div>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Tushunchalar — aslida nima va qanday ishlaydi</h4>
          <div className="space-y-2">
            {k.concepts.map((c, i) => (
              <details key={i} className="group rounded-xl border border-zinc-200 open:bg-zinc-50/60" open={i === 0}>
                <summary className="flex cursor-pointer list-none items-start gap-2 px-3 py-2.5">
                  <ChevronDown size={16} className="mt-0.5 shrink-0 text-zinc-400 transition group-open:rotate-180" />
                  <span>
                    <b className="text-zinc-900">{c.term}</b>
                    <span className="text-zinc-600"> — {c.what}</span>
                  </span>
                </summary>
                <div className="space-y-1.5 px-3 pb-3 pl-9 text-sm">
                  {c.how && (
                    <p className="text-zinc-700">
                      <b>⚙️ Qanday ishlaydi:</b> {c.how}
                    </p>
                  )}
                  {c.example && (
                    <p className="rounded-lg bg-white px-2.5 py-1.5 font-mono text-[13px] text-zinc-800 ring-1 ring-zinc-200">💡 {c.example}</p>
                  )}
                </div>
              </details>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
            <h4 className="mb-2 font-semibold text-emerald-900">🎯 Dars oxirida o'quvchi qila oladi</h4>
            <ul className="space-y-1.5 text-sm text-emerald-900">
              {k.mustTeach.map((m, i) => (
                <li key={i} className="flex gap-2">
                  <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-500" /> {m}
                </li>
              ))}
            </ul>
          </div>
          {k.myths.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">Noto'g'ri tasavvurlar</h4>
              <div className="space-y-2">
                {k.myths.map((m, i) => (
                  <div key={i} className="rounded-xl border border-zinc-200 px-3 py-2 text-sm">
                    <div className="text-rose-600 line-through decoration-rose-300">❌ {m.myth}</div>
                    <div className="mt-0.5 text-zinc-800">✅ {m.truth}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {k.faq.length > 0 && (
        <div>
          <h4 className="mb-2 text-sm font-semibold uppercase tracking-wide text-zinc-500">🙋 O'quvchilar so'raydi — siz javob berasiz</h4>
          <div className="grid gap-2 md:grid-cols-2">
            {k.faq.map((f, i) => (
              <details key={i} className="group rounded-xl border border-zinc-200 px-3 py-2.5">
                <summary className="flex cursor-pointer list-none items-start gap-2 text-sm font-semibold text-zinc-900">
                  <ChevronDown size={16} className="mt-0.5 shrink-0 text-zinc-400 transition group-open:rotate-180" /> {f.q}
                </summary>
                <p className="mt-1.5 pl-6 text-sm text-zinc-700">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      )}

      {k.realLife.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-sm font-semibold text-zinc-500">🌍 Hayotda:</span>
          {k.realLife.map((r, i) => (
            <span key={i} className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700">
              {r}
            </span>
          ))}
        </div>
      )}

      {/* The AI offers the presentation at the end */}
      <div className="overflow-hidden rounded-2xl bg-hero text-white">
        <div className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <Mascot pose="head" face="happy" className="w-14 shrink-0" />
          <div className="flex-1">
            <div className="font-display text-lg font-bold">Darsga taqdimot ham tayyorladim 🎬</div>
            <div className="text-sm text-white/70">
              {kit.slides.length} ta slayd · har birida nima deyishingiz yozilgan · test savollari bosganda ochiladi
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <a href={presentHref} target="_blank" rel="noreferrer" className="btn btn-primary">
              <Presentation size={16} /> Taqdimotni ochish
            </a>
            <button type="button" onClick={make} disabled={making} className="btn btn-sm border border-white/20 bg-white/10 text-white hover:bg-white/20" title="AI qaytadan tuzsin">
              <RefreshCw size={14} className={making ? "animate-spin" : ""} /> {making ? "Tuzyapman…" : "Qayta"}
            </button>
          </div>
        </div>
        <div className="flex gap-1.5 overflow-x-auto border-t border-white/10 px-4 py-3 sm:px-5">
          {kit.slides.map((s, i) => (
            <a
              key={i}
              href={presentHref}
              target="_blank"
              rel="noreferrer"
              className="flex w-28 shrink-0 flex-col gap-1 rounded-lg bg-white/5 p-2 text-[11px] leading-tight text-white/75 ring-1 ring-white/10 transition hover:bg-white/10"
            >
              <span className="text-base">{s.emoji ?? KIND_ICON[s.kind]}</span>
              <span className="line-clamp-2">{s.title}</span>
            </a>
          ))}
        </div>
        {error && <p className="px-5 pb-3 text-sm text-rose-300">{error}</p>}
      </div>
    </div>
  );
}
