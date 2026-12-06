"use server";

import { requireUser } from "@/lib/auth";
import { createMediaUpload, type MediaUpload } from "@/lib/attachments";

/**
 * A one-time upload link for a photo, video or voice note. Chat files: any signed-in user;
 * announcement files: teachers only. The file is then referenced by its path when sending.
 */
export async function requestMediaUpload(scope: "chat" | "ann", mime: string, size: number): Promise<MediaUpload> {
  const user = await requireUser();
  if (scope === "ann" && user.role !== "teacher") return { error: "Faqat o'qituvchi." };
  if (scope !== "chat" && scope !== "ann") return { error: "bad" };
  return createMediaUpload(scope, String(mime), Number(size));
}
