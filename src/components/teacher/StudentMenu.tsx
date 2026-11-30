"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import {
  ArrowRightLeft,
  Check,
  KeyRound,
  Link2,
  LogOut,
  MoreVertical,
  RefreshCw,
  Send,
  Snowflake,
  Sun,
  Trash2,
  Undo2,
} from "lucide-react";
import {
  deleteStudent,
  getBotLink,
  toggleTestStudent,
  giveXp,
  resetStudentAvatar,
  getParentLink,
  giveMice,
  markStudentLeft,
  moveStudent,
  renewParentLink,
  resetStudentPassword,
  returnStudent,
  setStudentFrozen,
} from "@/app/teacher/actions";
import type { StudentStatus } from "@/lib/db";

type Group = { id: string; name: string };

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    window.prompt("Nusxalang:", text);
  }
}

/** The "⋮" menu of a student row: mice, move, freeze, archive, parent links, password, delete. */
export function StudentMenu({
  student,
  classId,
  groups,
  onMice,
}: {
  student: { id: string; full_name: string; status: StudentStatus };
  classId: string;
  groups: Group[];
  /** Called with the new mice total after giving or taking mice. */
  onMice?: (total: number | null) => void;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  // The table scrolls sideways, so the menu is positioned against the viewport instead of the cell.
  const [pos, setPos] = useState<{ top: number; right: number }>({ top: 0, right: 0 });
  const [mode, setMode] = useState<"menu" | "move">("menu");
  const [note, setNote] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const others = groups.filter((g) => g.id !== classId);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      const t = e.target as Node;
      if (ref.current?.contains(t) || menuRef.current?.contains(t)) return;
      setOpen(false);
    };
    // Scrolling the page moves the button away, so close; scrolling inside the menu itself is fine.
    const hide = (e: Event) => {
      if (menuRef.current && e.target instanceof Node && menuRef.current.contains(e.target)) return;
      setOpen(false);
    };
    document.addEventListener("mousedown", close);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", hide);
    return () => {
      document.removeEventListener("mousedown", close);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", hide);
    };
  }, [open]);

  function run(fn: () => Promise<unknown>, done?: string) {
    startTransition(async () => {
      await fn();
      setNote(done ?? null);
      if (!done) setOpen(false);
    });
  }

  function askReason(question: string) {
    const reason = window.prompt(question, "");
    return reason === null ? null : reason.trim();
  }

  const item = "flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-zinc-700 hover:bg-zinc-100";

  return (
    <div ref={ref} className="relative flex justify-end">
      <button
        type="button"
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          const top = r.bottom + 4 + 380 > window.innerHeight ? Math.max(8, r.top - 384) : r.bottom + 4;
          setPos({ top, right: Math.max(8, window.innerWidth - r.right) });
          setOpen((o) => !o);
          setMode("menu");
          setNote(null);
        }}
        className="btn btn-ghost btn-sm px-2"
        aria-label="Amallar"
        disabled={pending}
      >
        <MoreVertical size={16} />
      </button>

      {/* Rendered into <body>: a transformed ancestor (the page's entrance animation) would otherwise
          make `fixed` relative to itself and push the menu far from the button. */}
      {open &&
        createPortal(
        <div
          ref={menuRef}
          style={{ top: pos.top, right: pos.right }}
          className="fixed z-50 max-h-[420px] w-64 overflow-y-auto rounded-xl border border-zinc-200 bg-surface p-1.5 shadow-xl"
        >
          {note && (
            <p className="mb-1 flex items-center gap-1.5 rounded-md bg-emerald-50 px-3 py-2 text-xs font-medium text-emerald-700">
              <Check size={14} /> {note}
            </p>
          )}

          {mode === "move" ? (
            <div className="p-1.5">
              <p className="mb-2 text-xs font-medium text-zinc-500">Qaysi guruhga o'tkazamiz?</p>
              {others.length === 0 ? (
                <p className="text-sm text-zinc-500">Boshqa guruh yo'q.</p>
              ) : (
                others.map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    className={item}
                    disabled={pending}
                    onClick={() => {
                      const reason = askReason(`${student.full_name} → ${g.name}. Sababi (ixtiyoriy):`);
                      if (reason === null) return;
                      run(() =>
                        student.status === "left" ? returnStudent(student.id, g.id) : moveStudent(student.id, g.id, reason),
                      );
                    }}
                  >
                    <ArrowRightLeft size={15} /> {g.name}
                  </button>
                ))
              )}
              <button type="button" className={`${item} mt-1 text-zinc-500`} onClick={() => setMode("menu")}>
                ← Orqaga
              </button>
            </div>
          ) : student.status === "left" ? (
            <>
              <button type="button" className={item} disabled={pending} onClick={() => run(() => returnStudent(student.id, classId))}>
                <Undo2 size={15} /> Shu guruhga qaytarish
              </button>
              {others.length > 0 && (
                <button type="button" className={item} onClick={() => setMode("move")}>
                  <ArrowRightLeft size={15} /> Boshqa guruhga qaytarish
                </button>
              )}
              <DeleteItem student={student} className={item} run={run} />
            </>
          ) : (
            <>
              {(
                [
                  [1, "🐭 Sichqon berish"],
                  [-1, "🙀 Sichqon olib qo'yish"],
                ] as const
              ).map(([sign, label]) => (
                <button
                  key={sign}
                  type="button"
                  className={`${item} font-semibold ${sign > 0 ? "text-emerald-700" : "text-rose-600"}`}
                  disabled={pending}
                  onClick={() => {
                    const raw = window.prompt(`${student.full_name}: nechta sichqon ${sign > 0 ? "beramiz" : "olamiz"}?`, "1");
                    if (raw === null) return;
                    const n = Math.abs(Math.round(Number(raw)));
                    if (!n) return;
                    const reason = askReason(sign > 0 ? "Nima uchun? (masalan: faol qatnashdi)" : "Nima uchun? (masalan: darsga xalaqit berdi)");
                    if (reason === null) return;
                    startTransition(async () => {
                      const r = await giveMice(student.id, sign * n, reason);
                      setNote(r.error ?? `${sign > 0 ? "+" : "−"}${n} 🐭 · jami ${r.mice} 🐭`);
                      onMice?.(r.mice ?? null);
                    });
                  }}
                >
                  {label}
                </button>
              ))}
              {(
                [
                  [1, "⚡ XP qo'shish"],
                  [-1, "➖ XP ayirish"],
                ] as const
              ).map(([sign, label]) => (
                <button
                  key={`xp${sign}`}
                  type="button"
                  className={`${item} font-semibold ${sign > 0 ? "text-amber-700" : "text-zinc-600"}`}
                  disabled={pending}
                  onClick={() => {
                    const raw = window.prompt(`${student.full_name}: necha XP ${sign > 0 ? "qo'shamiz" : "ayiramiz"}?`, sign > 0 ? "20" : "10");
                    if (raw === null) return;
                    const n = Math.abs(Math.round(Number(raw)));
                    if (!n) return;
                    const reason = askReason(sign > 0 ? "Nima uchun? (masalan: loyihasi zo'r chiqdi)" : "Nima uchun? (ixtiyoriy)");
                    if (reason === null) return;
                    startTransition(async () => {
                      const r = await giveXp(student.id, sign * n, reason);
                      setNote(r.error ?? `${sign > 0 ? "+" : "−"}${n} XP · jami ${r.xp} XP`);
                      router.refresh();
                    });
                  }}
                >
                  {label}
                </button>
              ))}
              <a href={`/teacher/students/${student.id}?edit=1`} className={item}>
                <span className="w-[15px] text-center">✏️</span> Ma'lumotlarini tahrirlash
              </a>
              <div className="my-1 border-t border-zinc-100" />
              {others.length > 0 && (
                <button type="button" className={item} onClick={() => setMode("move")}>
                  <ArrowRightLeft size={15} /> Boshqa guruhga o'tkazish
                </button>
              )}
              {student.status === "frozen" ? (
                <button type="button" className={item} disabled={pending} onClick={() => run(() => setStudentFrozen(student.id, false))}>
                  <Sun size={15} /> Muzlatishdan chiqarish
                </button>
              ) : (
                <button
                  type="button"
                  className={item}
                  disabled={pending}
                  onClick={() => {
                    const reason = askReason(`${student.full_name} muzlatilsinmi? Sababi (ixtiyoriy):`);
                    if (reason !== null) run(() => setStudentFrozen(student.id, true, reason));
                  }}
                >
                  <Snowflake size={15} /> Muzlatish
                </button>
              )}
              <button
                type="button"
                className={item}
                disabled={pending}
                onClick={() => {
                  const reason = askReason(`${student.full_name} chiqib ketdimi? U arxivga o'tadi va kira olmaydi. Sababi:`);
                  if (reason !== null) run(() => markStudentLeft(student.id, reason));
                }}
              >
                <LogOut size={15} /> Chiqib ketdi (arxiv)
              </button>
              <div className="my-1 border-t border-zinc-100" />
              <button
                type="button"
                className={`${item} font-semibold text-sky-700`}
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const r = await getBotLink(student.id);
                    if (r.url) await copyText(r.url);
                    setNote(
                      r.error ??
                        `Telegram havolasi nusxalandi — ota-onaga yuboring.${r.linked ? ` (Hozir ${r.linked} ta chat ulangan)` : ""}`,
                    );
                  })
                }
              >
                <Send size={15} /> Telegram bot havolasi
              </button>
              <button
                type="button"
                className={item}
                disabled={pending}
                onClick={() =>
                  run(async () => {
                    const path = await getParentLink(student.id);
                    await copyText(`${window.location.origin}${path}`);
                  }, "Ota-ona havolasi nusxalandi")
                }
              >
                <Link2 size={15} /> Ota-ona kabineti havolasi
              </button>
              <button
                type="button"
                className={item}
                disabled={pending}
                onClick={() =>
                  startTransition(async () => {
                    const r = await toggleTestStudent(student.id);
                    setNote(r.test ? "🧪 Sinov o'quvchi: sichqon hisobotida hisobga olinmaydi" : "Endi oddiy o'quvchi — hisobotda hisoblanadi");
                  })
                }
              >
                <span className="w-[15px] text-center">🧪</span> Sinov o'quvchi (yoq/o'chir)
              </button>
              <button
                type="button"
                className={item}
                disabled={pending}
                onClick={() => {
                  if (!confirm("O'quvchining rasmi olib tashlanib, oddiy emoji qo'yilsinmi?")) return;
                  run(() => resetStudentAvatar(student.id), "Rasm olib tashlandi");
                }}
              >
                <span className="w-[15px] text-center">🖼️</span> Rasmini olib tashlash
              </button>
              <button
                type="button"
                className={item}
                disabled={pending}
                onClick={() => {
                  if (!confirm("Eski havola ishlamay qoladi. Yangisi yaratilsinmi?")) return;
                  run(async () => {
                    const path = await renewParentLink(student.id);
                    await copyText(`${window.location.origin}${path}`);
                  }, "Yangi havola nusxalandi");
                }}
              >
                <RefreshCw size={15} /> Havolani yangilash
              </button>
              <button
                type="button"
                className={item}
                disabled={pending}
                onClick={() => {
                  if (!confirm(`${student.full_name} paroli 1234 ga qaytarilsinmi?`)) return;
                  run(() => resetStudentPassword(student.id), "Parol: 1234");
                }}
              >
                <KeyRound size={15} /> Parolni 1234 ga qaytarish
              </button>
              <DeleteItem student={student} className={item} run={run} />
            </>
          )}
        </div>,
          document.body,
        )}
    </div>
  );
}

function DeleteItem({
  student,
  className,
  run,
}: {
  student: { id: string; full_name: string };
  className: string;
  run: (fn: () => Promise<unknown>) => void;
}) {
  return (
    <button
      type="button"
      className={`${className} text-rose-600 hover:bg-rose-50`}
      onClick={() => {
        if (!confirm(`${student.full_name} butunlay o'chirilsinmi? Natijalari, to'lovlari va tarixi ham o'chadi. Odatda «Chiqib ketdi» yetarli.`))
          return;
        run(() => deleteStudent(student.id));
      }}
    >
      <Trash2 size={15} /> Butunlay o'chirish
    </button>
  );
}
