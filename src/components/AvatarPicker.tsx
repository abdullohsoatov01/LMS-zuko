"use client";

import { useOptimistic, useRef, useState, useTransition } from "react";
import { Camera } from "lucide-react";
import { setAvatar, uploadAvatarPhoto } from "@/app/(app)/profile/actions";
import { AVATARS } from "@/lib/avatars";
import { Avatar, isPhotoAvatar } from "./Avatar";

/** Crops the picture to a centered square and shrinks it to 256px WebP in the browser. */
async function toSquareWebp(file: File): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = reject;
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = 256;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, 256, 256);
    let out = canvas.toDataURL("image/webp", 0.85);
    // Safari before 16 can't encode WebP and silently returns PNG: JPEG is smaller then.
    if (!out.startsWith("data:image/webp")) out = canvas.toDataURL("image/jpeg", 0.85);
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function AvatarPicker({ current }: { current: string }) {
  const [avatar, setOptimistic] = useOptimistic(current);
  const [, startTransition] = useTransition();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  function pick(a: string) {
    startTransition(async () => {
      setOptimistic(a);
      await setAvatar(a);
    });
  }

  async function onFile(file: File | undefined) {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith("image/")) return setError("Faqat rasm tanlang.");
    setBusy(true);
    try {
      const dataUrl = await toSquareWebp(file);
      startTransition(async () => {
        setOptimistic(dataUrl);
        const r = await uploadAvatarPhoto(dataUrl);
        if (r.error) setError(r.error);
      });
    } catch {
      setError("Rasmni o'qib bo'lmadi, boshqasini tanlang.");
    } finally {
      setBusy(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  const photo = isPhotoAvatar(avatar) || avatar.startsWith("data:image");

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-3">
        <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full border border-zinc-200 bg-surface text-4xl">
          {avatar.startsWith("data:image") ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={avatar} alt="" className="h-full w-full object-cover" />
          ) : (
            <Avatar value={avatar} className="!h-full !w-full" />
          )}
        </span>
        <button type="button" disabled={busy} onClick={() => fileRef.current?.click()} className="btn btn-primary btn-sm">
          <Camera size={15} /> {busy ? "Yuklanmoqda..." : photo ? "Boshqa rasm" : "O'z rasmimni qo'yish"}
        </button>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
        <span className="text-xs text-zinc-500">yoki pastdan emoji tanlang</span>
      </div>
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <div className="grid grid-cols-6 gap-2 sm:grid-cols-8 md:grid-cols-12">
        {AVATARS.map((a) => (
          <button
            key={a}
            type="button"
            onClick={() => pick(a)}
            className={`flex aspect-square items-center justify-center rounded-lg border text-2xl transition hover:bg-zinc-50 ${
              a === avatar ? "border-primary bg-primary-soft ring-2 ring-primary-ring" : "border-zinc-200 bg-surface"
            }`}
          >
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}
