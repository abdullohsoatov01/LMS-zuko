import { NextResponse, type NextRequest } from "next/server";
import { normalizePhone } from "@/lib/credentials";
import { db } from "@/lib/db";
import { cabinetButton, escapeTg, siteBase, stickerFor, telegramApi, type Mood } from "@/lib/notify";
import {
  attendanceText,
  childrenOfChat,
  gradesText,
  miceText,
  paymentText,
  scheduleText,
  summaryText,
  testsText,
  type Child,
} from "@/lib/parent-info";
import { webhookSecret } from "@/lib/telegram";

type TgUser = { id: number; first_name?: string };
type TgMessage = {
  chat: { id: number; type: string };
  from?: TgUser;
  text?: string;
  contact?: { phone_number: string; user_id?: number };
};
type TgCallback = { id: string; from: TgUser; data?: string; message?: { chat: { id: number; type: string } } };

/** Topics a parent can ask about: command, keyboard label, and the text builder. */
const TOPICS = {
  davomat: { label: "📅 Davomat", build: attendanceText },
  baholar: { label: "⭐ Baholar", build: gradesText },
  testlar: { label: "📝 Testlar", build: testsText },
  tolov: { label: "💳 To'lov", build: paymentText },
  sichqon: { label: "🐭 Sichqonlar", build: miceText },
  jadval: { label: "🗓 Jadval", build: scheduleText },
} satisfies Record<string, { label: string; build: (c: Child) => Promise<string> }>;
type Topic = keyof typeof TOPICS;

const HELP_LABEL = "❓ Yordam";
const CABINET_LABEL = "📊 Kabinet";

function siteUrl(req: NextRequest) {
  return siteBase() || `https://${req.headers.get("host")}`;
}

async function send(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  const r = await telegramApi("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
  if (r && !r.ok) console.error("[telegram] sendMessage failed:", r.description);
  return r;
}

async function sendSticker(chatId: number, mood: Mood) {
  const sticker = await stickerFor(mood);
  if (sticker) await telegramApi("sendSticker", { chat_id: chatId, sticker });
}

/** The keyboard under the message field once a child is linked. */
function mainKeyboard(base: string) {
  return {
    keyboard: [
      [{ text: CABINET_LABEL, web_app: { url: `${base}/tg` } }],
      [{ text: TOPICS.davomat.label }, { text: TOPICS.baholar.label }, { text: TOPICS.testlar.label }],
      [{ text: TOPICS.tolov.label }, { text: TOPICS.sichqon.label }, { text: TOPICS.jadval.label }],
      [{ text: HELP_LABEL }],
    ],
    resize_keyboard: true,
    is_persistent: true,
    input_field_placeholder: "Bo'limni tanlang 👇",
  };
}

const SHARE_KEYBOARD = {
  keyboard: [[{ text: "📱 Telefon raqamni yuborish", request_contact: true }]],
  resize_keyboard: true,
  one_time_keyboard: true,
};

/** Inline shortcuts under a child's card. */
function topicButtons() {
  return {
    inline_keyboard: [
      [
        { text: TOPICS.davomat.label, callback_data: "t:davomat" },
        { text: TOPICS.baholar.label, callback_data: "t:baholar" },
        { text: TOPICS.testlar.label, callback_data: "t:testlar" },
      ],
      [
        { text: TOPICS.tolov.label, callback_data: "t:tolov" },
        { text: TOPICS.sichqon.label, callback_data: "t:sichqon" },
        { text: TOPICS.jadval.label, callback_data: "t:jadval" },
      ],
    ],
  };
}

const HELP_TEXT =
  "🐱 <b>Zukko bot — yordam</b>\n━━━━━━━━━━━━━━━\n" +
  "<b>Buyruqlar:</b>\n" +
  "/kabinet — 📊 farzandingiz kabineti (Telegram ichida)\n" +
  "/davomat — 📅 darsga kelgani\n" +
  "/baholar — ⭐ baholari\n" +
  "/testlar — 📝 mavzu testlari natijalari\n" +
  "/tolov — 💳 to'lov va qarz\n" +
  "/sichqon — 🐭 sichqonlari (rag'bat valyutasi)\n" +
  "/jadval — 🗓 dars jadvali va keyingi dars\n" +
  "/farzandlar — 👨‍👩‍👧 ulangan farzandlaringiz\n" +
  "/stop — 🔕 xabarlarni o'chirish\n\n" +
  "<b>Avtomatik xabarlar:</b>\n" +
  "❌ darsga kelmasa · ⏱ kechiksa · ✅ dars yakunlanganda\n" +
  "📝 test yechganda · 🏠 uyga vazifa · 🐭 sichqon olganda\n" +
  "💳 to'lov qabul qilinganda va eslatmalar · 📢 e'lonlar · 🎁 sovg'a olganda\n\n" +
  "Yana bir farzandni ulash — ustoz bergan uning havolasini bosing.";

async function link(chatId: number, students: { id: string; phone: string }[]) {
  if (students.length === 0) return;
  await db()
    .from("telegram_links")
    .upsert(
      students.map((s) => ({ chat_id: chatId, user_id: s.id, phone: s.phone })),
      { onConflict: "chat_id,user_id" },
    );
}

/** After a child gets linked: congratulations, the child's card, what will come, and the keyboard. */
async function welcome(chatId: number, base: string, linked: Child[]) {
  const names = linked.map((c) => `<b>${escapeTg(c.full_name)}</b>`).join(", ");
  await sendSticker(chatId, "hello");
  await send(
    chatId,
    `🎉 <b>Tabriklaymiz, ulandingiz!</b>\n\n${names} — endi shu yerda 🐱\n\n` +
      "Men sizga <b>darhol</b> yozaman:\n" +
      "❌ farzandingiz darsga kelmasa yoki ⏱ kechiksa\n" +
      "✅ dars yakunlanib, test ochilganda\n" +
      "📝 test natijasi va 🏠 uyga vazifa\n" +
      "💳 to'lov qabul qilinganda\n\n" +
      "Pastdagi tugmalardan foydalaning 👇",
    { reply_markup: mainKeyboard(base) },
  );
  for (const child of linked) await sendCard(chatId, child);
}

/** One child's short card with shortcut buttons and the cabinet button. */
async function sendCard(chatId: number, child: Child) {
  const cabinet = cabinetButton(child.parent_token, child.full_name);
  await send(chatId, await summaryText(child), {
    reply_markup: { inline_keyboard: [...(cabinet?.inline_keyboard ?? []), ...topicButtons().inline_keyboard] },
  });
}

async function notLinked(chatId: number) {
  await sendSticker(chatId, "hello");
  await send(
    chatId,
    "Assalomu alaykum! 👋 Men <b>Zukko</b> — o'quv markazining mushukchasi 🐱\n\n" +
      "Farzandingizni ulash uchun:\n" +
      "1️⃣ ustoz bergan <b>shaxsiy havolani</b> bosing, yoki\n" +
      "2️⃣ pastdagi tugma bilan <b>telefon raqamingizni</b> yuboring (ustozga bergan raqamingiz).",
    { reply_markup: SHARE_KEYBOARD },
  );
}

/** Answers one topic for every linked child. */
async function sendTopic(chatId: number, topic: Topic) {
  const children = await childrenOfChat(chatId);
  if (children.length === 0) return notLinked(chatId);
  for (const child of children) {
    const markup = cabinetButton(child.parent_token, children.length > 1 ? child.full_name : undefined);
    await send(chatId, await TOPICS[topic].build(child), markup ? { reply_markup: markup } : {});
  }
}

async function sendCabinet(chatId: number) {
  const children = await childrenOfChat(chatId);
  if (children.length === 0) return notLinked(chatId);
  const rows = children.flatMap((c) => cabinetButton(c.parent_token, c.full_name)?.inline_keyboard ?? []);
  await send(chatId, "📊 <b>Kabinet</b> — Telegram ichida ochiladi. Davomat, testlar, baholar va to'lovlar:", {
    reply_markup: { inline_keyboard: rows },
  });
}

/** Maps a typed command or a keyboard label to what to do. */
function route(text: string): Topic | "kabinet" | "farzandlar" | "yordam" | "stop" | null {
  const cmd = text.startsWith("/") ? text.slice(1).split(/[\s@]/)[0].toLowerCase() : null;
  if (cmd) {
    if (cmd in TOPICS) return cmd as Topic;
    if (cmd === "tolovlar") return "tolov";
    if (cmd === "kabinet" || cmd === "farzandlar" || cmd === "yordam" || cmd === "help" || cmd === "stop")
      return cmd === "help" ? "yordam" : cmd;
    return null;
  }
  if (text === CABINET_LABEL) return "kabinet";
  if (text === HELP_LABEL) return "yordam";
  const found = (Object.keys(TOPICS) as Topic[]).find((k) => TOPICS[k].label === text);
  return found ?? null;
}

async function handleMessage(msg: TgMessage, base: string) {
  const chatId = msg.chat.id;
  const text = msg.text?.trim() ?? "";

  if (msg.contact) {
    // Only the sender's own number counts, so nobody can link someone else's children.
    if (msg.contact.user_id && msg.contact.user_id !== msg.from?.id) {
      await send(chatId, "Iltimos, o'zingizning raqamingizni tugma orqali yuboring.", { reply_markup: SHARE_KEYBOARD });
      return;
    }
    const phone = normalizePhone(msg.contact.phone_number);
    const { data } = phone
      ? await db()
          .from("users")
          .select("id")
          .eq("role", "student")
          .neq("status", "left")
          .or(`parent_phone.eq.${phone},phone.eq.${phone}`)
      : { data: [] };
    const ids = (data ?? []).map((s) => s.id as string);
    if (ids.length === 0) {
      await send(chatId, "Bu raqam bo'yicha o'quvchi topilmadi 😔\nUstozdan farzandingizning shaxsiy havolasini so'rang.");
      return;
    }
    await link(chatId, ids.map((id) => ({ id, phone: phone as string })));
    const children = (await childrenOfChat(chatId)).filter((c) => ids.includes(c.id));
    await welcome(chatId, base, children);
    return;
  }

  if (text.startsWith("/start")) {
    const token = text.split(/\s+/)[1];
    const { data: child } =
      token && /^[A-Za-z0-9_-]{16,64}$/.test(token)
        ? await db().from("users").select("id, parent_phone, phone").eq("parent_token", token).eq("role", "student").maybeSingle()
        : { data: null };
    if (child) {
      await link(chatId, [{ id: child.id as string, phone: ((child.parent_phone ?? child.phone) as string) ?? "" }]);
      const linked = (await childrenOfChat(chatId)).filter((c) => c.id === child.id);
      await welcome(chatId, base, linked);
      return;
    }
    const children = await childrenOfChat(chatId);
    if (children.length) {
      await send(chatId, `Qaytganingizdan xursandman! 🐱`, { reply_markup: mainKeyboard(base) });
      for (const c of children) await sendCard(chatId, c);
    } else {
      await notLinked(chatId);
    }
    return;
  }

  const action = route(text);
  if (action === "kabinet") return sendCabinet(chatId);
  if (action === "yordam") return send(chatId, HELP_TEXT, { reply_markup: mainKeyboard(base) });
  if (action === "farzandlar") {
    const children = await childrenOfChat(chatId);
    if (children.length === 0) return notLinked(chatId);
    await send(chatId, `👨‍👩‍👧 <b>Ulangan farzandlar: ${children.length}</b>`, { reply_markup: mainKeyboard(base) });
    for (const c of children) await sendCard(chatId, c);
    return;
  }
  if (action === "stop") {
    await db().from("telegram_links").delete().eq("chat_id", chatId);
    await send(chatId, "🔕 Xabarlar o'chirildi. Qayta ulanish uchun ustoz bergan havolani bosing yoki /start.", {
      reply_markup: { remove_keyboard: true },
    });
    return;
  }
  if (action) return sendTopic(chatId, action);

  await send(chatId, "Pastdagi tugmalardan birini tanlang 👇 yoki /yordam", { reply_markup: mainKeyboard(base) });
}

export async function POST(req: NextRequest) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ ok: false }, { status: 404 });
  if (req.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret()) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = (await req.json().catch(() => null)) as { message?: TgMessage; callback_query?: TgCallback } | null;
  const base = siteUrl(req);
  try {
    const cb = update?.callback_query;
    if (cb) {
      await telegramApi("answerCallbackQuery", { callback_query_id: cb.id });
      const chatId = cb.message?.chat.id;
      const topic = cb.data?.startsWith("t:") ? (cb.data.slice(2) as Topic) : null;
      if (chatId && cb.message?.chat.type === "private" && topic && topic in TOPICS) await sendTopic(chatId, topic);
    } else if (update?.message && update.message.chat.type === "private") {
      await handleMessage(update.message, base);
    }
  } catch (e) {
    // Logged for the server logs; still answer 200 so Telegram never retries a broken update forever.
    console.error("[telegram] update failed:", e);
  }
  return NextResponse.json({ ok: true });
}
