"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { FileText, Film, Image as ImageIcon, Link2, Paperclip, Presentation, Trash2, Upload, Youtube } from "lucide-react";
import {
  addLinkMaterial,
  createMaterialUpload,
  deleteMaterial,
  saveFileMaterial,
} from "@/app/(app)/courses/materials-actions";
import { MAX_MATERIAL_MB, formatSize, type MaterialView } from "@/lib/material-types";

const ICON: Record<string, React.ReactNode> = {
  pdf: <FileText size={16} className="text-rose-500" />,
  video: <Film size={16} className="text-violet-500" />,
  youtube: <Youtube size={16} className="text-red-600" />,
  slides: <Presentation size={16} className="text-amber-500" />,
  image: <ImageIcon size={16} className="text-sky-500" />,
  doc: <Paperclip size={16} className="text-zinc-500" />,
  link: <Link2 size={16} className="text-emerald-600" />,
};

/** Uploads straight to Supabase Storage with the signed URL (same request the Supabase client makes). */
async function uploadTo(signedUrl: string, file: File) {
  const body = new FormData();
  body.append("cacheControl", "3600");
  body.append("", file);
  const res = await fetch(signedUrl, { method: "PUT", body, headers: { "x-upsert": "false" } });
  if (!res.ok) throw new Error(await res.text());
}

export function LessonMaterials({
  courseId,
  lessonId,
  materials,
  canEdit,
}: {
  courseId: string;
  lessonId: string;
  materials: MaterialView[];
  canEdit: boolean;
}) {
  const router = useRouter();
  const [adding, setAdding] = useState<"none" | "link">("none");
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const fileInput = useRef<HTMLInputElement>(null);
  const [link, setLink] = useState({ title: "", url: "" });

  if (!canEdit && materials.length === 0) return null;

  function upload(files: FileList) {
    setError(null);
    startTransition(async () => {
      for (const file of Array.from(files)) {
        if (file.size > MAX_MATERIAL_MB * 1024 * 1024) {
          setError(`«${file.name}» ${MAX_MATERIAL_MB} MB dan katta. Videoni YouTube'ga yuklab, havolasini qo'shing.`);
          continue;
        }
        setProgress(`Yuklanmoqda: ${file.name}`);
        try {
          const target = await createMaterialUpload(courseId, lessonId, file.name, file.size);
          if ("error" in target) {
            setError(target.error ?? "Xato");
            continue;
          }
          await uploadTo(target.signedUrl!, file);
          const saved = await saveFileMaterial(courseId, lessonId, target.path!, file.name, file.type, file.size);
          if (saved.error) setError(saved.error);
        } catch {
          setError(`«${file.name}» ni yuklab bo'lmadi.`);
        }
      }
      setProgress(null);
      router.refresh();
    });
  }

  function saveLink() {
    setError(null);
    startTransition(async () => {
      const r = await addLinkMaterial(courseId, lessonId, link.title, link.url);
      if (r.error) return setError(r.error);
      setLink({ title: "", url: "" });
      setAdding("none");
      router.refresh();
    });
  }

  return (
    <div className="mt-3 rounded-lg border border-zinc-200 bg-zinc-50/60 p-3">
      <div className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Materiallar</div>
      {materials.length === 0 ? (
        <p className="text-sm text-zinc-400">Hali material yo'q.</p>
      ) : (
        <ul className="space-y-1">
          {materials.map((m) => (
            <li key={m.id} className="flex items-center gap-2">
              {ICON[m.type] ?? ICON.doc}
              {m.href ? (
                <a
                  href={m.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-w-0 flex-1 truncate text-sm font-medium text-zinc-800 hover:text-primary-text hover:underline"
                >
                  {m.title}
                </a>
              ) : (
                <span className="min-w-0 flex-1 truncate text-sm text-zinc-500">{m.title}</span>
              )}
              {m.size ? <span className="text-xs text-zinc-400">{formatSize(m.size)}</span> : null}
              {canEdit && (
                <button
                  type="button"
                  className="rounded p-1 text-zinc-400 hover:bg-rose-50 hover:text-rose-600"
                  title="O'chirish"
                  disabled={pending}
                  onClick={() => {
                    if (confirm(`«${m.title}» o'chirilsinmi?`)) startTransition(async () => {
                      await deleteMaterial(m.id);
                      router.refresh();
                    });
                  }}
                >
                  <Trash2 size={14} />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}

      {canEdit && (
        <div className="mt-3 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button type="button" className="btn btn-outline btn-sm" disabled={pending} onClick={() => fileInput.current?.click()}>
              <Upload size={14} /> Fayl (PDF, video, taqdimot)
            </button>
            <button type="button" className="btn btn-outline btn-sm" disabled={pending} onClick={() => setAdding(adding === "link" ? "none" : "link")}>
              <Link2 size={14} /> Havola / YouTube
            </button>
            <input
              ref={fileInput}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.ppt,.pptx,.doc,.docx,.xls,.xlsx,.txt,.zip,image/*,video/*,audio/*"
              onChange={(e) => {
                if (e.target.files?.length) upload(e.target.files);
                e.target.value = "";
              }}
            />
          </div>
          {adding === "link" && (
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                className="input h-9"
                placeholder="Nomi (ixtiyoriy)"
                value={link.title}
                onChange={(e) => setLink({ ...link, title: e.target.value })}
              />
              <input
                className="input h-9"
                placeholder="https://youtube.com/..."
                value={link.url}
                onChange={(e) => setLink({ ...link, url: e.target.value })}
              />
              <button type="button" className="btn btn-primary btn-sm" disabled={pending || !link.url} onClick={saveLink}>
                Qo'shish
              </button>
            </div>
          )}
          {progress && <p className="text-xs text-zinc-500">{progress}</p>}
          {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
        </div>
      )}
    </div>
  );
}
