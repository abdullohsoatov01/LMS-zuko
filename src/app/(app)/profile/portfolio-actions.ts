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
  getPortfolio,
  isPortfolioFile,
  savePortfolio,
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

export async function addPortfolioItem(input: { kind: PortfolioKind; title: string; note?: string; url?: string; file?: string }): Promise<PortfolioResult> {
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
  if ((kind === "link" || kind === "game") && !url) return { error: "Havolani qo'ying." };

  const items = await getPortfolio(user.id);
  if (items.length >= MAX_PORTFOLIO) return { error: `Portfolio to'ldi (${MAX_PORTFOLIO} ta). Eskisini o'chiring.` };
  const item: PortfolioItem = { id: randomUUID(), kind, title, created_at: new Date().toISOString(), ...(note && { note }), ...(url && { url }), ...(file && { file }) };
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
  if (item.file) await db().storage.from(MEDIA_BUCKET).remove([item.file]);
  revalidatePath("/profile");
  return {};
}
