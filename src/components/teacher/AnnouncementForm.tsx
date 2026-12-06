"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ImagePlus, Megaphone, X } from "lucide-react";
import { createAnnouncement } from "@/app/teacher/announcements/actions";
import { requestMediaUpload } from "@/app/(app)/media-actions";

type Picked = { file: File; url: string };

/** New announcement: group, title, text, up to 6 photos/videos, pin and Telegram options. */
export function AnnouncementForm({ classes, current }: { classes: { id: string; name: string }[]; current: string | null }) {
  const formRef = useRef<HTMLFormElement>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<Picked[]>([]);
  const [note, setNote] = useState<{ ok?: string; error?: string }>({});
  const [pending, start] = useTransition();

  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.url)), [files]);

  function add(list: FileList | null) {
    const picked = [...(list ?? [])].filter((f) => f.type.startsWith("image/") || f.type.startsWith("video/"));
    setFiles((cur) => [...cur, ...picked.map((file) => ({ file, url: URL.createObjectURL(file) }))].slice(0, 6));
  }

  return (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        start(async () => {
          setNote({});
          try {
            const uploaded = [];
            for (const { file } of files) {
              const r = await requestMediaUpload("ann", file.type, file.size);
              if (!r.signedUrl || !r.path || !r.kind) throw new Error(r.error ?? "Fayl yuklanmadi.");
              const res = await fetch(r.signedUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
              if (!res.ok) throw new Error("Fayl yuklanmadi.");
              uploaded.push({ kind: r.kind, ref: r.path });
            }
            data.set("attachments", JSON.stringify(uploaded));
            const r = await createAnnouncement(undefined, data);
            if (r?.error) return setNote({ error: r.error });
            formRef.current?.reset();
            setFiles([]);
            setNote({ ok: "E'lon joylandi 📢" });
          } catch (err) {
            setNote({ error: err instanceof Error ? err.message : "Xato yuz berdi." });
          }
        });
      }}
      className="space-y-4"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="class_id">
            Guruh
          </label>
          <select id="class_id" name="class_id" className="input" defaultValue={current ?? "all"}>
            <option value="all">Barcha guruhlarga</option>
            {classes.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label" htmlFor="title">
            Sarlavha
          </label>
          <input id="title" name="title" className="input" maxLength={120} required placeholder="Ertaga dars 17:00 da" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="body">
          Matn
        </label>
        <textarea id="body" name="body" rows={4} className="input" maxLength={4000} placeholder="Markdown ishlaydi: **qalin**, ro'yxatlar, havolalar." />
      </div>

      <div>
        <span className="label">Rasm va video (6 tagacha)</span>
        <div className="flex flex-wrap gap-2">
          {files.map((f, i) => (
            <div key={f.url} className="relative h-24 w-24 overflow-hidden rounded-xl border border-zinc-200 bg-zinc-100">
              {f.file.type.startsWith("video/") ? (
                <video src={f.url} className="h-full w-full object-cover" muted />
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.url} alt="" className="h-full w-full object-cover" />
              )}
              <button
                type="button"
                onClick={() => setFiles((cur) => cur.filter((_, j) => j !== i))}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-0.5 text-white"
                aria-label="Olib tashlash"
              >
                <X size={14} />
              </button>
            </div>
          ))}
          {files.length < 6 && (
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex h-24 w-24 flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-zinc-300 text-xs text-zinc-500 hover:border-primary hover:text-primary-text"
            >
              <ImagePlus size={22} /> Qo'shish
            </button>
          )}
        </div>
        <input ref={fileInput} type="file" accept="image/*,video/*" multiple className="hidden" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
      </div>

      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input type="checkbox" name="pinned" className="h-4 w-4 accent-[#ff6a13]" /> Yuqoriga mahkamlash
      </label>
      <label className="flex items-center gap-2 text-sm text-zinc-700">
        <input type="checkbox" name="notify_parents" className="h-4 w-4 accent-[#ff6a13]" /> Ota-onalarga Telegram'da ham yuborish
      </label>

      {note.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{note.error}</p>}
      {note.ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">{note.ok}</p>}
      <button type="submit" disabled={pending} className="btn btn-primary">
        <Megaphone size={16} /> {pending ? (files.length ? "Fayllar yuklanmoqda…" : "Joylanmoqda…") : "E'lon qilish"}
      </button>
    </form>
  );
}
