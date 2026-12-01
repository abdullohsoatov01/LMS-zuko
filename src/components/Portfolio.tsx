"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink, Plus, Trash2, Upload, X } from "lucide-react";
import { addPortfolioItem, deletePortfolioItem, requestPortfolioUpload } from "@/app/(app)/profile/portfolio-actions";
import { PORTFOLIO_KINDS, hostOf, isImageUrl, youtubeEmbed, type PortfolioKind, type ShownPortfolioItem } from "@/lib/portfolio-shared";

const dateLabel = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
};

/** One work: picture / video / link card, with its title, note and date. */
function PortfolioCard({ item, onDelete }: { item: ShownPortfolioItem; onDelete?: () => void }) {
  const k = PORTFOLIO_KINDS[item.kind];
  const yt = youtubeEmbed(item.url);
  const picture = item.fileKind === "image" ? item.fileUrl : isImageUrl(item.url) ? item.url : undefined;
  return (
    <article className="card flex flex-col overflow-hidden">
      {item.fileKind === "video" && item.fileUrl ? (
        <video src={item.fileUrl} controls playsInline preload="metadata" className="aspect-video w-full bg-black object-contain" />
      ) : yt ? (
        <iframe src={yt} title={item.title} className="aspect-video w-full" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen loading="lazy" />
      ) : picture ? (
        <a href={picture} target="_blank" rel="noreferrer" className="block bg-zinc-100">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={picture} alt={item.title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
        </a>
      ) : (
        <a
          href={item.url}
          target="_blank"
          rel="noreferrer"
          className={`flex aspect-[4/3] flex-col items-center justify-center gap-2 text-white ${item.kind === "game" ? "bg-gradient-to-br from-violet-500 to-fuchsia-500" : "bg-gradient-to-br from-sky-500 to-indigo-500"}`}
        >
          <span className="text-5xl">{k.emoji}</span>
          <span className="max-w-[90%] truncate text-sm font-semibold opacity-90">{hostOf(item.url)}</span>
        </a>
      )}
      <div className="flex flex-1 flex-col gap-1 p-3">
        <div className="flex items-start gap-2">
          <h3 className="min-w-0 flex-1 font-semibold leading-snug text-zinc-900">{item.title}</h3>
          {onDelete && (
            <button type="button" onClick={onDelete} className="-m-1 rounded-lg p-1.5 text-zinc-400 hover:bg-rose-50 hover:text-rose-600" aria-label="O'chirish">
              <Trash2 size={15} />
            </button>
          )}
        </div>
        {item.note && <p className="whitespace-pre-line text-sm text-zinc-600">{item.note}</p>}
        <div className="mt-auto flex items-center justify-between gap-2 pt-1 text-xs text-zinc-500">
          <span>
            {k.emoji} {k.label} · {dateLabel(item.created_at)}
          </span>
          {item.url && !yt && (
            <a href={item.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary">
              {item.kind === "game" ? "O'ynash" : "Ochish"} <ExternalLink size={12} />
            </a>
          )}
        </div>
      </div>
    </article>
  );
}

const KIND_HINT: Record<PortfolioKind, string> = {
  image: "Chizgan rasming, sayt skrinshoti, dizayn…",
  video: "Video fayl yoki YouTube havolasi",
  link: "Qilgan saytingiz, loyiha, GitHub…",
  game: "Scratch yoki boshqa o'yiningiz havolasi",
};

function AddForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [kind, setKind] = useState<PortfolioKind>("image");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const canFile = kind === "image" || kind === "video" || kind === "game";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      let path: string | undefined;
      if (file && canFile) {
        const r = await requestPortfolioUpload(file.type, file.size);
        if (!r.signedUrl || !r.path) throw new Error(r.error ?? "Yuklab bo'lmadi.");
        const res = await fetch(r.signedUrl, { method: "PUT", headers: { "Content-Type": file.type }, body: file });
        if (!res.ok) throw new Error("Fayl yuklanmadi, qaytadan urinib ko'ring.");
        path = r.path;
      }
      const r = await addPortfolioItem({ kind, title, note, url, file: path });
      if (r.error) throw new Error(r.error);
      router.refresh();
      onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Xatolik.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="card mb-4 space-y-3 p-4">
      <div className="grid grid-cols-4 gap-2">
        {(Object.keys(PORTFOLIO_KINDS) as PortfolioKind[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setKind(k)}
            className={`flex flex-col items-center gap-0.5 rounded-xl border-2 py-2 text-xs font-semibold transition ${kind === k ? "border-primary bg-primary/10 text-primary" : "border-zinc-200 text-zinc-600 hover:border-zinc-300"}`}
          >
            <span className="text-xl">{PORTFOLIO_KINDS[k].emoji}</span>
            {PORTFOLIO_KINDS[k].label}
          </button>
        ))}
      </div>
      <p className="text-xs text-zinc-500">{KIND_HINT[kind]}</p>
      <div>
        <label className="label" htmlFor="pf-title">Sarlavha</label>
        <input id="pf-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} placeholder="Masalan: Mening birinchi saytim" required />
      </div>
      {canFile && (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-zinc-300 px-3 py-3 text-sm text-zinc-600 hover:border-primary">
          <Upload size={18} className="shrink-0 text-primary" />
          <span className="min-w-0 flex-1 truncate">{file ? file.name : kind === "video" ? "Video yuklash (25 MB gacha)" : kind === "game" ? "Muqova rasmi (ixtiyoriy)" : "Rasm yuklash"}</span>
          {file && (
            <button type="button" onClick={(e) => { e.preventDefault(); setFile(null); }} className="text-zinc-400 hover:text-rose-600" aria-label="Olib tashlash">
              <X size={16} />
            </button>
          )}
          <input type="file" className="hidden" accept={kind === "video" ? "video/mp4,video/webm,video/quicktime" : "image/*"} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        </label>
      )}
      <div>
        <label className="label" htmlFor="pf-url">{kind === "image" ? "Yoki rasm havolasi" : kind === "video" ? "Yoki YouTube havolasi" : "Havola"}</label>
        <input id="pf-url" className="input" type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
      </div>
      <div>
        <label className="label" htmlFor="pf-note">Izoh (ixtiyoriy)</label>
        <textarea id="pf-note" className="input min-h-[70px]" value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} placeholder="Nima qildingiz, nimani o'rgandingiz?" />
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onDone} className="btn flex-1">Bekor qilish</button>
        <button type="submit" disabled={busy} className="btn btn-primary flex-[2]">
          {busy ? "Saqlanmoqda..." : "Portfolioga qo'shish"}
        </button>
      </div>
    </form>
  );
}

/** The portfolio grid; with `editable` the owner can add and delete works. */
export function Portfolio({ items, editable = false }: { items: ShownPortfolioItem[]; editable?: boolean }) {
  const router = useRouter();
  const [adding, setAdding] = useState(false);
  const [, startTransition] = useTransition();

  function remove(id: string) {
    if (!confirm("Bu ishni portfoliodan o'chirasizmi?")) return;
    startTransition(async () => {
      const r = await deletePortfolioItem(id);
      if (r.error) alert(r.error);
      router.refresh();
    });
  }

  return (
    <div>
      {editable && !adding && (
        <button type="button" onClick={() => setAdding(true)} className="btn btn-primary mb-4 w-full sm:w-auto">
          <Plus size={16} /> Ish qo'shish
        </button>
      )}
      {editable && adding && <AddForm onDone={() => setAdding(false)} />}
      {items.length === 0 ? (
        <p className="rounded-xl bg-zinc-50 px-4 py-6 text-center text-sm text-zinc-500">
          {editable ? "Hali ish yo'q. Bugun qilgan ishingizni joylang: rasm, sayt, o'yin yoki video 🚀" : "Hali portfolioga ish qo'shilmagan."}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((it) => (
            <PortfolioCard key={it.id} item={it} onDelete={editable ? () => remove(it.id) : undefined} />
          ))}
        </div>
      )}
    </div>
  );
}
