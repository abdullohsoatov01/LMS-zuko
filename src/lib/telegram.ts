import { createHash, createHmac } from "crypto";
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

/**
 * Checks Telegram Mini App initData (https://core.telegram.org/bots/webapps#validating-data-received-via-the-mini-app)
 * and returns the Telegram user id, or null when it is forged or older than a day.
 */
export function verifyWebAppData(initData: string): number | null {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token || !initData) return null;
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return null;
  params.delete("hash");
  const check = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(token).digest();
  if (createHmac("sha256", secret).update(check).digest("hex") !== hash) return null;
  const authDate = Number(params.get("auth_date"));
  if (!authDate || Date.now() / 1000 - authDate > 86400) return null;
  try {
    return (JSON.parse(params.get("user") ?? "{}") as { id?: number }).id ?? null;
  } catch {
    return null;
  }
}

// ── The bot's public face ──

export const BOT_NAME = "Zukko · Ota-onalar";
/** Profile "bio" (up to 120 characters). */
export const BOT_SHORT_DESCRIPTION = "🐱 Zukko IT o'quv markazi: farzandingiz davomati, baholari, testlari va to'lovlari — bir joyda.";
/** Shown in an empty chat before the parent presses Start (up to 512 characters). */
export const BOT_DESCRIPTION =
  "Assalomu alaykum! 👋 Men Zukko — o'quv markazining mushukchasi 🐱\n\n" +
  "Bu bot orqali farzandingiz haqida hammasini bilib turasiz:\n" +
  "📅 darsga keldi, kechikdi yoki kelmadi — darhol xabar\n" +
  "📝 mavzu testlari natijalari\n" +
  "⭐ baholar va 🐭 sichqonlar\n" +
  "💳 to'lovlar va eslatmalar\n" +
  "📊 farzandingiz kabineti — Telegram ichida\n\n" +
  "Ustoz bergan havolani bosing yoki «Start» ni bosing 👇";

export const BOT_COMMANDS = [
  { command: "kabinet", description: "📊 Farzandim kabineti" },
  { command: "davomat", description: "📅 Davomat" },
  { command: "baholar", description: "⭐ Baholar" },
  { command: "testlar", description: "📝 Mavzu testlari" },
  { command: "tolov", description: "💳 To'lov va qarz" },
  { command: "sichqon", description: "🐭 Sichqonlar" },
  { command: "jadval", description: "🗓 Dars jadvali" },
  { command: "farzandlar", description: "👨‍👩‍👧 Ulangan farzandlarim" },
  { command: "yordam", description: "❓ Yordam" },
  { command: "stop", description: "🔕 Xabarlarni o'chirish" },
];

/**
 * Sets the webhook and the whole bot profile: name, bio, description, command menu and the
 * "Kabinet" Mini App button next to the message field. Safe to call again any time.
 */
export async function setupBot(base: string) {
  const results = await Promise.all([
    telegramApi("setWebhook", {
      url: `${base}/api/telegram`,
      secret_token: webhookSecret(),
      allowed_updates: ["message", "callback_query"],
    }),
    telegramApi("setMyName", { name: BOT_NAME }),
    telegramApi("setMyShortDescription", { short_description: BOT_SHORT_DESCRIPTION }),
    telegramApi("setMyDescription", { description: BOT_DESCRIPTION }),
    telegramApi("setMyCommands", { commands: BOT_COMMANDS }),
    telegramApi("setChatMenuButton", { menu_button: { type: "web_app", text: "📊 Kabinet", web_app: { url: `${base}/tg` } } }),
  ]);
  const names = ["webhook", "nom", "bio", "tavsif", "buyruqlar", "menyu tugmasi"];
  return results.map((r, i) => ({ step: names[i], ok: Boolean(r?.ok), error: r?.description }));
}
