"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Flame,
  Gift,
  GraduationCap,
  Keyboard,
  Send,
  Wallet,
  LayoutGrid,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  Moon,
  Settings,
  Shirt,
  Sparkles,
  Receipt,
  Trophy,
  UserRound,
  Users,
  Sun,
  X,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { logout } from "@/app/login/actions";
import { Mascot } from "./Mascot";
import { Avatar } from "./Avatar";
import { PushToggle } from "./PushToggle";
import type { Role } from "@/lib/db";
import { frameClass, nameClass, type Wear } from "@/lib/wardrobe-items";

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: Record<Role, NavItem[]> = {
  student: [
    { href: "/dashboard", label: "Bosh sahifa", icon: LayoutGrid },
    { href: "/courses", label: "Kurslar", icon: BookOpen },
    { href: "/messages", label: "Xabarlar", icon: MessageCircle },
    { href: "/typing", label: "Tez yozish", icon: Keyboard },
    { href: "/leaderboard", label: "Reyting", icon: Trophy },
    { href: "/shop", label: "Sichqon do'koni", icon: Gift },
    { href: "/wardrobe", label: "Zuko garderobi", icon: Shirt },
    { href: "/profile", label: "Profil", icon: UserRound },
    { href: "/settings", label: "Sozlamalar", icon: Settings },
  ],
  teacher: [
    { href: "/teacher", label: "Guruhlar", icon: GraduationCap },
    { href: "/teacher/students", label: "O'quvchilar", icon: Users },
    { href: "/teacher/leaderboard", label: "Reytinglar", icon: Trophy },
    { href: "/teacher/ai", label: "AI yordamchi", icon: Sparkles },
    { href: "/courses", label: "Kurslar", icon: BookOpen },
    { href: "/teacher/payments", label: "To'lovlar", icon: Wallet },
    { href: "/teacher/expenses", label: "Xarajatlar", icon: Receipt },
    { href: "/teacher/announcements", label: "E'lonlar", icon: Megaphone },
    { href: "/messages", label: "Xabarlar", icon: MessageCircle },
    { href: "/teacher/shop", label: "Sichqon do'koni", icon: Gift },
    { href: "/teacher/telegram", label: "Telegram bot", icon: Send },
    { href: "/settings", label: "Sozlamalar", icon: Settings },
  ],
};

export type SidebarProps = {
  role: Role;
  fullName: string;
  avatar: string;
  wear?: Wear;
  unread?: number;
  stats?: { xp: number; streak: number; level: number; levelName: string; progress: number };
};

/** The most specific nav item matching the path, so /teacher/courses doesn't also light up /teacher. */
function activeHref(items: NavItem[], pathname: string) {
  // The course editor lives inside «Kurslar».
  if (pathname.startsWith("/teacher/courses")) pathname = "/courses";
  return items
    .filter(({ href }) => pathname === href || pathname.startsWith(`${href}/`))
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
}

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <span className={`flex items-center gap-2 ${dark ? "text-[#1d1b4b] dark:text-white" : "text-sidebar-fg"}`}>
      <Mascot pose="head" className="w-10" />
      <span className="font-display text-[22px] font-extrabold lowercase tracking-tight">zuko</span>
    </span>
  );
}

function useTheme() {
  const [dark, setDark] = useState(false);
  useEffect(() => setDark(document.documentElement.classList.contains("dark")), []);
  function set(next: boolean) {
    setDark(next);
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {}
  }
  return [dark, set] as const;
}

/** Two-way switch: ☀ Kunduz | 🌙 Tun, the active one highlighted. */
function ThemeToggle() {
  const [dark, set] = useTheme();
  const option = (isDark: boolean, Icon: LucideIcon, label: string) => (
    <button
      type="button"
      onClick={() => set(isDark)}
      aria-pressed={dark === isDark}
      className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 text-sm font-semibold transition ${
        dark === isDark ? "bg-primary text-white shadow-[0_2px_0_#c2490a]" : "text-sidebar-muted hover:text-sidebar-fg"
      }`}
    >
      <Icon size={15} /> {label}
    </button>
  );
  return (
    <div className="flex gap-1 rounded-xl border border-sidebar-border bg-sidebar-accent p-1">
      {option(false, Sun, "Kunduz")}
      {option(true, Moon, "Tun")}
    </div>
  );
}

/** Compact icon version for the mobile top bar. */
function ThemeIconButton() {
  const [dark, set] = useTheme();
  const Icon = dark ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => set(!dark)}
      className="rounded-lg p-1.5 text-sidebar-fg hover:bg-sidebar-accent"
      aria-label={dark ? "Kunduzgi rejim" : "Tungi rejim"}
    >
      <Icon size={20} />
    </button>
  );
}

function SidebarBody({ role, fullName, avatar, wear, stats, unread = 0 }: SidebarProps) {
  const pathname = usePathname();
  const current = activeHref(NAV[role], pathname);
  return (
    <div className="flex h-full flex-col overflow-y-auto border-r border-sidebar-border bg-sidebar bg-[radial-gradient(20rem_14rem_at_0%_100%,rgb(255_106_19/0.14),transparent_70%)] px-3 py-5 text-sidebar-fg">
      <Link href={role === "teacher" ? "/teacher" : "/dashboard"} className="mb-6 px-3">
        <Logo />
      </Link>

      <nav className="flex flex-col gap-0.5">
        {NAV[role].map(({ href, label, icon: Icon }) => {
          const active = href === current;
          return (
            <Link
              key={href}
              href={href}
              className={`zk-nav flex items-center gap-3 rounded-xl px-3 py-2 text-[15px] font-semibold transition ${
                active
                  ? "bg-primary text-white shadow-[0_3px_0_#c2490a]"
                  : "text-sidebar-fg/85 hover:bg-sidebar-accent"
              }`}
            >
              <Icon size={18} strokeWidth={2} className={active ? "text-white" : "text-sidebar-muted"} />
              <span className="flex-1">{label}</span>
              {href === "/messages" && unread > 0 && (
                <span
                  className={`rounded-full px-2 py-0.5 text-xs font-bold ${
                    active ? "bg-white text-primary-hover" : "bg-primary text-white"
                  }`}
                >
                  {unread}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto space-y-3 pt-4">
        <div>
          <PushToggle />
        </div>
        <ThemeToggle />
        {stats && (
          <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/60 p-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">
                {stats.level}-daraja <span className="font-normal text-sidebar-muted">· {stats.levelName}</span>
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-sidebar-border">
              <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(4, stats.progress * 100)}%` }} />
            </div>
            <div className="mt-3 flex items-center gap-4 text-sm font-semibold">
              <span className={`flex items-center gap-1.5 ${stats.streak > 0 ? "text-primary" : "text-sidebar-muted"}`}>
                <Flame size={16} /> {stats.streak} kun
              </span>
              <span className="flex items-center gap-1.5 text-amber-500">
                <Zap size={16} /> {stats.xp} XP
              </span>
            </div>
          </div>
        )}

        <div className="flex items-center gap-3 px-2 pt-1">
          <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sidebar-accent text-lg ${frameClass(wear)}`}>
            <Avatar value={avatar} />
          </span>
          <div className="min-w-0 flex-1">
            <div className={`truncate text-sm font-semibold ${nameClass(wear)}`}>{fullName}</div>
            <div className="text-xs text-sidebar-muted">{role === "teacher" ? "O'qituvchi" : "O'quvchi"}</div>
          </div>
          <form action={logout}>
            <button
              type="submit"
              title="Chiqish"
              className="rounded-lg p-2 text-rose-500 transition hover:bg-sidebar-accent"
            >
              <LogOut size={18} />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export function Sidebar(props: SidebarProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <>
      <aside className="no-print fixed inset-y-0 left-0 z-30 hidden w-64 lg:block">
        <SidebarBody {...props} />
      </aside>

      <div className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-sidebar-border bg-sidebar px-4 py-3 lg:hidden">
        <Logo />
        <div className="flex items-center gap-2">
          {props.stats && (
            <span className="flex items-center gap-3 text-sm font-semibold">
              <span className={`flex items-center gap-1 ${props.stats.streak > 0 ? "text-primary" : "text-sidebar-muted"}`}>
                <Flame size={15} /> {props.stats.streak}
              </span>
              <span className="flex items-center gap-1 text-amber-500">
                <Zap size={15} /> {props.stats.xp}
              </span>
            </span>
          )}
          <ThemeIconButton />
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="relative rounded-lg p-1.5 text-sidebar-fg hover:bg-sidebar-accent"
            aria-label="Menyu"
          >
            <Menu size={22} />
            {(props.unread ?? 0) > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full bg-primary" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-72 animate-pop">
            <SidebarBody {...props} />
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute right-3 top-5 rounded-lg p-1.5 text-sidebar-muted hover:bg-sidebar-accent"
              aria-label="Yopish"
            >
              <X size={20} />
            </button>
          </div>
        </div>
      )}

      <BottomNav role={props.role} unread={props.unread ?? 0} onMore={() => setOpen(true)} />
    </>
  );
}

/** Phones: the five most used places under the thumb; «Ko'proq» opens the full menu. */
const BOTTOM: Record<Role, { href: string; label: string; icon: LucideIcon; big?: boolean }[]> = {
  student: [
    { href: "/dashboard", label: "Bosh", icon: LayoutGrid },
    { href: "/courses", label: "Kurslar", icon: BookOpen },
    { href: "/wardrobe", label: "Zuko", icon: Shirt, big: true },
    { href: "/shop", label: "Do'kon", icon: Gift },
  ],
  teacher: [
    { href: "/teacher", label: "Guruhlar", icon: GraduationCap },
    { href: "/teacher/students", label: "O'quvchilar", icon: Users },
    { href: "/teacher/payments", label: "To'lovlar", icon: Wallet },
    { href: "/messages", label: "Xabarlar", icon: MessageCircle },
  ],
};

function BottomNav({ role, unread, onMore }: { role: Role; unread: number; onMore: () => void }) {
  const pathname = usePathname();
  const items = BOTTOM[role];
  const current = activeHref(items, pathname);
  return (
    <nav
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-sidebar-border bg-sidebar/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
      aria-label="Asosiy bo'limlar"
    >
      <div className="mx-auto flex max-w-md items-end justify-around px-1">
        {items.map(({ href, label, icon: Icon, big }) => {
          const active = href === current;
          return big ? (
            <Link key={href} href={href} className="-mt-5 flex flex-col items-center gap-0.5 px-2 pb-1.5" aria-current={active ? "page" : undefined}>
              <span
                className={`flex h-14 w-14 items-center justify-center rounded-full border-4 border-page shadow-lg transition ${active ? "bg-primary" : "bg-[#1d1b4b] dark:bg-primary/80"}`}
              >
                <Mascot pose="head" face="happy" interactive={false} animate={false} className="w-10" />
              </span>
              <span className={`text-[11px] font-bold ${active ? "text-primary" : "text-sidebar-muted"}`}>{label}</span>
            </Link>
          ) : (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`relative flex min-w-[56px] flex-col items-center gap-0.5 px-2 pb-1.5 pt-2 text-[11px] font-semibold transition ${active ? "text-primary" : "text-sidebar-muted"}`}
            >
              <Icon size={22} strokeWidth={active ? 2.4 : 2} />
              {label}
              {href === "/messages" && unread > 0 && <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-primary" />}
            </Link>
          );
        })}
        <button
          type="button"
          onClick={onMore}
          className="relative flex min-w-[56px] flex-col items-center gap-0.5 px-2 pb-1.5 pt-2 text-[11px] font-semibold text-sidebar-muted"
        >
          <Menu size={22} />
          Ko'proq
          {role === "student" && unread > 0 && <span className="absolute right-3 top-1.5 h-2 w-2 rounded-full bg-primary" />}
        </button>
      </div>
    </nav>
  );
}
