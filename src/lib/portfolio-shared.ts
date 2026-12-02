// Portfolio types and helpers safe for client components (no database imports).
export type PortfolioKind = "image" | "video" | "link" | "game" | "folder";
export type PortfolioItem = {
  id: string;
  kind: PortfolioKind;
  title: string;
  note?: string;
  /** An outside link: the website, Scratch/game page, YouTube video or image address. */
  url?: string;
  /** An uploaded picture or video (storage path). */
  file?: string;
  /** A picture album from an uploaded folder (storage paths). */
  files?: string[];
  /** A website/game folder with an index.html, served at /pf/<id>/<entry>. */
  site?: { id: string; entry: string; paths: string[] };
  created_at: string;
};
/** What pages get: the item with a ready link to its uploaded file. */
export type ShownPortfolioItem = PortfolioItem & { fileUrl?: string; fileKind?: "image" | "video"; albumUrls?: string[] };

export const PORTFOLIO_KINDS: Record<PortfolioKind, { label: string; emoji: string }> = {
  image: { label: "Rasm", emoji: "🖼" },
  video: { label: "Video", emoji: "🎬" },
  link: { label: "Havola", emoji: "🔗" },
  game: { label: "O'yin", emoji: "🎮" },
  folder: { label: "Papka", emoji: "📁" },
};

/** Where an uploaded website folder is shown (relative to the site). */
export const sitePath = (site: { id: string; entry: string }) => `/pf/${site.id}/${site.entry.split("/").map(encodeURIComponent).join("/")}`;

/** Folder uploads: allowed files and limits. */
export const FOLDER_MAX_FILES = 80;
export const FOLDER_MAX_MB = 30;
export const FOLDER_ALBUM_MAX = 20;
export const SITE_TYPES: Record<string, string> = {
  html: "text/html; charset=utf-8", htm: "text/html; charset=utf-8", css: "text/css; charset=utf-8", js: "text/javascript; charset=utf-8",
  mjs: "text/javascript; charset=utf-8", json: "application/json", txt: "text/plain; charset=utf-8", md: "text/plain; charset=utf-8",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif", webp: "image/webp", svg: "image/svg+xml", ico: "image/x-icon",
  mp3: "audio/mpeg", wav: "audio/wav", ogg: "audio/ogg", mp4: "video/mp4", webm: "video/webm",
  woff: "font/woff", woff2: "font/woff2", ttf: "font/ttf", otf: "font/otf",
};
export const siteExt = (p: string) => (p.split(".").pop() ?? "").toLowerCase();
/** A relative path inside an uploaded folder that Storage accepts and that can't climb out. */
export const isSafeSitePath = (p: string) =>
  p.length <= 200 && !p.startsWith("/") && p.split("/").every((seg) => seg && seg !== "." && seg !== ".." && /^[\w!\-.*'() &$@=;+,]+$/.test(seg));
export const MAX_PORTFOLIO = 100;

export const isPortfolioFile = (p: string) => /^portfolio\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(p);
export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s);

/** youtube.com/watch?v=… or youtu.be/… → the embeddable player link. */
export function youtubeEmbed(url?: string) {
  if (!url) return null;
  const m = url.match(/(?:youtube\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}
/** A direct image address (shown as a picture rather than a link card). */
export const isImageUrl = (url?: string) => Boolean(url && /^https?:\/\/\S+\.(png|jpe?g|gif|webp|svg)(\?\S*)?$/i.test(url));

export function hostOf(url?: string) {
  try {
    return url ? new URL(url).hostname.replace(/^www\./, "") : "";
  } catch {
    return "";
  }
}
