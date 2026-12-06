"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { History, MessageSquarePlus, Send, Volume2, VolumeX, X } from "lucide-react";
import type { BuddyContext, ChatTurn } from "@/lib/qorinvoy";
import type { MascotFace } from "@/lib/mascot";
import { Mascot } from "./Mascot";
import { Markdown } from "./Markdown";
import { ChatHistory } from "./ChatHistory";
import { getChatList, openChat, removeChat, retitleChat, storeChat } from "@/app/ai-chat-actions";
import type { ChatMeta } from "@/lib/ai-chats";

/**
 * Qorinvoy: the cat in the bottom-right corner of every student page. He says short things now and
 * then (tips for the page, cheers during a lesson test), and clicking him opens an AI chat.
 * Pages tell him what's on screen with tellQorinvoy(); he reacts to answers with qorinvoySays().
 */

const CTX_EVENT = "qorinvoy:context";
const SAY_EVENT = "qorinvoy:say";

// Kept outside React too: the page may announce its context before the widget has mounted.
let lastCtx: BuddyContext | null = null;
export function tellQorinvoy(ctx: BuddyContext | null) {
  lastCtx = ctx;
  window.dispatchEvent(new CustomEvent(CTX_EVENT, { detail: ctx }));
}
export function qorinvoySays(text: string, face: MascotFace = "happy") {
  window.dispatchEvent(new CustomEvent(SAY_EVENT, { detail: { text, face } }));
}

const TIPS: [RegExp, string[]][] = [
  [/^\/learn\//, [
    "Shoshilmang — savolni oxirigacha o'qing 🧐",
    "Qiyin bo'lsa, menga bosing — ishora beraman (javobni emas 😼)",
    "Har bir xato — yangi bilim 🌱",
    "Diqqat bilan! Men kuzatib turibman 👀",
  ]],
  [/^\/typing/, [
    "Klaviaturaga qaramang — barmoqlar o'zi topadi ⌨️",
    "Avval aniqlik, keyin tezlik 🎯",
    "Ko'rsatkich barmoqlar F va J da turadi 🐾",
    "Yelkalarni bo'shating, nafas oling 😌",
  ]],
  [/^\/courses/, ["Qaysi darsni o'tamiz? 📚", "Ochilgan darslar testini yeching — XP beriladi ⚡", "Savolingiz bo'lsa, menga bosing!"]],
  [/^\/shop|^\/wardrobe/, ["Sichqoncha! 🐭 Qornim ochdi…", "100 XP = 1 sichqon, unutmang 😋", "Zukoni chiroyli kiyintiramizmi? 🎩"]],
  [/^\/leaderboard/, ["Kim birinchi? 🏆", "Har kuni ozgina — reytingda yuqoriga! 📈"]],
  [/^\/messages/, ["Xabarlarda odobli bo'laylik 😊"]],
  [/^\/profile/, ["Bu sizning sahifangiz ✨", "Seriyani uzmang — har kuni kiring 🔥"]],
  [/./, [
    "Salom! Men Qorinvoy 🐱 Savolingiz bo'lsa bosing!",
    "Bugun nimani o'rganamiz? 🤓",
    "Kompyuter, AI, dasturlash — hammasini so'rang!",
    "Miyov! Men shu yerdaman 🐾",
    "Seriyani uzmaslik uchun bugun bitta dars o'ting 🔥",
  ]],
];

function tipsFor(path: string) {
  return TIPS.find(([re]) => re.test(path))![1];
}

// The chat that was open last (reopened next time); the chats themselves are saved on the server.
// The chat that was open last (reopened next time); the chats themselves are saved on the server.
const ACTIVE = "qorinvoy-chat-id";
const QUIET = "qorinvoy-quiet";


export function Qorinvoy({ name, lift = true }: { name: string; /** Sit above the phone tab bar. */ lift?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState<{ text: string; face: MascotFace } | null>(null);
  const [quiet, setQuiet] = useState(false);
  const [messages, setMessages] = useState<ChatTurn[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const ctxRef = useRef<BuddyContext | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const hideRef = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Saved chats, ChatGPT-style: a history list inside the panel, each chat reopenable.
  const [chatId, setChatId] = useState<string | null>(null);
  const [chats, setChats] = useState<ChatMeta[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const viewRef = useRef(0);

  useEffect(() => {
    try {
      setQuiet(localStorage.getItem(QUIET) === "1");
    } catch {}
  }, []);

  // The first time the panel opens: the history list and the chat that was open last.
  useEffect(() => {
    if (!open || loaded) return;
    setLoaded(true);
    (async () => {
      const list = await getChatList("qorinvoy").catch(() => [] as ChatMeta[]);
      setChats(list);
      let last: string | null = null;
      try {
        last = localStorage.getItem(ACTIVE);
      } catch {}
      if (last && list.some((c) => c.id === last)) openSaved(last);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, loaded]);

  function remember(id: string | null) {
    try {
      if (id) localStorage.setItem(ACTIVE, id);
      else localStorage.removeItem(ACTIVE);
    } catch {}
  }

  async function openSaved(id: string) {
    viewRef.current++;
    abortRef.current?.abort();
    setShowHistory(false);
    setChatId(id);
    remember(id);
    const turns = await openChat("qorinvoy", id).catch(() => null);
    if (turns) setMessages(turns);
    else {
      setMessages([]);
      setChats((cs) => cs.filter((c) => c.id !== id));
    }
  }

  function newChat() {
    viewRef.current++;
    abortRef.current?.abort();
    setShowHistory(false);
    setChatId(null);
    setMessages([]);
    remember(null);
    setTimeout(() => inputRef.current?.focus(), 50);
  }

  async function deleteSaved(id: string) {
    setChats((cs) => cs.filter((c) => c.id !== id));
    if (id === chatId) newChat();
    await removeChat("qorinvoy", id).catch(() => {});
  }

  async function renameSaved(id: string, title: string) {
    if (!title.trim()) return;
    setChats((cs) => cs.map((c) => (c.id === id ? { ...c, title: title.trim() } : c)));
    await retitleChat("qorinvoy", id, title).catch(() => {});
  }

  function say(text: string, face: MascotFace = "happy", ms = 6500) {
    clearTimeout(hideRef.current);
    setBubble({ text, face });
    hideRef.current = setTimeout(() => setBubble(null), ms);
  }

  // Page context and reactions from lesson pages.
  useEffect(() => {
    const onCtx = (e: Event) => {
      ctxRef.current = (e as CustomEvent<BuddyContext | null>).detail;
    };
    const onSay = (e: Event) => {
      const d = (e as CustomEvent<{ text: string; face: MascotFace }>).detail;
      if (!open) say(d.text, d.face, 4500);
    };
    window.addEventListener(CTX_EVENT, onCtx);
    window.addEventListener(SAY_EVENT, onSay);
    return () => {
      window.removeEventListener(CTX_EVENT, onCtx);
      window.removeEventListener(SAY_EVENT, onSay);
    };
  }, [open]);

  // Leaving a page drops its context.
  useEffect(() => {
    if (!path.startsWith("/learn/")) ctxRef.current = lastCtx = null;
  }, [path]);

  // Idle chatter: a tip soon after arriving, then every ~40 s.
  useEffect(() => {
    if (quiet || open) return;
    const tips = tipsFor(path);
    let i = Math.floor(Math.random() * tips.length);
    const first = setTimeout(() => say(tips[i++ % tips.length], "happy"), 2500);
    const every = setInterval(() => say(tips[i++ % tips.length], (["happy", "kind", "cool", "wow"] as MascotFace[])[i % 4]), 40000);
    return () => {
      clearTimeout(first);
      clearInterval(every);
    };
  }, [path, quiet, open]);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (open) {
      setBubble(null);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  function toggleQuiet() {
    const q = !quiet;
    setQuiet(q);
    setBubble(null);
    try {
      localStorage.setItem(QUIET, q ? "1" : "0");
    } catch {}
  }

  async function send(text: string) {
    const q = text.trim();
    if (!q || busy) return;
    const history: ChatTurn[] = [...messages, { role: "user", content: q }];
    setMessages([...history, { role: "assistant", content: "" }]);
    setInput("");
    setBusy(true);
    const ac = new AbortController();
    abortRef.current = ac;
    const view = viewRef.current;
    const here = () => viewRef.current === view;
    let answer = "";
    try {
      const res = await fetch("/api/qorinvoy", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history, path, context: (ctxRef.current ?? lastCtx) || undefined }),
        signal: ac.signal,
      });
      if (!res.body) throw new Error("no body");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        answer += dec.decode(value, { stream: true });
        if (here()) setMessages([...history, { role: "assistant", content: answer }]);
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") answer ||= "Miyov, internet uzildi 😿 Qayta yozib ko'ring.";
    } finally {
      const final: ChatTurn[] = [...history, { role: "assistant", content: answer || "…" }];
      if (here()) setMessages(final);
      setBusy(false);
      abortRef.current = null;
      // Saved after every answer; a new chat gets its id and goes to the top of the history.
      const meta = await storeChat("qorinvoy", chatId, final).catch(() => null);
      if (meta) {
        if (here()) {
          setChatId(meta.id);
          remember(meta.id);
        }
        setChats((cs) => [meta, ...cs.filter((c) => c.id !== meta.id)]);
      }
    }
  }

  const inLesson = path.startsWith("/learn/");
  const starters = inLesson
    ? ["Bu savolni tushuntirib ber", "Menga ishora ber 💡", "Bu mavzu nima haqida?"]
    : ["AI nima?", "Tez yozishni qanday o'rgansam bo'ladi?", "Python nima?", "Bugun nima qilay?"];
  // Phones have the bottom tab bar (~70px) outside lessons: sit above it.
  const bottom = lift ? "bottom-[84px] lg:bottom-5" : inLesson ? "bottom-[150px] sm:bottom-[110px]" : "bottom-[88px] lg:bottom-5";

  return (
    // In an open chat the corner belongs to the message box on phones, so the cat waits on bigger screens only.
    <div className={`no-print fixed right-3 z-40 sm:right-5 ${bottom} ${path.startsWith("/messages/") && !open ? "hidden lg:block" : ""}`}>
      {open && (
        <div
          role="dialog"
          aria-label="Qorinvoy bilan suhbat"
          className="animate-pop fixed inset-x-2 bottom-2 top-16 flex flex-col overflow-hidden rounded-3xl border-2 border-zinc-200 bg-surface shadow-2xl sm:absolute sm:inset-auto sm:bottom-24 sm:right-0 sm:h-[560px] sm:max-h-[calc(100vh-140px)] sm:w-[380px]"
        >
          <div className="flex items-center gap-3 bg-hero px-4 py-3 text-white">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15">
              <Mascot pose="head" face={busy ? "think" : "happy"} interactive={false} className="w-9" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="font-display text-lg font-bold leading-tight">Qorinvoy</div>
              <div className="text-xs text-white/75">{busy ? "o'ylayapti… 🤔" : "AI yordamchi · har doim shu yerda"}</div>
            </div>
            <button
              onClick={() => setShowHistory((v) => !v)}
              className={`rounded-lg p-2 hover:bg-white/10 hover:text-white ${showHistory ? "bg-white/15 text-white" : "text-white/80"}`}
              aria-label="Suhbatlar tarixi"
              title="Tarix"
            >
              <History size={18} />
            </button>
            {(messages.length > 0 || showHistory) && (
              <button onClick={newChat} className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white" aria-label="Yangi suhbat" title="Yangi suhbat">
                <MessageSquarePlus size={18} />
              </button>
            )}
            <button onClick={() => setOpen(false)} className="rounded-lg p-2 text-white/80 hover:bg-white/10 hover:text-white" aria-label="Yopish">
              <X size={20} />
            </button>
          </div>

          {showHistory ? (
            <div className="min-h-0 flex-1 bg-page/60">
              <ChatHistory chats={chats} activeId={chatId} onOpen={openSaved} onNew={newChat} onDelete={deleteSaved} onRename={renameSaved} loading={!loaded} />
            </div>
          ) : (
          <>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-page/60 p-4">
            {messages.length === 0 && (
              <div className="flex flex-col items-center gap-2 pt-4 text-center">
                <Mascot pose="sit" face="love" className="w-28" />
                <p className="rounded-2xl bg-primary-soft px-4 py-2.5 text-[15px] text-zinc-800">
                  Salom, {name}! Men Qorinvoy 🐱 Nima so'raysan?
                  {inLesson && " Testda javobni aytmayman, lekin tushuntirib beraman 😼"}
                </p>
              </div>
            )}
            {messages.map((m, i) =>
              m.role === "user" ? (
                <div key={i} className="flex justify-end">
                  <div className="max-w-[85%] whitespace-pre-wrap rounded-2xl rounded-br-sm bg-primary px-3.5 py-2 text-[15px] text-white">{m.content}</div>
                </div>
              ) : (
                <div key={i} className="flex items-end gap-2">
                  <Mascot pose="head" face="happy" interactive={false} animate={false} className="w-8 shrink-0" />
                  <div className="max-w-[85%] rounded-2xl rounded-bl-sm border border-zinc-200 bg-surface px-3.5 py-2 text-[15px] text-zinc-800">
                    {m.content ? (
                      <Markdown className="text-[15px]">{m.content}</Markdown>
                    ) : (
                      <span className="inline-flex gap-1 py-1" aria-label="yozyapti">
                        <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:120ms]" />
                        <span className="h-2 w-2 animate-bounce rounded-full bg-zinc-400 [animation-delay:240ms]" />
                      </span>
                    )}
                  </div>
                </div>
              ),
            )}
          </div>

          {messages.length === 0 && (
            <div className="flex flex-wrap gap-1.5 border-t border-zinc-100 px-3 pt-2.5">
              {starters.map((s) => (
                <button key={s} onClick={() => send(s)} className="rounded-full bg-primary-soft px-3 py-1 text-[13px] font-semibold text-primary-text hover:bg-primary hover:text-white">
                  {s}
                </button>
              ))}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-end gap-2 p-3"
          >
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  send(input);
                }
              }}
              rows={1}
              maxLength={1500}
              placeholder="Qorinvoyga yozing…"
              className="input max-h-28 min-h-[44px] flex-1 resize-none"
            />
            <button type="submit" disabled={busy || !input.trim()} className="btn-primary h-11 w-11 shrink-0 justify-center p-0" aria-label="Yuborish">
              <Send size={18} />
            </button>
          </form>
          </>
          )}
        </div>
      )}

      {!open && bubble && (
        <button
          onClick={() => setOpen(true)}
          className="animate-pop absolute bottom-[calc(100%+6px)] right-2 w-max max-w-[220px] rounded-2xl rounded-br-sm border-2 border-zinc-200 bg-surface px-3 py-2 text-left text-[14px] font-medium leading-snug text-zinc-800 shadow-lg"
        >
          {bubble.text}
        </button>
      )}

      <div className="group relative flex items-end">
        {!open && (
          <button
            onClick={toggleQuiet}
            className="absolute -left-7 bottom-1 hidden rounded-full bg-surface p-1.5 text-zinc-400 shadow-card hover:text-zinc-700 group-hover:block"
            aria-label={quiet ? "Gapirsin" : "Jim tursin"}
            title={quiet ? "Gapirsin" : "Jim tursin"}
          >
            {quiet ? <VolumeX size={14} /> : <Volume2 size={14} />}
          </button>
        )}
        <button
          onClick={() => setOpen((o) => !o)}
          className="relative block rounded-full transition hover:scale-105 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40"
          aria-label="Qorinvoy — AI yordamchi"
          aria-expanded={open}
        >
          <Mascot pose="sit" face={open ? "love" : (bubble?.face ?? "happy")} interactive={false} className="w-14 drop-shadow-lg sm:w-20" />
          <span className="absolute -top-1 left-0 rounded-full bg-primary px-1.5 py-0.5 text-[10px] font-bold text-white shadow">AI</span>
        </button>
      </div>
    </div>
  );
}
