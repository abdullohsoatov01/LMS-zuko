"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, ExternalLink, FolderUp, Plus, Trash2, Upload, X } from "lucide-react";
import { addPortfolioItem, deletePortfolioItem, requestFolderUpload, requestPortfolioUpload } from "@/app/(app)/profile/portfolio-actions";
import {
  FOLDER_ALBUM_MAX,
  PORTFOLIO_KINDS,
  SITE_TYPES,
  hostOf,
  isImageUrl,
  sitePath,
  siteExt,
  youtubeEmbed,
  type PortfolioKind,
  type ShownPortfolioItem,
} from "@/lib/portfolio-shared";

/** Pictures from a folder: one at a time with arrows and a counter. */
function Album({ urls, title }: { urls: string[]; title: string }) {
  const [i, setI] = useState(0);
  const go = (d: number) => setI((v) => (v + d + urls.length) % urls.length);
  return (
    <div className="relative bg-zinc-100">
      <a href={urls[i]} target="_blank" rel="noreferrer">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={urls[i]} alt={title} loading="lazy" className="aspect-[4/3] w-full object-cover" />
      </a>
      {urls.length > 1 && (
        <>
          <button type="button" onClick={() => go(-1)} className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-1.5 text-white" aria-label="Oldingi"><ChevronLeft size={18} /></button>
          <button type="button" onClick={() => go(1)} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/45 p-1.5 text-white" aria-label="Keyingi"><ChevronRight size={18} /></button>
          <span className="absolute bottom-2 right-2 rounded-full bg-black/55 px-2 py-0.5 text-xs font-semibold text-white">{i + 1} / {urls.length}</span>
        </>
      )}
    </div>
  );
}

const dateLabel = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, "0")}.${String(d.getMonth() + 1).padStart(2, "0")}.${d.getFullYear()}`;
};

/** One work: picture / video / link card, with its title, note and date. */
function PortfolioCard({ item, onDelete }: { item: ShownPortfolioItem; onDelete?: () => void }) {
  const k = PORTFOLIO_KINDS[item.kind];
  const yt = youtubeEmbed(item.url);
  const picture = item.fileKind === "image" ? item.fileUrl : isImageUrl(item.url) ? item.url : undefined;
  const site = item.site ? sitePath(item.site) : undefined;
  const openUrl = site ?? item.url;
  return (
    <article className="card flex flex-col overflow-hidden">
      {site ? (
        <a href={site} target="_blank" rel="noreferrer" className="relative block aspect-[4/3] overflow-hidden bg-white">
          <iframe src={site} title={item.title} sandbox="allow-scripts" loading="lazy" tabIndex={-1} className="pointer-events-none absolute left-0 top-0 h-[200%] w-[200%] origin-top-left scale-50 border-0" />
          <span className="absolute bottom-2 left-2 rounded-full bg-black/60 px-2 py-0.5 text-xs font-semibold text-white">📁 {item.site!.paths.length} fayl</span>
        </a>
      ) : item.albumUrls?.length ? (
        <Album urls={item.albumUrls} title={item.title} />
      ) : item.fileKind === "video" && item.fileUrl ? (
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
          {openUrl && !yt && (
            <a href={openUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary">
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
  folder: "Sayt yoki o'yin papkasi (index.html bilan) — ochiladigan sayt bo'ladi. Rasmlar papkasi — albom.",
};

/** Files picked as a folder, with their path inside it (the top folder name dropped), junk left out. */
function folderEntries(list: File[]) {
  return list
    .map((f) => ({ file: f, path: (f.webkitRelativePath || f.name).split("/").slice(1).join("/") || f.name }))
    .filter((e) => !e.path.split("/").some((seg) => seg.startsWith(".") || seg === "node_modules" || seg === "__MACOSX"));
}

function AddForm({ onDone }: { onDone: () => void }) {
  const router = useRouter();
  const [kind, setKind] = useState<PortfolioKind>("image");
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [folder, setFolder] = useState<File[]>([]);
  const [progress, setProgress] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const canFile = kind === "image" || kind === "video" || kind === "game";

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (kind === "folder") {
        const entries = folderEntries(folder);
        const index = entries.filter((e) => /(^|\/)index\.html?$/i.test(e.path)).sort((a, b) => a.path.split("/").length - b.path.split("/").length)[0];
        if (index) {
          const site = entries.filter((e) => SITE_TYPES[siteExt(e.path)]);
          const r = await requestFolderUpload(site.map((e) => ({ path: e.path, size: e.file.size })));
          if (r.error || !r.id || !r.uploads) throw new Error(r.error ?? "Yuklab bo'lmadi.");
          let n = 0;
          for (const u of r.uploads) {
            const e = site.find((x) => x.path === u.path)!;
            setProgress(`Yuklanmoqda: ${++n} / ${r.uploads.length}`);
            const res = await fetch(u.signedUrl, { method: "PUT", headers: { "Content-Type": SITE_TYPES[siteExt(e.path)] }, body: e.file });
            if (!res.ok) throw new Error(`Yuklanmadi: ${e.path}`);
          }
          const saved = await addPortfolioItem({ kind, title, note, site: { id: r.id, entry: index.path, paths: site.map((e) => e.path) } });
          if (saved.error) throw new Error(saved.error);
        } else {
          const pics = entries.filter((e) => e.file.type.startsWith("image/")).slice(0, FOLDER_ALBUM_MAX);
          if (pics.length === 0) throw new Error("Papkada index.html ham, rasm ham yo'q.");
          const paths: string[] = [];
          for (const e of pics) {
            setProgress(`Yuklanmoqda: ${paths.length + 1} / ${pics.length}`);
            const r = await requestPortfolioUpload(e.file.type, e.file.size);
            if (!r.signedUrl || !r.path) throw new Error(r.error ?? "Yuklab bo'lmadi.");
            const res = await fetch(r.signedUrl, { method: "PUT", headers: { "Content-Type": e.file.type }, body: e.file });
            if (!res.ok) throw new Error(`Yuklanmadi: ${e.path}`);
            paths.push(r.path);
          }
          const saved = await addPortfolioItem({ kind, title, note, files: paths });
          if (saved.error) throw new Error(saved.error);
        }
        router.refresh();
        onDone();
        return;
      }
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
      setProgress("");
    }
  }

  return (
    <form onSubmit={submit} className="card mb-4 space-y-3 p-4">
      <div className="grid grid-cols-5 gap-1.5">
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
      {kind === "folder" && (
        <label className="flex cursor-pointer items-center gap-3 rounded-xl border-2 border-dashed border-zinc-300 px-3 py-4 text-sm text-zinc-600 hover:border-primary">
          <FolderUp size={20} className="shrink-0 text-primary" />
          <span className="min-w-0 flex-1">
            {folder.length ? (
              <>
                <b className="text-zinc-800">{(folder[0].webkitRelativePath || "").split("/")[0] || "Papka"}</b> · {folderEntries(folder).length} fayl
                {folderEntries(folder).some((e) => /(^|\/)index\.html?$/i.test(e.path)) ? " · 🌐 sayt bo'ladi" : " · 🖼 albom bo'ladi"}
              </>
            ) : (
              "Papkani tanlash (30 MB gacha)"
            )}
          </span>
          <input
            type="file"
            className="hidden"
            multiple
            // Non-standard but supported by every current browser: pick a whole folder.
            {...({ webkitdirectory: "", directory: "" } as Record<string, string>)}
            onChange={(e) => setFolder(Array.from(e.target.files ?? []))}
          />
        </label>
      )}
      {kind !== "folder" && (
        <div>
          <label className="label" htmlFor="pf-url">{kind === "image" ? "Yoki rasm havolasi" : kind === "video" ? "Yoki YouTube havolasi" : "Havola"}</label>
          <input id="pf-url" className="input" type="url" inputMode="url" value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://" />
        </div>
      )}
      <div>
        <label className="label" htmlFor="pf-note">Izoh (ixtiyoriy)</label>
        <textarea id="pf-note" className="input min-h-[70px]" value={note} onChange={(e) => setNote(e.target.value)} maxLength={400} placeholder="Nima qildingiz, nimani o'rgandingiz?" />
      </div>
      {error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm font-medium text-rose-600">{error}</p>}
      <div className="flex gap-2">
        <button type="button" onClick={onDone} className="btn flex-1">Bekor qilish</button>
        <button type="submit" disabled={busy} className="btn btn-primary flex-[2]">
          {busy ? progress || "Saqlanmoqda..." : "Portfolioga qo'shish"}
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
