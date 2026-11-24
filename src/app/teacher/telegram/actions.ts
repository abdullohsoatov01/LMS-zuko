"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { requireTeacher } from "@/lib/auth";
import { siteBase } from "@/lib/notify";
import { setupBot } from "@/lib/telegram";

/** Points the bot at this site and sets its whole profile (name, bio, commands, Mini App button). */
export async function connectWebhook(): Promise<{ error?: string; ok?: boolean }> {
  await requireTeacher();
  if (!process.env.TELEGRAM_BOT_TOKEN) return { error: "TELEGRAM_BOT_TOKEN kiritilmagan." };
  const host = (await headers()).get("host");
  if (!host || /^(localhost|127\.|192\.168\.)/.test(host)) {
    return { error: "Webhook faqat internetdagi sayt (https) uchun ishlaydi. Vercel'dagi saytdan bosing." };
  }
  const base = siteBase() || `https://${host}`;
  const steps = await setupBot(base);
  const failed = steps.filter((s) => !s.ok);
  revalidatePath("/teacher/telegram");
  if (failed.some((s) => s.step === "webhook")) return { error: failed[0].error ?? "Telegram javob bermadi." };
  return { ok: true };
}
