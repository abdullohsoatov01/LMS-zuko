"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { ImagePlus, Sparkles, Trash2 } from "lucide-react";
import {
  addDefaultRewards,
  createReward,
  createRewardImageUpload,
  removeRewardImage,
  rewardImageSaved,
} from "@/app/(app)/shop/actions";

/** The gift's picture, or its emoji on a soft tile when there is none. */
export function RewardPicture({ image, emoji, title, className = "" }: { image?: string; emoji: string; title: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden bg-gradient-to-br from-[#fff1e3] to-[#ffd9b8] dark:from-[#2a2862] dark:to-[#1d1b4b] ${className}`}>
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={title} loading="lazy" className="h-full w-full object-cover" />
      ) : (
        <span className="flex h-full w-full items-center justify-center text-6xl drop-shadow-sm">{emoji}</span>
      )}
    </div>
  );
}

/** Shrinks a photo to at most 800px and WebP, so uploads are small and pages load fast. */
async function shrink(file: File): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 800 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b ?? file), "image/webp", 0.85));
}

async function uploadPicture(rewardId: string, file: File): Promise<string | null> {
  const blob = await shrink(file);
  const r = await createRewardImageUpload(rewardId, blob.size);
  if (!r.signedUrl) return r.error ?? "Rasmni yuklab bo'lmadi.";
  const res = await fetch(r.signedUrl, { method: "PUT", headers: { "Content-Type": blob.type || "image/webp" }, body: blob });
  if (!res.ok) return "Rasmni yuklab bo'lmadi.";
  await rewardImageSaved(rewardId);
  return null;
}

/** Image picker with a live preview. */
function PicturePicker({ file, onPick }: { file: File | null; onPick: (f: File | null) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  useEffect(() => {
    if (!file) return setPreview(null);
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  return (
    <div>
      <span className="label">Rasm</span>
      <button
        type="button"
        onClick={() => input.current?.click()}
        className="group relative flex h-36 w-full items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-zinc-300 bg-zinc-50 transition hover:border-primary"
      >
        {preview ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={preview} alt="" className="h-full w-full object-cover" />
        ) : (
          <span className="flex flex-col items-center gap-1 text-sm text-zinc-500">
            <ImagePlus size={26} className="text-primary-text" />
            Rasm tanlang (ixtiyoriy)
          </span>
        )}
      </button>
      {file && (
        <button type="button" onClick={() => onPick(null)} className="mt-1 text-xs text-rose-600 hover:underline">
          Rasmni olib tashlash
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}

/** "Yangi sovg'a" form: fields plus a picture, uploaded right after the gift is created. */
export function NewRewardForm() {
  const formRef = useRef<HTMLFormElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [note, setNote] = useState<{ ok?: string; error?: string }>({});
  const [pending, startTransition] = useTransition();

  return (
    <form
      ref={formRef}
      onSubmit={(e) => {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        startTransition(async () => {
          setNote({});
          const r = await createReward(undefined, data);
          if (!r?.id) return setNote({ error: r?.error ?? "Saqlab bo'lmadi." });
          const err = file ? await uploadPicture(r.id, file) : null;
          formRef.current?.reset();
          setFile(null);
          setNote(err ? { error: `Sovg'a qo'shildi, lekin rasm yuklanmadi: ${err}` } : { ok: "Sovg'a qo'shildi! 🎁" });
        });
      }}
      className="space-y-3"
    >
      <PicturePicker file={file} onPick={setFile} />
      <div className="grid grid-cols-[80px_1fr] gap-3">
        <div>
          <label className="label" htmlFor="emoji">
            Emoji
          </label>
          <input id="emoji" name="emoji" className="input text-center text-xl" defaultValue="🎁" maxLength={8} />
        </div>
        <div>
          <label className="label" htmlFor="title">
            Nomi
          </label>
          <input id="title" name="title" className="input" maxLength={80} required placeholder="Zukko stikeri" />
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label" htmlFor="price">
            Narxi (🐭 sichqon)
          </label>
          <input id="price" name="price" type="number" min={1} className="input" required placeholder="20" />
        </div>
        <div>
          <label className="label" htmlFor="stock">
            Soni
          </label>
          <input id="stock" name="stock" type="number" min={0} className="input" placeholder="cheklanmagan" />
        </div>
      </div>
      <div>
        <label className="label" htmlFor="description">
          Tavsif
        </label>
        <textarea id="description" name="description" rows={2} className="input" maxLength={300} />
      </div>
      {note.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{note.error}</p>}
      {note.ok && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">{note.ok}</p>}
      <button type="submit" disabled={pending} className="btn btn-primary w-full">
        {pending ? "Saqlanmoqda..." : "Qo'shish"}
      </button>
    </form>
  );
}

/** On a gift card: add/replace the picture, or remove it. */
export function RewardImageButtons({ rewardId, hasImage }: { rewardId: string; hasImage: boolean }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <div className="flex items-center gap-1">
      <button
        type="button"
        disabled={pending}
        onClick={() => input.current?.click()}
        className="btn btn-ghost btn-sm px-2"
        title={hasImage ? "Rasmni almashtirish" : "Rasm qo'shish"}
      >
        <ImagePlus size={16} /> {pending ? "..." : hasImage ? "" : "Rasm"}
      </button>
      {hasImage && (
        <button
          type="button"
          disabled={pending}
          onClick={() => confirm("Rasm o'chirilsinmi?") && startTransition(() => removeRewardImage(rewardId))}
          className="btn btn-ghost btn-sm px-2 hover:text-rose-600"
          title="Rasmni o'chirish"
        >
          <Trash2 size={14} />
        </button>
      )}
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          e.target.value = "";
          if (f)
            startTransition(async () => {
              setError(await uploadPicture(rewardId, f));
            });
        }}
      />
      {error && <span className="text-xs text-rose-600">{error}</span>}
    </div>
  );
}

/** Adds the ready-made gift set. */
export function AddDefaultRewardsButton({ compact = false }: { compact?: boolean }) {
  const [note, setNote] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  return (
    <div className={compact ? "" : "mt-3"}>
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const { added } = await addDefaultRewards();
            setNote(added ? `${added} ta tayyor sovg'a qo'shildi 🎁` : "Tayyor sovg'alarning hammasi allaqachon bor.");
          })
        }
        className="btn btn-outline w-full"
      >
        <Sparkles size={16} className="text-primary-text" /> {pending ? "Qo'shilmoqda..." : "Tayyor sovg'alarni qo'shish"}
      </button>
      {note && <p className="mt-1.5 text-center text-sm text-zinc-500">{note}</p>}
    </div>
  );
}
