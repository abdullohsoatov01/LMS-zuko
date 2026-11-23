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

/** Sends an HTML-formatted message to every Telegram chat linked to each of the students. */
export async function notifyParents(messages: { userId: string; text: string }[]) {
  if (!telegramEnabled() || messages.length === 0) return;
  const { data } = await db()
    .from("telegram_links")
    .select("chat_id, user_id")
    .in(
      "user_id",
      messages.map((m) => m.userId),
    );
  const links = (data ?? []) as { chat_id: number; user_id: string }[];
  await Promise.all(
    links.flatMap((link) =>
      messages
        .filter((m) => m.userId === link.user_id)
        .map((m) => telegramApi("sendMessage", { chat_id: link.chat_id, text: m.text, parse_mode: "HTML" })),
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
