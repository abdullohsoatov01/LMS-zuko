import type { User } from "@/lib/db";
import type { MascotFace, MascotPose } from "@/lib/mascot";
import { getLevel, liveStreak, todayString } from "@/lib/gamification";
import { getTeacherClasses, unreadCount } from "@/lib/queries";
import { meetsOn } from "@/lib/schedule";
import { LessonNowToast } from "./teacher/LessonNowToast";
import { Mascot, MascotWearProvider } from "./Mascot";
import { getWardrobe } from "@/lib/wardrobe";
import { getPet } from "@/lib/pet";
import type { Wear } from "@/lib/wardrobe-items";
import { Sidebar } from "./Sidebar";

export async function AppShell({ user, children }: { user: User; children: React.ReactNode }) {
  const level = getLevel(user.xp);
  const today = todayString();
  const [unread, todayGroups, wear, pet] = await Promise.all([
    unreadCount(user.id).catch(() => 0),
    // Teachers get a «lesson now» notice for the groups that meet today.
    user.role === "teacher"
      ? getTeacherClasses(user.id)
          .then((cs) =>
            cs
              .filter((c) => c.start_time && meetsOn(c, today))
              .map((c) => ({ id: c.id, name: c.name, start: c.start_time!, duration: c.duration_min ?? 90, room: c.room })),
          )
          .catch(() => [])
      : Promise.resolve([]),
    user.role === "student" ? getWardrobe(user.id).then((w) => w.wear).catch((): Wear => ({})) : Promise.resolve<Wear>({}),
    user.role === "student" ? getPet(user.id).catch(() => null) : Promise.resolve(null),
  ]);
  return (
    <MascotWearProvider wear={{ hat: wear.hat, face: wear.face, neck: wear.neck, body: wear.body, hand: wear.hand, skin: wear.skin, fat: pet?.fat, muscle: pet?.muscle }}>
    <div className="lg:pl-64">
      <Sidebar
        role={user.role}
        fullName={user.full_name}
        avatar={user.avatar}
        wear={wear}
        unread={unread}
        stats={
          user.role === "student"
            ? {
                xp: user.xp,
                streak: liveStreak(user),
                level: level.level,
                levelName: level.name,
                progress: level.progress,
              }
            : undefined
        }
      />
      <main className="mx-auto max-w-6xl px-4 pb-28 pt-5 sm:px-8 sm:pt-8 lg:pb-8">{children}</main>
      {todayGroups.length > 0 && <LessonNowToast groups={todayGroups} date={today} />}
    </div>
    </MascotWearProvider>
  );
}

export function PageHeader({
  title,
  subtitle,
  actions,
  mascot = "proud",
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  /** Zuko's face next to the title; false hides him. */
  mascot?: MascotFace | false;
}) {
  return (
    <div className="no-print mb-6 flex flex-col gap-4 border-b-2 border-dashed border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        {mascot && (
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-hero shadow-[0_3px_0_#ff6a13] sm:h-16 sm:w-16">
            <Mascot pose="head" face={mascot} className="w-11 sm:w-12" />
          </span>
        )}
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-zinc-900 sm:text-[28px]">{title}</h1>
          {subtitle && <p className="mt-1 text-[15px] text-zinc-500">{subtitle}</p>}
        </div>
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

/** The indigo welcome band at the top of a home page, with Zuko on the right. */
export function Hero({
  eyebrow,
  title,
  subtitle,
  actions,
  pose = "sit",
  face = "happy",
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
  pose?: MascotPose;
  face?: MascotFace;
}) {
  return (
    <section className="hero no-print mb-5 flex items-center gap-4 p-6 sm:p-8">
      <div className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full border-[18px] border-white/5" />
      <div className="relative min-w-0 flex-1">
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-[#ffcfa8]">
            {eyebrow}
          </div>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight sm:text-[32px] sm:leading-tight">{title}</h1>
        {subtitle && <p className="mt-2 max-w-xl text-[15px] text-[#fff5eb]/75">{subtitle}</p>}
        {actions && <div className="mt-5 flex flex-wrap gap-2">{actions}</div>}
      </div>
      <Mascot pose={pose} face={face} className="relative -my-4 hidden w-36 shrink-0 sm:block lg:w-44" />
    </section>
  );
}

/** Zuko with a speech bubble: used for empty lists and hints. */
export function EmptyState({
  children,
  action,
  pose = "lie",
  face = "kind",
  className = "",
}: {
  children: React.ReactNode;
  action?: React.ReactNode;
  pose?: MascotPose;
  face?: MascotFace;
  className?: string;
}) {
  return (
    <div className={`card flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left ${className}`}>
      <Mascot pose={pose} face={face} className={pose === "head" ? "w-16" : "w-36"} />
      <div className="flex-1">
        <p className="rounded-2xl rounded-tl-sm bg-primary-soft px-4 py-2.5 text-[15px] text-zinc-800">{children}</p>
        {action && <div className="mt-3">{action}</div>}
      </div>
    </div>
  );
}

export function StatTile({ icon, label, value }: { icon: React.ReactNode; label: string; value: React.ReactNode }) {
  return (
    // Phones: icon on top, so the label and big numbers get the full width of the tile.
    <div className="card zk-tile flex flex-col items-start gap-2 p-3.5 sm:flex-row sm:items-center sm:gap-3 sm:p-4">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-white shadow-[0_3px_0_#c2490a] sm:h-11 sm:w-11">
        {icon}
      </span>
      <div className="w-full min-w-0">
        <div className="eyebrow leading-tight sm:truncate">{label}</div>
        <div className="font-display text-lg font-bold leading-tight text-zinc-900 sm:text-xl">{value}</div>
      </div>
    </div>
  );
}
