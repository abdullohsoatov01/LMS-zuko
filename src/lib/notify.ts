import webpush from "web-push";
import { db } from "./db";

/**
 * Outgoing notifications. Both channels are optional: without TELEGRAM_BOT_TOKEN or the VAPID keys
 * the calls quietly do nothing, so the rest of the site never fails because of them.
 */

export function telegramEnabled() {
  return Boolean(process.env.TELEGRAM_BOT_TOKEN);
}

export async function telegramApi(method: string, body: Record<string, unknown>) {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) return null;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    return (await res.json()) as { ok: boolean; result?: unknown; description?: string };
  } catch {
    return null;
  }
}

export function escapeTg(text: string) {
  return text.replace(/[&<>]/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[ch]!);
}

/**
 * The site's public https address, for links and Mini App buttons in Telegram messages.
 * NEXT_PUBLIC_SITE_URL wins; on Vercel the production domain is known automatically.
 */
export function siteBase(): string | null {
  const explicit = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (explicit) return explicit;
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : null;
}

/** "📊 Kabinet" Mini App button under a message about one child (null when the site address is unknown). */
export function cabinetButton(parentToken: string | null | undefined, fullName?: string) {
  const base = siteBase();
  if (!base || !parentToken) return null;
  return {
    inline_keyboard: [[{ text: fullName ? `📊 ${fullName} kabineti` : "📊 Kabinetni ochish", web_app: { url: `${base}/p/${parentToken}` } }]],
  };
}

/**
 * Telegram's own animated sticker packs (Cathbert the cat and Utya the duck): a mood picks one of a few
 * stickers by its emoji, so the same event doesn't always get the same sticker.
 */
const STICKERS = {
  hello: [["MrCat", "👋"], ["UtyaDuck", "👋"], ["UtyaDuck", "🤗"]],
  came: [["MrCat", "👍"], ["MrCat", "😎"], ["UtyaDuck", "👍"], ["UtyaDuck", "💪"]],
  proud: [["MrCat", "🥳"], ["UtyaDuck", "🥳"], ["UtyaDuck", "🔥"], ["UtyaDuck", "💪"]],
  party: [["UtyaDuckFull", "🏆"], ["UtyaDuckFull", "🏅"], ["MrCat", "🥳"], ["UtyaDuck", "🥳"]],
  sad: [["MrCat", "🥺"], ["MrCat", "😢"], ["UtyaDuck", "😢"]],
  think: [["MrCat", "🧐"], ["MrCat", "🤨"], ["UtyaDuck", "🤔"]],
  study: [["MrCat", "👨‍💻"], ["UtyaDuckFull", "🤓"], ["UtyaDuckFull", "🚀"]],
  money: [["UtyaDuckFull", "💰"], ["UtyaDuck", "🤑"], ["MrCat", "😘"]],
  remind: [["UtyaDuckFull", "🗓"], ["MrCat", "👀"]],
  gift: [["UtyaDuckFull", "🎁"], ["UtyaDuckFull", "🛍"], ["UtyaDuck", "🥳"]],
  news: [["UtyaDuckFull", "📰"], ["UtyaDuckFull", "🗣"], ["MrCat", "👀"]],
} satisfies Record<string, [string, string][]>;
export type Mood = keyof typeof STICKERS;

const stickerSets = new Map<string, Promise<{ emoji?: string; file_id: string }[]>>();
function stickerSet(name: string) {
  if (!stickerSets.has(name)) {
    stickerSets.set(
      name,
      telegramApi("getStickerSet", { name }).then((r) => {
        if (!r?.ok) stickerSets.delete(name);
        return ((r?.result as { stickers?: { emoji?: string; file_id: string }[] } | undefined)?.stickers ?? []);
      }),
    );
  }
  return stickerSets.get(name)!;
}

/** A sticker file id for the mood, or null if Telegram can't be reached. */
export async function stickerFor(mood: Mood): Promise<string | null> {
  const options = [...STICKERS[mood]].sort(() => Math.random() - 0.5);
  for (const [set, emoji] of options) {
    const found = (await stickerSet(set)).find((s) => s.emoji === emoji);
    if (found) return found.file_id;
  }
  return null;
}

export type ParentMessage = { userId: string; text: string; sticker?: Mood };

/**
 * Sends an HTML-formatted message to every Telegram chat linked to each of the students,
 * each with a button that opens that child's cabinet inside Telegram. With a mood, a fitting
 * animated sticker goes just before the text.
 */
export async function notifyParents(messages: ParentMessage[]) {
  if (!telegramEnabled() || messages.length === 0) return;
  const ids = [...new Set(messages.map((m) => m.userId))];
  const [{ data }, { data: tokens }] = await Promise.all([
    db().from("telegram_links").select("chat_id, user_id").in("user_id", ids),
    db().from("users").select("id, parent_token").in("id", ids),
  ]);
  const links = (data ?? []) as { chat_id: number; user_id: string }[];
  const tokenOf = new Map((tokens ?? []).map((t) => [t.id as string, t.parent_token as string | null]));
  await Promise.all(
    links.flatMap((link) =>
      messages
        .filter((m) => m.userId === link.user_id)
        .map(async (m) => {
          const markup = cabinetButton(tokenOf.get(m.userId));
          const sticker = m.sticker ? await stickerFor(m.sticker) : null;
          if (sticker) await telegramApi("sendSticker", { chat_id: link.chat_id, sticker });
          return telegramApi("sendMessage", {
            chat_id: link.chat_id,
            text: m.text,
            parse_mode: "HTML",
            ...(markup ? { reply_markup: markup } : {}),
          });
        }),
    ),
  );
}

let vapidReady: boolean | null = null;
function pushReady() {
  if (vapidReady !== null) return vapidReady;
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
  const priv = process.env.VAPID_PRIVATE_KEY;
  vapidReady = Boolean(pub && priv);
  if (vapidReady) webpush.setVapidDetails(process.env.VAPID_SUBJECT || "mailto:admin@example.com", pub!, priv!);
  return vapidReady;
}

export type PushPayload = { title: string; body: string; url?: string };

/** Browser push to every device the users subscribed from. Dead subscriptions are removed. */
export async function pushToUsers(userIds: string[], payload: PushPayload) {
  if (!pushReady() || userIds.length === 0) return;
  const { data } = await db().from("push_subscriptions").select("*").in("user_id", userIds);
  const subs = (data ?? []) as { endpoint: string; p256dh: string; auth: string }[];
  await Promise.all(
    subs.map(async (s) => {
      try {
        await webpush.sendNotification(
          { endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } },
          JSON.stringify(payload),
          { TTL: 60 * 60 * 24 },
        );
      } catch (e) {
        const code = (e as { statusCode?: number }).statusCode;
        if (code === 404 || code === 410) await db().from("push_subscriptions").delete().eq("endpoint", s.endpoint);
      }
    }),
  );
}

/** Push to every active student of the groups. */
export async function pushToClasses(classIds: string[], payload: PushPayload) {
  if (!pushReady() || classIds.length === 0) return;
  const { data } = await db().from("users").select("id").in("class_id", classIds).eq("status", "active");
  await pushToUsers(
    (data ?? []).map((u) => u.id as string),
    payload,
  );
}
