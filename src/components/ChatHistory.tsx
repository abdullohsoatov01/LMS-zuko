"use client";

import { useState } from "react";
import { Check, MessageSquare, Pencil, Plus, Trash2, X } from "lucide-react";
import type { ChatMeta } from "@/lib/ai-chats";

/** «Bugun / Kecha / 3 kun oldin / 12.11» for the history list. */
function when(iso: string) {
  const d = new Date(iso);
  const days = Math.floor((new Date().setHours(0, 0, 0, 0) - new Date(d).setHours(0, 0, 0, 0)) / 86400000);
  if (days <= 0) return "Bugun";
  if (days === 1) return "Kecha";
  if (days < 7) return `${days} kun oldin`;
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/**
 * ChatGPT-style list of saved conversations: «Yangi suhbat» on top, then chats by date.
 * Clicking one opens it; each can be renamed or deleted.
 */
export function ChatHistory({
  chats,
  activeId,
  onOpen,
  onNew,
  onDelete,
  onRename,
  loading,
}: {
  chats: ChatMeta[];
  activeId: string | null;
  onOpen: (id: string) => void;
  onNew: () => void;
  onDelete: (id: string) => void;
  onRename: (id: string, title: string) => void;
  loading?: boolean;
}) {
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [confirm, setConfirm] = useState<string | null>(null);

  // Group by day label, keeping the newest-first order.
  const groups: [string, ChatMeta[]][] = [];
  for (const c of chats) {
    const label = when(c.updatedAt);
    const last = groups[groups.length - 1];
    if (last && last[0] === label) last[1].push(c);
    else groups.push([label, [c]]);
  }

  return (
    <div className="flex h-full min-h-0 flex-col">
      <button type="button" onClick={onNew} className="btn btn-primary m-3 mb-2 justify-start">
        <Plus size={16} /> Yangi suhbat
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {loading && chats.length === 0 && <p className="px-3 py-4 text-sm text-zinc-400">Yuklanmoqda…</p>}
        {!loading && chats.length === 0 && <p className="px-3 py-4 text-sm text-zinc-400">Hali suhbat yo'q.</p>}
        {groups.map(([label, list]) => (
          <div key={label} className="mt-2">
            <div className="px-3 pb-1 text-[11px] font-bold uppercase tracking-wide text-zinc-400">{label}</div>
            <ul className="space-y-0.5">
              {list.map((c) => {
                const active = c.id === activeId;
                if (editing === c.id) {
                  return (
                    <li key={c.id}>
                      <form
                        onSubmit={(e) => {
                          e.preventDefault();
                          onRename(c.id, draft);
                          setEditing(null);
                        }}
                        className="flex items-center gap-1 rounded-xl bg-primary-soft px-2 py-1.5"
                      >
                        <input autoFocus value={draft} onChange={(e) => setDraft(e.target.value)} maxLength={80} className="input h-8 flex-1 px-2 text-sm" />
                        <button type="submit" className="rounded-lg p-1.5 text-emerald-600 hover:bg-white" aria-label="Saqlash">
                          <Check size={16} />
                        </button>
                        <button type="button" onClick={() => setEditing(null)} className="rounded-lg p-1.5 text-zinc-500 hover:bg-white" aria-label="Bekor qilish">
                          <X size={16} />
                        </button>
                      </form>
                    </li>
                  );
                }
                return (
                  <li key={c.id} className="group relative">
                    <button
                      type="button"
                      onClick={() => onOpen(c.id)}
                      className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 pr-16 text-left text-sm transition ${
                        active ? "bg-primary-soft font-semibold text-primary-text" : "text-zinc-700 hover:bg-zinc-100"
                      }`}
                    >
                      <MessageSquare size={15} className="shrink-0 opacity-60" />
                      <span className="truncate">{c.title}</span>
                    </button>
                    <span className={`absolute right-1.5 top-1/2 flex -translate-y-1/2 gap-0.5 ${active ? "" : "opacity-0 group-hover:opacity-100 [@media(hover:none)]:opacity-100"}`}>
                      {confirm === c.id ? (
                        <>
                          <button type="button" onClick={() => { onDelete(c.id); setConfirm(null); }} className="rounded-lg bg-rose-600 px-2 py-1 text-xs font-bold text-white">
                            O'chirish
                          </button>
                          <button type="button" onClick={() => setConfirm(null)} className="rounded-lg p-1.5 text-zinc-500 hover:bg-white" aria-label="Bekor qilish">
                            <X size={14} />
                          </button>
                        </>
                      ) : (
                        <>
                          <button type="button" onClick={() => { setEditing(c.id); setDraft(c.title); }} className="rounded-lg p-1.5 text-zinc-400 hover:bg-white hover:text-zinc-700" aria-label="Nomini o'zgartirish">
                            <Pencil size={14} />
                          </button>
                          <button type="button" onClick={() => setConfirm(c.id)} className="rounded-lg p-1.5 text-zinc-400 hover:bg-white hover:text-rose-600" aria-label="O'chirish">
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
