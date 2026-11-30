import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, Flame, Zap } from "lucide-react";
import { requireUser } from "@/lib/auth";
import { getCourses } from "@/lib/courses";
import { db, USER_COLUMNS, type User } from "@/lib/db";
import { allBadges, getLevel, liveStreak, todayString } from "@/lib/gamification";
import { monthStandings } from "@/lib/month-star";
import { getPet } from "@/lib/pet";
import { getBadgeIds } from "@/lib/queries";
import { getWardrobe } from "@/lib/wardrobe";
import { ITEMS, frameClass, nameClass } from "@/lib/wardrobe-items";
import { Avatar } from "@/components/Avatar";
import { Mascot } from "@/components/Mascot";

/**
 * A classmate's public page: their Zuko (with everything they bought and how fit he is), badges,
 * XP, mice and streak. No login, phone or other personal data.
 */
export default async function StudentPublicPage({ params }: { params: Promise<{ id: string }> }) {
  const viewer = await requireUser();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  if (viewer.role === "teacher") redirect(`/teacher/students/${id}`);

  const { data } = await db().from("users").select(`${USER_COLUMNS}, mice`).eq("id", id).eq("role", "student").neq("status", "left").maybeSingle();
  const s = data as unknown as (User & { mice: number | null }) | null;
  if (!s) notFound();

  const [{ data: group }, badgeRows, courses, { owned, wear }, pet, standings] = await Promise.all([
    s.class_id ? db().from("classes").select("name").eq("id", s.class_id).maybeSingle() : Promise.resolve({ data: null }),
    getBadgeIds(s.id),
    getCourses(),
    getWardrobe(s.id),
    getPet(s.id),
    s.class_id ? monthStandings(s.class_id, todayString().slice(0, 7)).catch(() => []) : Promise.resolve([]),
  ]);
  const level = getLevel(s.xp);
  const earned = new Set(badgeRows.map((b) => b.badge_id));
  const badges = allBadges(courses);
  const place = standings.findIndex((x) => x.id === s.id);
  const isMe = viewer.id === s.id;
  const first = s.full_name.split(" ")[0];

  return (
    <div className="mx-auto max-w-3xl">
      <Link href="/leaderboard" className="mb-4 inline-flex items-center gap-1.5 text-sm text-zinc-500 hover:text-zinc-900">
        <ArrowLeft size={16} /> Reyting
      </Link>

      <header className="hero relative overflow-hidden p-5 sm:p-6">
        <div className="relative flex items-center gap-4">
          <span className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/15 text-5xl ${frameClass(wear)}`}>
            <Avatar value={s.avatar} />
          </span>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">{group?.name ?? "O'quvchi"}</div>
            <h1 className={`truncate font-display text-2xl font-bold sm:text-3xl ${nameClass(wear)}`}>{s.full_name}</h1>
            <p className="mt-0.5 text-sm text-[#fff5eb]/80">
              {level.level}-daraja · «{level.name}»{place >= 0 && standings[place].points > 0 ? ` · oy poygasida ${place + 1}-o'rin` : ""}
            </p>
          </div>
        </div>
        {isMe && (
          <p className="relative mt-3 rounded-xl bg-white/10 px-3 py-2 text-sm text-[#fff5eb]">Bu sening sahifang — boshqalar seni shunday ko'radi 👀</p>
        )}
      </header>

      <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { icon: <Zap size={18} className="text-amber-500" />, label: "XP", value: s.xp },
          { icon: <span>🐭</span>, label: "Sichqonlar", value: s.mice ?? 0 },
          { icon: <Flame size={18} className="text-primary" />, label: "Seriya", value: `${liveStreak(s)} kun` },
          { icon: <span>🏅</span>, label: "Nishonlar", value: `${earned.size} / ${badges.length}` },
        ].map((t) => (
          <div key={t.label} className="card p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-semibold uppercase text-zinc-500">
              {t.icon} {t.label}
            </div>
            <div className="mt-1 font-display text-xl font-bold text-zinc-900">{t.value}</div>
          </div>
        ))}
      </div>

      <section className="card mt-4 overflow-hidden">
        <div className="grid md:grid-cols-[1fr_1fr]">
          <div className="flex min-h-[240px] items-end justify-center bg-gradient-to-b from-[#fff1e3] to-[#ffe2c6] px-4 pb-5 pt-8 dark:from-[#1f1c45] dark:to-[#13112e]">
            {/* Their Zuko, not the viewer's: the outfit and body are passed explicitly. */}
            <Mascot
              pose="sit"
              face={pet.fat === 0 ? "think" : "proud"}
              wear={{ hat: wear.hat, face: wear.face, neck: wear.neck, body: wear.body, fat: pet.fat, muscle: pet.muscle }}
              className="w-44 sm:w-52"
            />
          </div>
          <div className="space-y-3 p-5">
            <h2 className="font-display text-xl font-bold text-zinc-900">{first}ning Zukosi</h2>
            <div className="flex flex-wrap gap-1.5">
              <span className="badge bg-indigo-50 text-indigo-700">
                {pet.stage.emoji} {pet.stage.name} · {pet.strength} kuch
              </span>
              <span className="badge bg-amber-50 text-amber-700">
                {pet.fatStage.emoji} {pet.fatStage.name}
              </span>
            </div>
            <p className="text-sm text-zinc-600">
              Garderob: <b>{owned.length}</b> / {ITEMS.length} narsa · {pet.meals} marta ovqatlangan, {pet.workouts} marta mashq qilgan
            </p>
            {isMe ? (
              <Link href="/wardrobe" className="btn btn-primary btn-sm">
                🐱 Zukomni kiyintirish
              </Link>
            ) : (
              <p className="text-xs text-zinc-400">Sening Zuko ham shunday bo'lishi mumkin — garderob va zalga kir 😉</p>
            )}
          </div>
        </div>
      </section>

      <section className="card mt-4 p-4 sm:p-5">
        <h2 className="mb-3 font-semibold text-zinc-900">🏅 Nishonlar</h2>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {badges.map((b) => {
            const has = earned.has(b.id);
            return (
              <div key={b.id} title={b.description} className={`rounded-xl border p-2.5 text-center ${has ? "border-amber-200 bg-amber-50 dark:bg-amber-500/10" : "border-zinc-200 opacity-40 grayscale"}`}>
                <div className="text-2xl">{has ? b.emoji : "🔒"}</div>
                <div className="mt-1 text-[11px] font-semibold leading-tight text-zinc-700">{b.name}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
