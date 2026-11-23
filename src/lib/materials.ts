import { db, type MaterialRow } from "./db";
import type { MaterialView } from "./material-types";

export { MAX_MATERIAL_MB, formatSize } from "./material-types";
export const MATERIALS_BUCKET = "materials";

export function materialType(m: Pick<MaterialRow, "kind" | "mime" | "url" | "title">) {
  if (m.kind === "link") return /youtu\.?be/.test(m.url ?? "") ? "youtube" : "link";
  const mime = m.mime ?? "";
  const name = m.title.toLowerCase();
  if (mime === "application/pdf" || name.endsWith(".pdf")) return "pdf";
  if (mime.startsWith("video/")) return "video";
  if (mime.startsWith("image/")) return "image";
  if (/presentation|powerpoint/.test(mime) || /\.(pptx?|key|odp)$/.test(name)) return "slides";
  return "doc";
}

/** Materials of a course's lessons; uploaded files get a link that works for 2 hours. */
export async function getMaterials(courseId: string, lessonIds?: string[]): Promise<MaterialView[]> {
  let query = db().from("lesson_materials").select("*").eq("course_id", courseId).order("created_at");
  if (lessonIds) {
    if (lessonIds.length === 0) return [];
    query = query.in("lesson_id", lessonIds);
  }
  const { data, error } = await query;
  if (error) return [];
  const rows = (data ?? []) as MaterialRow[];
  const paths = rows.filter((r) => r.kind === "file" && r.path).map((r) => r.path!);
  const signed = new Map<string, string>();
  if (paths.length) {
    const { data: urls } = await db().storage.from(MATERIALS_BUCKET).createSignedUrls(paths, 60 * 60 * 2);
    for (const u of urls ?? []) if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
  }
  return rows.map((r) => ({
    id: r.id,
    lesson_id: r.lesson_id,
    kind: r.kind,
    title: r.title,
    href: r.kind === "link" ? r.url : (signed.get(r.path ?? "") ?? null),
    mime: r.mime,
    size: r.size,
    type: materialType(r),
  }));
}
