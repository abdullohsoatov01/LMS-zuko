"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, Send } from "lucide-react";
import { sendMessage } from "@/app/(app)/messages/actions";
import { Mascot } from "./Mascot";

type ChatMessage = { id: string; mine: boolean; body: string; at: string; read: boolean };

/** How often the open chat checks for new messages. */
const REFRESH_MS = 5000;

function time(iso: string) {
  return new Date(iso).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

export function ChatBox({ otherId, messages }: { meId: string; otherId: string; messages: ChatMessage[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [router]);

  function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body) return;
    setError(null);
    startTransition(async () => {
      const r = await sendMessage(otherId, body);
      if (r?.error) setError(r.error);
      else {
        setText("");
        router.refresh();
      }
    });
  }

  return (
    <>
      <div className="flex-1 space-y-2 overflow-y-auto bg-zinc-50/60 px-4 py-4">
        {messages.length === 0 && (
          <div className="flex h-full flex-col items-center justify-center text-center text-sm text-zinc-500">
            <Mascot pose="sit" face="love" className="mb-3 w-24" />
            Hali xabar yo'q. Birinchi bo'lib salom yozing! 👋
          </div>
        )}
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-[15px] ${
                m.mine ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-zinc-200 bg-surface text-zinc-900"
              }`}
            >
              <div className="whitespace-pre-wrap break-words">{m.body}</div>
              <div className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${m.mine ? "text-white/75" : "text-zinc-400"}`}>
                {time(m.at)}
                {m.mine && <CheckCheck size={13} className={m.read ? "opacity-100" : "opacity-40"} />}
              </div>
            </div>
          </div>
        ))}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="flex items-end gap-2 border-t border-zinc-200 p-3">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) send(e);
          }}
          rows={1}
          maxLength={4000}
          placeholder="Xabar yozing... (Enter — yuborish)"
          className="input max-h-32 min-h-10 flex-1 resize-none py-2"
        />
        <button type="submit" disabled={pending || !text.trim()} className="btn btn-primary h-10 px-3" aria-label="Yuborish">
          <Send size={18} />
        </button>
      </form>
      {error && <p className="px-3 pb-2 text-sm text-rose-600">{error}</p>}
    </>
  );
}
