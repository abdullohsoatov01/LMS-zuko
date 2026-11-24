"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";

export type TodayGroup = { id: string; name: string; start: string; duration: number; room: string | null };

const SOON_MIN = 15;

/** Minutes since midnight in the school's time zone, whatever the device's own zone is. */
function nowMinutes() {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Tashkent",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
  return get("hour") * 60 + get("minute");
}

function toMinutes(hhmm: string) {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
}

function fmt(min: number) {
  return `${String(Math.floor(min / 60) % 24).padStart(2, "0")}:${String(min % 60).padStart(2, "0")}`;
}

/**
 * The «lesson now» notice on teacher pages: when one of today's groups is in class (or starts
 * within 15 minutes) a card pops up with a button straight to that group's lesson page.
 */
export function LessonNowToast({ groups, date }: { groups: TodayGroup[]; date: string }) {
  const pathname = usePathname();
  const [now, setNow] = useState<number | null>(null);
  const [dismissed, setDismissed] = useState<string[]>([]);

  useEffect(() => {
    setNow(nowMinutes());
    try {
      setDismissed(JSON.parse(sessionStorage.getItem(`lesson-toast:${date}`) ?? "[]"));
    } catch {}
    const id = setInterval(() => setNow(nowMinutes()), 30_000);
    return () => clearInterval(id);
  }, [date]);

  const current =
    now === null
      ? null
      : groups
          .map((g) => {
            const start = toMinutes(g.start);
            const end = start + g.duration;
            const state = now >= start && now <= end ? "live" : start - now > 0 && start - now <= SOON_MIN ? "soon" : null;
            return state ? { ...g, state, startMin: start, endMin: end } : null;
          })
          .find((g) => g && !dismissed.includes(g.id) && !pathname.startsWith(`/teacher/groups/${g.id}`)) ?? null;

  // A system notification too, once per group and day (only if the teacher allowed notifications).
  useEffect(() => {
    if (!current || typeof Notification === "undefined" || Notification.permission !== "granted") return;
    const key = `lesson-notified:${date}:${current.id}`;
    try {
      if (localStorage.getItem(key)) return;
      localStorage.setItem(key, "1");
    } catch {}
    const n = new Notification(current.state === "live" ? `Hozir dars: ${current.name}` : `Tez orada dars: ${current.name}`, {
      body: `${fmt(current.startMin)}–${fmt(current.endMin)}${current.room ? ` · ${current.room}` : ""}. Bosing — guruh ochiladi.`,
      icon: "/icon-192.png",
    });
    n.onclick = () => {
      window.focus();
      window.location.href = `/teacher/groups/${current.id}`;
    };
  }, [current, date]);

  if (!current) return null;

  function dismiss() {
    const next = [...dismissed, current!.id];
    setDismissed(next);
    try {
      sessionStorage.setItem(`lesson-toast:${date}`, JSON.stringify(next));
    } catch {}
  }

  return (
    <div className="no-print fixed inset-x-3 bottom-24 z-40 sm:inset-x-auto lg:bottom-5 sm:right-5 sm:w-[380px]">
      <div className="card animate-pop flex items-start gap-3 border-primary/40 p-4 shadow-2xl">
        <span className="flex h-11 w-11 shrink-0 animate-pulse items-center justify-center rounded-xl bg-primary text-white">
          <BellRing size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-xs font-bold uppercase tracking-wide text-primary-text">
            {current.state === "live" ? "Hozir dars ketyapti" : `${current.startMin - now!} daqiqadan keyin dars`}
          </div>
          <div className="truncate text-[15px] font-semibold text-zinc-900">{current.name}</div>
          <div className="text-sm text-zinc-500">
            {fmt(current.startMin)}–{fmt(current.endMin)}
            {current.room ? ` · ${current.room}` : ""}
          </div>
          <Link href={`/teacher/groups/${current.id}`} onClick={dismiss} className="btn btn-primary btn-sm mt-3 w-full">
            Guruhni ochish — davomat
          </Link>
        </div>
        <button type="button" onClick={dismiss} className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100" aria-label="Yopish">
          <X size={16} />
        </button>
      </div>
    </div>
  );
}
