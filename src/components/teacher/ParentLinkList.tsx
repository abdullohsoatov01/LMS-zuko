"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, Search } from "lucide-react";
import { getBotLink } from "@/app/teacher/actions";
import { Avatar } from "@/components/Avatar";

export type ParentRow = { id: string; name: string; avatar: string; group: string; chats: number; phone: string | null };

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const area = document.createElement("textarea");
    area.value = text;
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    document.execCommand("copy");
    area.remove();
  }
}

/** Who has the bot and who doesn't; one tap copies a ready-to-send invite with the student's personal link. */
export function ParentLinkList({ rows }: { rows: ParentRow[] }) {
  const [tab, setTab] = useState<"all" | "no" | "yes">(rows.some((r) => r.chats === 0) ? "no" : "all");
  const [q, setQ] = useState("");
  const [state, setState] = useState<Record<string, "busy" | "done" | string>>({});

  const shown = useMemo(
    () =>
      rows
        .filter((r) => (tab === "all" ? true : tab === "yes" ? r.chats > 0 : r.chats === 0))
        .filter((r) => !q.trim() || r.name.toLowerCase().includes(q.trim().toLowerCase())),
    [rows, tab, q],
  );
  const linked = rows.filter((r) => r.chats > 0).length;

  async function invite(r: ParentRow) {
    setState((s) => ({ ...s, [r.id]: "busy" }));
    const res = await getBotLink(r.id);
    if (!res.url) {
      setState((s) => ({ ...s, [r.id]: res.error ?? "Xato" }));
      return;
    }
    await copyText(
      `Assalomu alaykum! 👋\n\nFarzandingiz ${r.name} (${r.group}) Zuko o'quv markazida o'qiydi.\n` +
        `Havolani bosing va «Start» ni bosing — darsga kelgani, uyga vazifa, test natijalari va to'lovlar haqida ` +
        `Telegram'da darhol xabar olasiz 🐱\n\n${res.url}`,
    );
    setState((s) => ({ ...s, [r.id]: "done" }));
    setTimeout(() => setState((s) => ({ ...s, [r.id]: "" })), 2500);
  }

  const TABS = [
    { id: "no" as const, label: `Ulanmagan (${rows.length - linked})` },
    { id: "yes" as const, label: `Ulangan (${linked})` },
    { id: "all" as const, label: `Hammasi (${rows.length})` },
  ];

  return (
    <section className="card mt-4 overflow-hidden">
      <div className="border-b border-zinc-200 p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-zinc-900">Ota-onalar</h2>
        <p className="text-sm text-zinc-500">«Taklif» tugmasi havola bilan tayyor xabarni nusxalaydi — uni ota-onaga Telegram yoki SMS'da yuboring.</p>
        <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="flex gap-1 overflow-x-auto rounded-xl bg-zinc-100 p-1">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition ${tab === t.id ? "bg-surface text-zinc-900 shadow-sm" : "text-zinc-500"}`}
              >
                {t.label}
              </button>
            ))}
          </div>
          <label className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ism bo'yicha qidirish" className="input h-10 pl-9" />
          </label>
        </div>
      </div>

      {shown.length === 0 ? (
        <p className="p-6 text-center text-sm text-zinc-500">{tab === "no" ? "Hamma ota-onalar ulangan! 🎉" : "Hech kim topilmadi."}</p>
      ) : (
        <ul className="divide-y divide-zinc-100">
          {shown.map((r) => {
            const st = state[r.id];
            return (
              <li key={r.id} className="flex items-center gap-3 px-4 py-3 sm:px-5">
                <span className="text-2xl"><Avatar value={r.avatar} /></span>
                <div className="min-w-0 flex-1">
                  <Link href={`/teacher/students/${r.id}`} className="block truncate font-medium text-zinc-900 hover:text-primary-text">
                    {r.name}
                  </Link>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
                    <span>{r.group}</span>
                    {r.chats > 0 ? (
                      <span className="badge badge-green">✅ Ulangan{r.chats > 1 ? ` · ${r.chats} chat` : ""}</span>
                    ) : (
                      <span className="badge badge-amber">⏳ Ulanmagan</span>
                    )}
                  </div>
                  {st && st !== "busy" && st !== "done" && <p className="mt-1 text-xs text-rose-600">{st}</p>}
                </div>
                <button
                  type="button"
                  disabled={st === "busy"}
                  onClick={() => invite(r)}
                  className={`btn btn-sm shrink-0 ${r.chats > 0 ? "btn-outline" : "btn-primary"}`}
                >
                  {st === "done" ? <Check size={15} /> : <Copy size={15} />}
                  {st === "done" ? "Nusxalandi" : st === "busy" ? "..." : r.chats > 0 ? "Havola" : "Taklif"}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
