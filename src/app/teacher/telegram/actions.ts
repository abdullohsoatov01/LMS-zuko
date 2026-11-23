"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { telegramApi } from "@/lib/notify";
import { webhookSecret } from "@/lib/telegram";

/** Points the bot's webhook at this site (the domain the teacher is using right now). */
export async function connectWebhook(): Promise<{ error?: string; ok?: boolean }> {
  await requireTeacher();
  if (!process.env.TELEGRAM_BOT_TOKEN) return { error: "TELEGRAM_BOT_TOKEN kiritilmagan." };
  const host = (await headers()).get("host");
  if (!host || /^(localhost|127\.|192\.168\.)/.test(host)) {
    return { error: "Webhook faqat internetdagi sayt (https) uchun ishlaydi. Vercel'dagi saytdan bosing." };
  }
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || `https://${host}`;
  const r = await telegramApi("setWebhook", {
    url: `${base}/api/telegram`,
    secret_token: webhookSecret(),
    allowed_updates: ["message"],
    drop_pending_updates: true,
  });
  if (!r?.ok) return { error: r?.description ?? "Telegram javob bermadi." };
  await telegramApi("setMyCommands", {
    commands: [
      { command: "start", description: "Farzandni ulash" },
      { command: "kabinet", description: "Ota-ona kabineti" },
      { command: "stop", description: "Xabarlarni o'chirish" },
    ],
  });
  revalidatePath("/teacher/telegram");
  return { ok: true };
}
