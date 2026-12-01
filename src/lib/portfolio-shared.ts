// Portfolio types and helpers safe for client components (no database imports).
export type PortfolioKind = "image" | "video" | "link" | "game";
export type PortfolioItem = {
  id: string;
  kind: PortfolioKind;
  title: string;
  note?: string;
  /** An outside link: the website, Scratch/game page, YouTube video or image address. */
  url?: string;
  /** An uploaded picture or video (storage path). */
  file?: string;
  created_at: string;
};
/** What pages get: the item with a ready link to its uploaded file. */
export type ShownPortfolioItem = PortfolioItem & { fileUrl?: string; fileKind?: "image" | "video" };

export const PORTFOLIO_KINDS: Record<PortfolioKind, { label: string; emoji: string }> = {
  image: { label: "Rasm", emoji: "🖼" },
  video: { label: "Video", emoji: "🎬" },
  link: { label: "Havola", emoji: "🔗" },
  game: { label: "O'yin", emoji: "🎮" },
};
export const MAX_PORTFOLIO = 100;

export const isPortfolioFile = (p: string) => /^portfolio\/[0-9a-f-]{36}\.[a-z0-9]{2,5}$/.test(p);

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
