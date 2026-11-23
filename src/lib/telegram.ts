import { createHash } from "crypto";
import { telegramApi } from "./notify";

let cachedUsername: string | null | undefined;

/** The bot's @username (without @), from TELEGRAM_BOT_USERNAME or asked from Telegram once. */
export async function telegramBotUsername() {
  if (process.env.TELEGRAM_BOT_USERNAME) return process.env.TELEGRAM_BOT_USERNAME.replace(/^@/, "");
  if (!process.env.TELEGRAM_BOT_TOKEN) return null;
  if (cachedUsername !== undefined) return cachedUsername;
  const me = await telegramApi("getMe", {});
  cachedUsername = me?.ok ? ((me.result as { username?: string }).username ?? null) : null;
  return cachedUsername;
}

/** Secret Telegram sends back with every webhook call, so nobody else can post fake updates. */
export function webhookSecret() {
  const base = process.env.TELEGRAM_WEBHOOK_SECRET || process.env.SESSION_SECRET || process.env.TELEGRAM_BOT_TOKEN || "";
  return createHash("sha256").update(`tg-webhook:${base}`).digest("hex").slice(0, 48);
}
