"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck, ImagePlus, Mic, Send, Smile, Square, X } from "lucide-react";
import { sendMessage } from "@/app/(app)/messages/actions";
import { requestMediaUpload } from "@/app/(app)/media-actions";
import type { ShownAttachment } from "@/lib/attachments";
import { CHAT_STICKERS } from "@/lib/chat-stickers";
import { Mascot } from "./Mascot";
import { MediaView } from "./MediaView";

type ChatMessage = { id: string; mine: boolean; text: string; attachments: ShownAttachment[]; at: string; read: boolean };

/** How often the open chat checks for new messages. */
const REFRESH_MS = 5000;

function time(iso: string) {
  return new Date(iso).toLocaleString("uz-UZ", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" });
}

/** Uploads a file straight to Storage and returns its path. */
async function upload(file: Blob, mime: string) {
  const r = await requestMediaUpload("chat", mime, file.size);
  if (!r.signedUrl || !r.path || !r.kind) throw new Error(r.error ?? "Yuklab bo'lmadi.");
  const res = await fetch(r.signedUrl, { method: "PUT", headers: { "Content-Type": mime.split(";")[0] }, body: file });
  if (!res.ok) throw new Error("Yuklab bo'lmadi.");
  return { path: r.path, kind: r.kind };
}

export function ChatBox({ otherId, messages }: { meId: string; otherId: string; messages: ChatMessage[] }) {
  const router = useRouter();
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [stickers, setStickers] = useState(false);
  const [recording, setRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const bottom = useRef<HTMLDivElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const recorder = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const cancelRec = useRef(false);

  useEffect(() => {
    bottom.current?.scrollIntoView({ block: "end" });
  }, [messages.length]);

  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible" && !recording) router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [router, recording]);

  useEffect(() => {
    if (!recording) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recording]);

  function run(task: () => Promise<{ error?: string } | undefined | void>) {
    setError(null);
    startTransition(async () => {
      try {
        const r = await task();
        if (r && "error" in r && r.error) return setError(r.error);
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : "Xato yuz berdi.");
      }
    });
  }

  function send(e?: React.FormEvent) {
    e?.preventDefault();
    const body = text.trim();
    if (!body) return;
    run(async () => {
      const r = await sendMessage(otherId, body);
      if (!r?.error) setText("");
      return r;
    });
  }

  function sendFile(file: File) {
    run(async () => {
      const { path, kind } = await upload(file, file.type);
      const r = await sendMessage(otherId, text.trim(), { kind, ref: path });
      if (!r?.error) setText("");
      return r;
    });
  }

  function sendSticker(id: string) {
    setStickers(false);
    run(() => sendMessage(otherId, "", { kind: "sticker", ref: id }));
  }

  async function startRecording() {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "audio/mp4";
      const rec = new MediaRecorder(stream, { mimeType: mime });
      chunks.current = [];
      cancelRec.current = false;
      rec.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        setRecording(false);
        if (cancelRec.current || chunks.current.length === 0) return;
        const blob = new Blob(chunks.current, { type: mime });
        run(async () => {
          const { path } = await upload(blob, mime);
          return sendMessage(otherId, "", { kind: "audio", ref: path });
        });
      };
      recorder.current = rec;
      rec.start();
      setSeconds(0);
      setRecording(true);
    } catch {
      setError("Mikrofonga ruxsat berilmadi. Brauzer sozlamalarida mikrofonni yoqing.");
    }
  }

  function stopRecording(cancel = false) {
    cancelRec.current = cancel;
    recorder.current?.stop();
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
        {messages.map((m) => {
          const onlySticker = !m.text && m.attachments.length === 1 && m.attachments[0].kind === "sticker";
          return (
            <div key={m.id} className={`flex ${m.mine ? "justify-end" : "justify-start"}`}>
              <div
                className={
                  onlySticker
                    ? "max-w-[80%]"
                    : `max-w-[80%] rounded-2xl px-3.5 py-2 text-[15px] ${
                        m.mine ? "rounded-br-sm bg-primary text-white" : "rounded-bl-sm border border-zinc-200 bg-surface text-zinc-900"
                      }`
                }
              >
                <MediaView items={m.attachments} compact />
                {m.text && <div className={`whitespace-pre-wrap break-words ${m.attachments.length ? "mt-1.5" : ""}`}>{m.text}</div>}
                <div
                  className={`mt-0.5 flex items-center justify-end gap-1 text-[11px] ${
                    onlySticker ? "text-zinc-400" : m.mine ? "text-white/75" : "text-zinc-400"
                  }`}
                >
                  {time(m.at)}
                  {m.mine && <CheckCheck size={13} className={m.read ? "opacity-100" : "opacity-40"} />}
                </div>
              </div>
            </div>
          );
        })}
        <div ref={bottom} />
      </div>

      {stickers && (
        <div className="grid max-h-56 grid-cols-4 gap-2 overflow-y-auto border-t border-zinc-200 bg-surface p-3 sm:grid-cols-8">
          {CHAT_STICKERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => sendSticker(s.id)}
              className="flex flex-col items-center rounded-xl p-1 transition hover:bg-primary-soft"
              title={s.label}
            >
              <Mascot pose={s.pose} face={s.face} interactive={false} className="w-14" />
              <span className="truncate text-[10px] text-zinc-500">{s.label}</span>
            </button>
          ))}
        </div>
      )}

      {recording ? (
        <div className="flex items-center gap-3 border-t border-zinc-200 p-3">
          <span className="h-3 w-3 animate-pulse rounded-full bg-rose-500" />
          <span className="flex-1 font-mono text-sm text-zinc-700">
            Yozilmoqda… {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
          </span>
          <button type="button" onClick={() => stopRecording(true)} className="btn btn-ghost h-10 px-3" aria-label="Bekor qilish">
            <X size={18} />
          </button>
          <button type="button" onClick={() => stopRecording(false)} className="btn btn-primary h-10 px-3" aria-label="Yuborish">
            <Square size={16} /> Yuborish
          </button>
        </div>
      ) : (
        <form onSubmit={send} className="flex items-end gap-1.5 border-t border-zinc-200 p-3">
          <input
            ref={fileInput}
            type="file"
            accept="image/*,video/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (f) sendFile(f);
            }}
          />
          <button type="button" onClick={() => fileInput.current?.click()} disabled={pending} className="btn btn-ghost h-10 px-2" aria-label="Rasm yoki video">
            <ImagePlus size={20} />
          </button>
          <button
            type="button"
            onClick={() => setStickers((v) => !v)}
            disabled={pending}
            className={`btn h-10 px-2 ${stickers ? "bg-primary-soft text-primary-text" : "btn-ghost"}`}
            aria-label="Stikerlar"
          >
            <Smile size={20} />
          </button>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e);
            }}
            rows={1}
            maxLength={4000}
            placeholder={pending ? "Yuborilmoqda…" : "Xabar yozing..."}
            className="input max-h-32 min-h-10 flex-1 resize-none py-2"
          />
          {text.trim() ? (
            <button type="submit" disabled={pending} className="btn btn-primary h-10 px-3" aria-label="Yuborish">
              <Send size={18} />
            </button>
          ) : (
            <button type="button" onClick={startRecording} disabled={pending} className="btn btn-primary h-10 px-3" aria-label="Ovozli xabar">
              <Mic size={18} />
            </button>
          )}
        </form>
      )}
      {error && <p className="px-3 pb-2 text-sm text-rose-600">{error}</p>}
    </>
  );
}
