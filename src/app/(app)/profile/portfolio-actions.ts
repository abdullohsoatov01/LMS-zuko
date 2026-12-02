"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { MEDIA_BUCKET, createMediaUpload, type MediaUpload } from "@/lib/attachments";
import { db } from "@/lib/db";
import { escapeTg, notifyParents } from "@/lib/notify";
import {
  MAX_PORTFOLIO,
  PORTFOLIO_KINDS,
  FOLDER_ALBUM_MAX,
  FOLDER_MAX_FILES,
  FOLDER_MAX_MB,
  SITE_TYPES,
  getPortfolio,
  isPortfolioFile,
  isSafeSitePath,
  isUuid,
  savePortfolio,
  siteDir,
  siteExt,
  type PortfolioItem,
  type PortfolioKind,
} from "@/lib/portfolio";

export type PortfolioResult = { error?: string };

/** A one-time upload link for a portfolio picture or video. */
export async function requestPortfolioUpload(mime: string, size: number): Promise<MediaUpload> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Portfolio o'quvchilar uchun." };
  if (!/^(image|video)\//.test(String(mime))) return { error: "Rasm yoki video yuklang." };
  return createMediaUpload("portfolio", String(mime), Number(size));
}

export type FolderUpload = { error?: string; id?: string; uploads?: { path: string; signedUrl: string }[] };

/**
 * Upload links for a website folder (it must have an index.html): every file goes to
 * portfolio/site/<id>/<its path inside the folder>, so the pages' relative links keep working.
 */
export async function requestFolderUpload(files: { path: string; size: number }[]): Promise<FolderUpload> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Portfolio o'quvchilar uchun." };
  if (!Array.isArray(files) || files.length === 0) return { error: "Papka bo'sh." };
  if (files.length > FOLDER_MAX_FILES) return { error: `Papkada ${FOLDER_MAX_FILES} tadan ko'p fayl bo'lmasin.` };
  const total = files.reduce((n, f) => n + Number(f.size || 0), 0);
  if (total > FOLDER_MAX_MB * 1024 * 1024) return { error: `Papka ${FOLDER_MAX_MB} MB dan katta bo'lmasin.` };
  const bad = files.find((f) => !isSafeSitePath(String(f.path)) || !SITE_TYPES[siteExt(String(f.path))]);
  if (bad) return { error: `Bu fayl yuklanmaydi: ${String(bad.path).slice(0, 80)} (nomi lotincha bo'lsin; html, css, js, rasm, ovoz, shrift)` };
  if (!files.some((f) => /(^|\/)index\.html?$/i.test(f.path))) return { error: "Papkada index.html yo'q." };
  const id = randomUUID();
  const uploads: { path: string; signedUrl: string }[] = [];
  for (const f of files) {
    const { data, error } = await db().storage.from(MEDIA_BUCKET).createSignedUploadUrl(`${siteDir(id)}/${f.path}`);
    if (error || !data) return { error: "Yuklab bo'lmadi: " + (error?.message ?? "") };
    uploads.push({ path: f.path, signedUrl: data.signedUrl });
  }
  return { id, uploads };
}

export async function addPortfolioItem(input: {
  kind: PortfolioKind;
  title: string;
  note?: string;
  url?: string;
  file?: string;
  files?: string[];
  site?: { id: string; entry: string; paths: string[] };
}): Promise<PortfolioResult> {
  const user = await requireUser();
  if (user.role !== "student") return { error: "Portfolio o'quvchilar uchun." };
  const kind = input.kind in PORTFOLIO_KINDS ? input.kind : null;
  const title = String(input.title ?? "").trim().slice(0, 80);
  const note = String(input.note ?? "").trim().slice(0, 400);
  const url = String(input.url ?? "").trim().slice(0, 500);
  const file = input.file ? String(input.file) : "";
  if (!kind) return { error: "Turini tanlang." };
  if (!title) return { error: "Sarlavha yozing." };
  if (url && !/^https?:\/\/[^\s]+\.[^\s]+$/i.test(url)) return { error: "Havola https:// bilan boshlansin." };
  if (file && !isPortfolioFile(file)) return { error: "Fayl topilmadi, qaytadan yuklang." };
  if ((kind === "image" || kind === "video") && !file && !url) return { error: kind === "image" ? "Rasm yuklang yoki rasm havolasini qo'ying." : "Video yuklang yoki YouTube havolasini qo'ying." };
  const files = Array.isArray(input.files) ? input.files.map(String).slice(0, FOLDER_ALBUM_MAX) : [];
  if (files.some((f) => !isPortfolioFile(f))) return { error: "Rasmlar topilmadi, qaytadan yuklang." };
  const site = input.site && isUuid(String(input.site.id)) && isSafeSitePath(String(input.site.entry))
    ? { id: String(input.site.id), entry: String(input.site.entry), paths: (input.site.paths ?? []).map(String).filter(isSafeSitePath).slice(0, FOLDER_MAX_FILES) }
    : undefined;
  if (kind === "folder" && !site && files.length === 0) return { error: "Papkani tanlang." };
  if ((kind === "link" || kind === "game") && !url && !site) return { error: "Havolani qo'ying." };

  const items = await getPortfolio(user.id);
  if (items.length >= MAX_PORTFOLIO) return { error: `Portfolio to'ldi (${MAX_PORTFOLIO} ta). Eskisini o'chiring.` };
  const item: PortfolioItem = { id: randomUUID(), kind, title, created_at: new Date().toISOString(), ...(note && { note }), ...(url && { url }), ...(file && { file }), ...(files.length && { files }), ...(site && { site }) };
  if (!(await savePortfolio(user.id, [item, ...items]))) return { error: "Saqlab bo'lmadi, qaytadan urinib ko'ring." };

  const k = PORTFOLIO_KINDS[kind];
  await notifyParents([
    {
      userId: user.id,
      text: `🎨 <b>Portfolioga yangi ish!</b>\n\n<b>${escapeTg(user.full_name)}</b> yangi ish joyladi:\n${k.emoji} <b>${escapeTg(title)}</b>${note ? `\n<i>${escapeTg(note.slice(0, 150))}</i>` : ""}\n\nKo'rish: «🎨 Portfolio» tugmasini bosing 👇`,
    },
  ]).catch(() => {});
  revalidatePath("/profile");
  return {};
}

export async function deletePortfolioItem(id: string): Promise<PortfolioResult> {
  const user = await requireUser();
  const items = await getPortfolio(user.id);
  const item = items.find((i) => i.id === id);
  if (!item) return { error: "Topilmadi." };
  if (!(await savePortfolio(user.id, items.filter((i) => i.id !== id)))) return { error: "O'chirib bo'lmadi." };
  const gone = [item.file, ...(item.files ?? []), ...(item.site?.paths.map((p) => `${siteDir(item.site!.id)}/${p}`) ?? [])].filter((f): f is string => Boolean(f));
  if (gone.length) await db().storage.from(MEDIA_BUCKET).remove(gone);
  revalidatePath("/profile");
  return {};
}
