import { randomUUID } from "crypto";
import { db } from "./db";

/**
 * Photos, videos, voice notes and Zuko stickers attached to chat messages and announcements.
 * Files live in a private Storage bucket and are shown through short-lived signed links.
 * No table columns: an attachment is a marker line in the text body, e.g. ⟦image:chat/…⟧ or
 * ⟦sticker:dance.love⟧, so old rows and old code keep working.
 */
export const MEDIA_BUCKET = "media";
export const MAX_MEDIA_MB = 25;

export type AttachmentKind = "image" | "video" | "audio" | "sticker";
export type Attachment = { kind: AttachmentKind; ref: string };

const MARKER = /⟦(image|video|audio|sticker):([^⟧]+)⟧\n?/g;

export function withAttachments(text: string, items: Attachment[]) {
  return items.map((a) => `⟦${a.kind}:${a.ref}⟧\n`).join("") + text;
}

/** Splits a stored body into its attachments and the plain text. */
export function parseBody(body: string): { attachments: Attachment[]; text: string } {
  const attachments: Attachment[] = [];
  const text = body.replace(MARKER, (_, kind: AttachmentKind, ref: string) => {
    attachments.push({ kind, ref });
    return "";
  });
  return { attachments, text: text.trim() };
}

const LABEL: Record<AttachmentKind, string> = { image: "📷 Rasm", video: "🎬 Video", audio: "🎤 Ovozli xabar", sticker: "🐱 Stiker" };

/** One line for previews (contact list, push notifications, Telegram). */
export function previewText(body: string) {
  const { attachments, text } = parseBody(body);
  if (text) return (attachments.length ? `${LABEL[attachments[0].kind]} · ` : "") + text;
  return attachments.length ? LABEL[attachments[0].kind] : "";
}

let ready = false;
export async function ensureMediaBucket() {
  if (ready) return;
  const { data } = await db().storage.getBucket(MEDIA_BUCKET);
  if (!data) await db().storage.createBucket(MEDIA_BUCKET, { public: false, fileSizeLimit: MAX_MEDIA_MB * 1024 * 1024 });
  ready = true;
}

const EXT: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "video/mp4": "mp4",
  "video/webm": "webm",
  "video/quicktime": "mov",
  "audio/webm": "webm",
  "audio/ogg": "ogg",
  "audio/mp4": "m4a",
  "audio/mpeg": "mp3",
};

export function kindOf(mime: string): AttachmentKind | null {
  const base = mime.split(";")[0];
  if (!EXT[base]) return null;
  return base.startsWith("image/") ? "image" : base.startsWith("video/") ? "video" : "audio";
}

export type MediaUpload = { signedUrl?: string; path?: string; kind?: AttachmentKind; error?: string };

/** A one-time upload URL for a file going into `scope/` (chat or ann). */
export async function createMediaUpload(scope: "chat" | "ann" | "portfolio", mime: string, size: number): Promise<MediaUpload> {
  const base = mime.split(";")[0];
  if (!EXT[base]) return { error: "Bu fayl turi qo'llab-quvvatlanmaydi (rasm, video yoki audio yuboring)." };
  if (size > MAX_MEDIA_MB * 1024 * 1024) return { error: `Fayl ${MAX_MEDIA_MB} MB dan katta bo'lmasin.` };
  await ensureMediaBucket();
  const path = `${scope}/${randomUUID()}.${EXT[base]}`;
  const { data, error } = await db().storage.from(MEDIA_BUCKET).createSignedUploadUrl(path);
  if (error || !data) return { error: "Yuklab bo'lmadi: " + error?.message };
  return { signedUrl: data.signedUrl, path, kind: kindOf(base)! };
}

/** Uploaded file paths a body may reference (stickers aside). */
export function isOwnMediaPath(ref: string, scope: "chat" | "ann" | "portfolio") {
  return new RegExp(`^${scope}/[0-9a-f-]{36}\\.[a-z0-9]{2,5}$`).test(ref);
}

/** Signed links (6 h) for every file referenced by these bodies: path → url. */
export async function signMedia(bodies: string[]) {
  const paths = [...new Set(bodies.flatMap((b) => parseBody(b).attachments.filter((a) => a.kind !== "sticker").map((a) => a.ref)))];
  if (paths.length === 0) return new Map<string, string>();
  const { data } = await db().storage.from(MEDIA_BUCKET).createSignedUrls(paths, 6 * 60 * 60);
  const urls = new Map<string, string>();
  for (const d of data ?? []) if (d.path && d.signedUrl) urls.set(d.path, d.signedUrl);
  return urls;
}

/** What a client component gets: the text and the attachments with ready-to-use links. */
export type ShownAttachment = { kind: AttachmentKind; url?: string; sticker?: string };
export function showBody(body: string, urls: Map<string, string>): { text: string; attachments: ShownAttachment[] } {
  const { attachments, text } = parseBody(body);
  return {
    text,
    attachments: attachments.map((a) => (a.kind === "sticker" ? { kind: a.kind, sticker: a.ref } : { kind: a.kind, url: urls.get(a.ref) })),
  };
}
