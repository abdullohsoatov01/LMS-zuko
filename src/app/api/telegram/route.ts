import { NextResponse, type NextRequest } from "next/server";
import { normalizePhone } from "@/lib/credentials";
import { db } from "@/lib/db";
import { escapeTg, telegramApi } from "@/lib/notify";
import { webhookSecret } from "@/lib/telegram";

type TgUser = { id: number; first_name?: string };
type TgMessage = {
  chat: { id: number; type: string };
  from?: TgUser;
  text?: string;
  contact?: { phone_number: string; user_id?: number };
};

const CABINET_BUTTON = "📊 Kabinet";
const SHARE_KEYBOARD = {
  keyboard: [[{ text: "📱 Telefon raqamni yuborish", request_contact: true }], [{ text: CABINET_BUTTON }]],
  resize_keyboard: true,
};
const MAIN_KEYBOARD = { keyboard: [[{ text: CABINET_BUTTON }]], resize_keyboard: true };

function siteUrl(req: NextRequest) {
  return process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || `https://${req.headers.get("host")}`;
}

function send(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  return telegramApi("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", ...extra });
}

async function link(chatId: number, students: { id: string; phone: string }[]) {
  if (students.length === 0) return;
  await db()
    .from("telegram_links")
    .upsert(
      students.map((s) => ({ chat_id: chatId, user_id: s.id, phone: s.phone })),
      { onConflict: "chat_id,user_id" },
    );
}

/** Lists the linked children with a button to each one's cabinet. */
async function sendCabinet(chatId: number, base: string) {
  const { data: links } = await db().from("telegram_links").select("user_id").eq("chat_id", chatId);
  const ids = (links ?? []).map((l) => l.user_id as string);
  if (ids.length === 0) {
    await send(chatId, "Hali hech bir o'quvchi ulanmagan. Telefon raqamingizni yuboring 👇", { reply_markup: SHARE_KEYBOARD });
    return;
  }
  const { data } = await db().from("users").select("full_name, parent_token, status").in("id", ids).neq("status", "left");
  const children = (data ?? []).filter((c) => c.parent_token);
  await send(chatId, children.length ? "Farzandingiz kabinetini oching:" : "Ulangan o'quvchilar topilmadi.", {
    reply_markup: {
      inline_keyboard: children.map((c) => [{ text: `👤 ${c.full_name}`, url: `${base}/p/${c.parent_token}` }]),
    },
  });
}

export async function POST(req: NextRequest) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ ok: false }, { status: 404 });
  if (req.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret()) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = (await req.json().catch(() => null)) as { message?: TgMessage } | null;
  const msg = update?.message;
  // Always answer 200 so Telegram doesn't retry; only private chats are handled.
  if (!msg || msg.chat.type !== "private") return NextResponse.json({ ok: true });
  const chatId = msg.chat.id;
  const base = siteUrl(req);
  const text = msg.text?.trim() ?? "";

  try {
    if (msg.contact) {
      // Only the sender's own number counts, so nobody can link someone else's children.
      if (msg.contact.user_id && msg.contact.user_id !== msg.from?.id) {
        await send(chatId, "Iltimos, o'zingizning raqamingizni tugma orqali yuboring.", { reply_markup: SHARE_KEYBOARD });
      } else {
        const phone = normalizePhone(msg.contact.phone_number);
        const { data } = phone
          ? await db()
              .from("users")
              .select("id, full_name")
              .eq("role", "student")
              .neq("status", "left")
              .or(`parent_phone.eq.${phone},phone.eq.${phone}`)
          : { data: [] };
        const found = (data ?? []) as { id: string; full_name: string }[];
        if (found.length === 0) {
          await send(
            chatId,
            "Bu raqam bo'yicha o'quvchi topilmadi 😔\nO'qituvchidan ota-ona kabineti havolasini so'rang yoki u kiritgan raqamni tekshiring.",
          );
        } else {
          await link(chatId, found.map((s) => ({ id: s.id, phone: phone as string })));
          await send(
            chatId,
            `✅ Ulandi: ${found.map((s) => `<b>${escapeTg(s.full_name)}</b>`).join(", ")}.\n\n` +
              "Endi darsga kelgani, test natijalari va to'lovlar haqida xabar olasiz.",
            { reply_markup: MAIN_KEYBOARD },
          );
          await sendCabinet(chatId, base);
        }
      }
    } else if (text.startsWith("/start")) {
      const token = text.split(/\s+/)[1];
      const { data: child } =
        token && /^[A-Za-z0-9_-]{16,64}$/.test(token)
          ? await db().from("users").select("id, full_name, parent_phone, phone").eq("parent_token", token).maybeSingle()
          : { data: null };
      if (child) {
        await link(chatId, [{ id: child.id as string, phone: ((child.parent_phone ?? child.phone) as string) ?? "" }]);
        await send(
          chatId,
          `✅ <b>${escapeTg(child.full_name as string)}</b> ulandi!\n\nEndi darsga kelgani, test natijalari va to'lovlar haqida shu yerga xabar keladi.`,
          { reply_markup: MAIN_KEYBOARD },
        );
        await sendCabinet(chatId, base);
      } else {
        await send(
          chatId,
          "Assalomu alaykum! 👋 Bu <b>Zukko</b> o'quv markazi boti.\n\nFarzandingizni ulash uchun pastdagi tugma orqali telefon raqamingizni yuboring (o'qituvchiga bergan raqamingiz).",
          { reply_markup: SHARE_KEYBOARD },
        );
      }
    } else if (text === CABINET_BUTTON || text === "/kabinet") {
      await sendCabinet(chatId, base);
    } else if (text === "/stop") {
      await db().from("telegram_links").delete().eq("chat_id", chatId);
      await send(chatId, "Xabarlar o'chirildi. Qayta ulanish uchun /start bosing.", { reply_markup: { remove_keyboard: true } });
    } else {
      await send(chatId, "Kabinetni ochish uchun «📊 Kabinet» tugmasini bosing. Xabarlarni o'chirish: /stop", {
        reply_markup: MAIN_KEYBOARD,
      });
    }
  } catch {
    // Never make Telegram retry a broken update forever.
  }
  return NextResponse.json({ ok: true });
}
