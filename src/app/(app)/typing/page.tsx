import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { COURSE, LESSONS, PASS_ACCURACY, SECTIONS, isUnlocked, lessonNo, type Lesson } from "@/lib/typing-course";
import { typingProgress } from "@/lib/typing-progress";
import { PageHeader } from "@/components/AppShell";
import { TypingSection } from "@/components/TypingSection";
import { Mascot } from "@/components/Mascot";

/** What the lesson card shows big: its keys, or an icon for practice and speed lessons. */
function cardFace(l: Lesson) {
  if (l.keys && l.keys.length <= 3) return [...l.keys].join(" ");
  if (l.goalWpm) return `${l.goalWpm}`;
  return { shift: "⇧ Aa", text: "Aa.", words: "abc", race: "🏁", sprint: "⏱", bigrams: "sh ch", common: "100", proverbs: "📜", twisters: "🌀", code: "</>", weak: "🎯", digits: "123", punct: "?!", keys: "" }[l.kind];
}

/** Tez yozish: a touch-typing course (lessons) and the free speed test. */
export default async function TypingPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const user = await requireUser();
  if (user.role === "teacher") redirect("/teacher");
  const tab = (await searchParams).tab === "test" ? "test" : "lessons";
  const { stars, best } = await typingProgress(user.id);
  const passed = (id: number) => (stars.get(id) ?? 0) > 0;
  const unlocked = (id: number) => isUnlocked(id, stars);
  const doneCount = LESSONS.filter((l) => passed(l.id)).length;
  const totalStars = [...stars.values()].reduce((n, s) => n + s, 0);
  const nextLesson = COURSE.find((l) => !passed(l.id) && unlocked(l.id));
  const topSpeed = Math.max(0, ...best.values());

  return (
    <>
      <PageHeader
        title="Tez yozish"
        mascot="cool"
        subtitle="O'n barmoq bilan, qaramasdan yoz."
      />

      <div className="mb-5 inline-flex rounded-xl border border-zinc-200 bg-surface p-1">
        {[
          { id: "lessons", label: "📚 Darslar" },
          { id: "test", label: "⏱ Tezlik testi" },
        ].map((t) => (
          <Link
            key={t.id}
            href={t.id === "test" ? "/typing?tab=test" : "/typing"}
            className={`rounded-lg px-4 py-2 text-[15px] font-semibold transition ${
              tab === t.id ? "bg-primary text-white shadow-[0_2px_0_#c2490a]" : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tab === "test" ? (
        <TypingSection user={user} />
      ) : (
        <div className="space-y-5">
          {/* Progress + continue */}
          <section className="hero flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <div className="mb-1 text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">O'n barmoq kursi</div>
              <h2 className="font-display text-2xl font-bold">
                {doneCount} / {LESSONS.length} dars · ⭐ {totalStars}
              </h2>
              <div className="mt-3 h-2.5 max-w-md overflow-hidden rounded-full bg-white/15">
                <div className="h-full rounded-full bg-gradient-to-r from-[#ffad73] to-primary" style={{ width: `${(doneCount / LESSONS.length) * 100}%` }} />
              </div>
              <p className="mt-3 max-w-xl text-sm text-[#fff5eb]/75">
                {PASS_ACCURACY}% aniqlik → keyingi dars · +10 XP{topSpeed > 0 && <> · 🏆 rekord: <b>{topSpeed} WPM</b></>}
              </p>
              {nextLesson && (
                <Link href={`/typing/lesson/${nextLesson.id}`} className="btn btn-primary btn-lg mt-4">
                  {doneCount === 0 ? "Birinchi darsni boshlash" : `Davom etish: ${lessonNo(nextLesson.id)}-dars`}
                </Link>
              )}
            </div>
            <Mascot pose={doneCount === LESSONS.length ? "dance" : "sit"} face="happy" className="hidden w-32 shrink-0 sm:block" />
          </section>

          {SECTIONS.map((sec) => (
            <section key={sec.title}>
              <h3 className="mb-2 text-lg font-semibold text-zinc-900">{sec.title}</h3>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 xl:grid-cols-8">
                {sec.ids.map((id) => LESSONS.find((l) => l.id === id)!).map((l) => {
                  const open = unlocked(l.id);
                  const s = stars.get(l.id) ?? 0;
                  const isNext = nextLesson?.id === l.id;
                  const body = (
                    <>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-zinc-400">{lessonNo(l.id)}-dars</span>
                        {!open && <Lock size={14} className="text-zinc-400" />}
                      </div>
                      <div className="mt-2 font-mono text-2xl font-bold uppercase text-zinc-900">
                        {cardFace(l)}
                        {l.goalWpm && <span className="ml-1 text-xs font-bold normal-case text-zinc-400">WPM</span>}
                      </div>
                      <div className="mt-1 line-clamp-2 text-xs text-zinc-500">{l.title}</div>
                      {(best.get(l.id) ?? 0) > 0 && <div className="mt-1 text-[11px] font-semibold text-emerald-600">⚡ {best.get(l.id)} WPM</div>}
                      <div className="mt-2 text-sm">
                        {[1, 2, 3].map((n) => (
                          <span key={n} className={n <= s ? "" : "opacity-20 grayscale"}>
                            ⭐
                          </span>
                        ))}
                      </div>
                    </>
                  );
                  return open ? (
                    <Link
                      key={l.id}
                      href={`/typing/lesson/${l.id}`}
                      className={`card card-hover p-4 ${isNext ? "ring-2 ring-primary" : ""} ${s > 0 ? "bg-emerald-50/40" : ""}`}
                    >
                      {body}
                    </Link>
                  ) : (
                    <div key={l.id} className="card cursor-not-allowed p-4 opacity-50" title="Avvalgi darsdan o'ting">
                      {body}
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
