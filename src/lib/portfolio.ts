import { MEDIA_BUCKET, ensureMediaBucket } from "./attachments";
import { db } from "./db";
import type { PortfolioItem, ShownPortfolioItem } from "./portfolio-shared";
export * from "./portfolio-shared";

/**
 * A student's portfolio: the works they post day by day (pictures, videos, links, games).
 * No table: one JSON list per student in the media bucket (portfolio/<userId>/index.json);
 * uploaded files sit next to it under portfolio/<uuid>.<ext> and are shown through signed links.
 */
/** Storage folder of an uploaded website. */
export const siteDir = (id: string) => `portfolio/site/${id}`;
const indexPath = (userId: string) => `portfolio/${userId}/index.json`;
const fileKind = (p: string): "image" | "video" => (/\.(mp4|webm|mov)$/.test(p) ? "video" : "image");

export async function getPortfolio(userId: string): Promise<PortfolioItem[]> {
  const { data } = await db().storage.from(MEDIA_BUCKET).download(indexPath(userId));
  if (!data) return [];
  try {
    const items = JSON.parse(await data.text()) as PortfolioItem[];
    return Array.isArray(items) ? items.sort((a, b) => b.created_at.localeCompare(a.created_at)) : [];
  } catch {
    return [];
  }
}

export async function savePortfolio(userId: string, items: PortfolioItem[]) {
  await ensureMediaBucket();
  const { error } = await db()
    .storage.from(MEDIA_BUCKET)
    .upload(indexPath(userId), JSON.stringify(items), { upsert: true, contentType: "application/json" });
  return !error;
}

/** The portfolio with signed links (valid `hours`) for uploaded files. */
export async function shownPortfolio(userId: string, hours = 6): Promise<ShownPortfolioItem[]> {
  const items = await getPortfolio(userId);
  const files = items.flatMap((i) => [i.file, ...(i.files ?? [])]).filter((f): f is string => Boolean(f));
  const urls = new Map<string, string>();
  if (files.length) {
    const { data } = await db().storage.from(MEDIA_BUCKET).createSignedUrls(files, hours * 3600);
    for (const d of data ?? []) if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
  }
  return items.map((i) => ({
    ...i,
    ...(i.file && { fileUrl: urls.get(i.file), fileKind: fileKind(i.file) }),
    ...(i.files?.length && { albumUrls: i.files.map((f) => urls.get(f)).filter((u): u is string => Boolean(u)) }),
  }));
}

