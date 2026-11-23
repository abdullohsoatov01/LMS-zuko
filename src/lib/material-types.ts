/** Material helpers safe for client components (no database access). */

export const MAX_MATERIAL_MB = 50;

export type MaterialView = {
  id: string;
  lesson_id: string;
  kind: "file" | "link";
  title: string;
  href: string | null;
  mime: string | null;
  size: number | null;
  /** "pdf" | "video" | "slides" | "image" | "doc" | "youtube" | "link" */
  type: string;
};

export function formatSize(bytes: number | null) {
  if (!bytes) return "";
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}
