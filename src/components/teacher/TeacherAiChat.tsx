"use client";

import { useEffect, useRef, useState } from "react";
import { History, Plus, Send, Square, X } from "lucide-react";
import { Mascot } from "@/components/Mascot";
import { ChatHistory } from "@/components/ChatHistory";
import { getChatList, openChat, removeChat, retitleChat, storeChat } from "@/app/ai-chat-actions";
import type { ChatMeta } from "@/lib/ai-chats";

type Turn = { role: "user" | "assistant"; content: string };

const STARTERS = [
  "Kim orqada qolyapti? Har guruh bo'yicha qisqa tahlil",
  "Kim qarzdor va kim uyga vazifa qilmayapti?",
  "Keyingi mavzu bo'yicha 5 ta test savoli tuz",
  "Eng faol o'quvchining ota-onasiga maqtov xabari yoz",
  "Davomati tushgan o'quvchilar ota-onasiga muloyim xabar yoz",
  "Shu oy guruhlar bo'yicha qisqa hisobot",
];

/** **bold** and line breaks — enough for the helper's answers. */
function Rich({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <div className="whitespace-pre-wrap break-words text-[15px] leading-relaxed">
      {parts.map((p, i) => (p.startsWith("**") && p.endsWith("**") ? <b key={i}>{p.slice(2, -2)}</b> : <span key={i}>{p}</span>))}
    </div>
  );
}

const ACTIVE = "zk-teacher-ai-chat"; // the chat that was open last, reopened on return
const OLD = "zk-teacher-ai"; // the former single local conversation, moved to the server once

/**
 * The teacher's AI helper, ChatGPT-style: every conversation is saved on the server and listed on the
 * left (a drawer on phones); clicking one opens it, «Yangi suhbat» starts a fresh one.
 */
export function TeacherAiChat() {
  const [chats, setChats] = useState<ChatMeta[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [chatId, setChatId] = useState<string | null>(null);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [opening, setOpening] = useState(false);
  const [drawer, setDrawer] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  // Bumped whenever another chat is opened, so a reply still streaming for the old one doesn't land here.
  const viewRef = useRef(0);

  useEffect(() => {
    (async () => {
      let list = await getChatList("teacher").catch(() => [] as ChatMeta[]);
      // A conversation kept in this browser before history existed becomes the first saved chat.
      try {
        const old = JSON.parse(localStorage.getItem(OLD) ?? "[]");
        if (Array.isArray(old) && old.length) {
          const meta = await storeChat("teacher", null, old);
          localStorage.removeItem(OLD);
          if (meta) list = [meta, ...list];
        }
      } catch {}
      setChats(list);
      setListLoading(false);
      let last: string | null = null;
      try {
        last = localStorage.getItem(ACTIVE);
      } catch {}
      if (last && list.some((c) => c.id === last)) open(last);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns]);

  function remember(id: string | null) {
    try {
      if (id) localStorage.setItem(ACTIVE, id);
      else localStorage.removeItem(ACTIVE);
    } catch {}
  }

  async function open(id: string) {
    viewRef.current++;
    if (busy) abortRef.current?.abort();
    setDrawer(false);
    setOpening(true);
    setChatId(id);
    remember(id);
    const t = await openChat("teacher", id).catch(() => null);
    setOpening(false);
    if (t) setTurns(t);
    else {
      setTurns([]);
      setChats((cs) => cs.filter((c) => c.id !== id));
    }
  }

  function startNew() {
    viewRef.current++;
    if (busy) abortRef.current?.abort();
    setDrawer(false);
    setChatId(null);
    setTurns([]);
    remember(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  async function del(id: string) {
    setChats((cs) => cs.filter((c) => c.id !== id));
    if (id === chatId) startNew();
    await removeChat("teacher", id).catch(() => {});
  }

  async function rename(id: string, title: string) {
    if (!title.trim()) return;
    setChats((cs) => cs.map((c) => (c.id === id ? { ...c, title: title.trim() } : c)));
    await retitleChat("teacher", id, title).catch(() => {});
  }

  async function ask(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history: Turn[] = [...turns, { role: "user", content: q }];
    setTurns([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    const view = viewRef.current;
    const here = () => viewRef.current === view;
    let answer = "";
    try {
      const res = await fetch("/api/qorinvoy/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
        signal: ctrl.signal,
      });
      const reader = res.body?.getReader();
      const decoder = new TextDecoder();
      while (reader) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += decoder.decode(value, { stream: true });
        if (here()) setTurns([...history, { role: "assistant", content: answer }]);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") answer ||= "Aloqa uzildi 😿 Qayta urinib ko'ring.";
    } finally {
      const final: Turn[] = [...history, { role: "assistant", content: answer || "…" }];
      if (here()) setTurns(final);
      setBusy(false);
      abortRef.current = null;
      // Save after every answer (to the chat it belongs to); a new chat gets its id and a place on top of the list.
      const meta = await storeChat("teacher", chatId, final).catch(() => null);
      if (meta) {
        if (here()) {
          setChatId(meta.id);
          remember(meta.id);
        }
        setChats((cs) => [meta, ...cs.filter((c) => c.id !== meta.id)]);
      }
    }
  }

  const history = (
    <ChatHistory chats={chats} activeId={chatId} onOpen={open} onNew={startNew} onDelete={del} onRename={rename} loading={listLoading} />
  );
  const title = chats.find((c) => c.id === chatId)?.title ?? "Yangi suhbat";

  return (
    <section className="card flex h-[calc(100dvh-15rem)] min-h-[480px] overflow-hidden lg:h-[calc(100vh-13rem)]">
      {/* History: a column on wide screens, a drawer on phones. */}
      <aside className="hidden w-64 shrink-0 border-r border-zinc-200 bg-zinc-50/60 lg:block">{history}</aside>
      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" onClick={() => setDrawer(false)}>
          <div className="absolute inset-0 bg-black/40" />
          <div className="zk-step-in absolute inset-y-0 left-0 flex w-[82%] max-w-xs flex-col bg-surface shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <span className="font-semibold text-zinc-900">Suhbatlar tarixi</span>
              <button type="button" onClick={() => setDrawer(false)} className="rounded-lg p-2 text-zinc-500 hover:bg-zinc-100" aria-label="Yopish">
                <X size={18} />
              </button>
            </div>
            <div className="min-h-0 flex-1">{history}</div>
          </div>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5">
          <button type="button" onClick={() => setDrawer(true)} className="btn btn-outline btn-sm lg:hidden" aria-label="Suhbatlar tarixi">
            <History size={15} /> Tarix
          </button>
          <div className="min-w-0 flex-1 truncate px-1 text-sm font-semibold text-zinc-700">{title}</div>
          <button type="button" onClick={startNew} className="btn btn-ghost btn-sm" title="Yangi suhbat">
            <Plus size={15} /> <span className="hidden sm:inline">Yangi</span>
          </button>
        </div>

        <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 sm:p-5">
          {opening ? (
            <p className="py-10 text-center text-sm text-zinc-400">Suhbat ochilmoqda…</p>
          ) : turns.length === 0 ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <Mascot pose="sit" face="happy" className="w-28" />
              <p className="max-w-md text-sm text-zinc-500">
                O'quvchilaringiz haqida hamma narsani bilaman. Savol bering:
              </p>
              <div className="flex flex-wrap justify-center gap-2">
                {STARTERS.map((s) => (
                  <button key={s} type="button" onClick={() => ask(s)} className="rounded-full border border-zinc-200 bg-surface px-3 py-1.5 text-sm text-zinc-700 hover:border-primary hover:text-primary-text">
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            turns.map((t, i) =>
              t.role === "user" ? (
                <div key={i} className="ml-auto max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-4 py-2.5 text-[15px] text-white">
                  {t.content}
                </div>
              ) : (
                <div key={i} className="flex max-w-[95%] gap-2">
                  <Mascot pose="head" face="happy" interactive={false} animate={false} className="mt-1 w-8 shrink-0" />
                  <div className="min-w-0 rounded-2xl rounded-tl-sm bg-zinc-100 px-4 py-2.5 text-zinc-900">
                    {t.content ? <Rich text={t.content} /> : <span className="animate-pulse text-zinc-400">o'ylayapman…</span>}
                  </div>
                </div>
              ),
            )
          )}
          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(input);
          }}
          className="flex items-end gap-2 border-t border-zinc-200 p-3"
        >
          <textarea
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                ask(input);
              }
            }}
            rows={1}
            placeholder="Masalan: «Python guruhida kim testlarni yechmagan?»"
            className="input max-h-40 min-h-[44px] flex-1 resize-y py-2.5"
          />
          {busy ? (
            <button type="button" onClick={() => abortRef.current?.abort()} className="btn btn-outline shrink-0" title="To'xtatish">
              <Square size={16} />
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()} className="btn btn-primary shrink-0" title="Yuborish">
              <Send size={16} />
            </button>
          )}
        </form>
      </div>
    </section>
  );
}
