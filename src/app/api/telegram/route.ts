import { NextResponse, type NextRequest } from "next/server";
import { normalizePhone } from "@/lib/credentials";
import { db } from "@/lib/db";
import { cabinetButton, escapeTg, siteBase, stickerFor, telegramApi, type Mood } from "@/lib/notify";
import { childrenOfChat, paymentText, reportText, type Child } from "@/lib/parent-info";
import { PORTFOLIO_KINDS, isImageUrl, shownPortfolio, sitePath, type ShownPortfolioItem } from "@/lib/portfolio";
import { formatShortDate } from "@/lib/schedule";
import { paymentCard } from "@/lib/payment-card";
import { saveReceipt } from "@/lib/receipts";
import { webhookSecret } from "@/lib/telegram";

type TgUser = { id: number; first_name?: string };
type TgMessage = {
  chat: { id: number; type: string };
  from?: TgUser;
  text?: string;
  caption?: string;
  contact?: { phone_number: string; user_id?: number };
  photo?: { file_id: string; file_size?: number; width: number }[];
  /** Sent by the Mini App (tg.sendData) when it was opened from an old reply-keyboard button. */
  web_app_data?: { data: string; button_text?: string };
  document?: { file_id: string; mime_type?: string; file_size?: number };
};

/** "Pay by card" message: the card (tap to copy), how to pay, and the receipt button. */
async function sendPaymentCard(chatId: number) {
  const card = paymentCard();
  if (!card) return;
  await send(
    chatId,
    "💳 <b>Karta orqali to'lash</b>\n━━━━━━━━━━━━━━━\n" +
      `<code>${card.number}</code>\n` +
      (card.holder ? `👤 ${escapeTg(card.holder)}\n` : "") +
      "\n1️⃣ Click, Payme yoki bank ilovasidan shu kartaga o'tkazing\n" +
      "2️⃣ «🧾 Chek yuborish» ni bosing va to'lov chekining <b>rasmini</b> yuboring\n" +
      "3️⃣ Ustoz tasdiqlaydi — sizga «To'lov qabul qilindi» xabari keladi ✅\n\n" +
      "<i>Karta raqamini bossangiz, nusxalanadi.</i>",
    {
      reply_markup: {
        inline_keyboard: [
          [{ text: "📋 Karta raqamini nusxalash", copy_text: { text: card.digits } }],
          [{ text: "🧾 Chek yuborish", callback_data: "receipt" }],
        ],
      },
    },
  );
}

/** Downloads a Telegram file (photo or document) by its file_id. */
async function downloadFile(fileId: string) {
  const info = await telegramApi("getFile", { file_id: fileId });
  const path = (info?.result as { file_path?: string } | undefined)?.file_path;
  if (!path) return null;
  const res = await fetch(`https://api.telegram.org/file/bot${process.env.TELEGRAM_BOT_TOKEN}/${path}`);
  if (!res.ok) return null;
  const ext = (path.split(".").pop() ?? "jpg").toLowerCase().replace(/[^a-z0-9]/g, "").slice(0, 5) || "jpg";
  return { data: await res.arrayBuffer(), ext, type: res.headers.get("content-type") ?? "image/jpeg" };
}

/** A photo or image/PDF document from a linked parent is a payment receipt for the teacher to confirm. */
async function handleReceipt(msg: TgMessage) {
  const chatId = msg.chat.id;
  const children = await childrenOfChat(chatId);
  if (children.length === 0) return notLinked(chatId);
  const fileId = msg.photo?.length
    ? [...msg.photo].sort((a, b) => b.width - a.width)[0].file_id
    : msg.document && /^(image\/|application\/pdf)/.test(msg.document.mime_type ?? "")
      ? msg.document.file_id
      : null;
  if (!fileId) {
    await send(chatId, "Chekni <b>rasm</b> (skrinshot) yoki PDF ko'rinishida yuboring, iltimos 🙏");
    return;
  }
  const file = await downloadFile(fileId);
  if (!file) {
    await send(chatId, "Rasmni yuklab bo'lmadi 😔 Iltimos, qaytadan yuboring.");
    return;
  }
  await saveReceipt(
    {
      chatId,
      students: children.map((c) => ({ id: c.id, name: c.full_name, classId: c.class_id })),
      caption: (msg.caption ?? "").slice(0, 300),
      ext: file.ext,
    },
    file.data,
    file.type,
  );
  await sendSticker(chatId, "money");
  await send(
    chatId,
    "🧾 <b>Chek qabul qilindi!</b> Rahmat 🙏\n\n" +
      `${children.map((c) => `<b>${escapeTg(c.full_name)}</b>`).join(", ")} uchun to'lov ustozga yuborildi. ` +
      "Kartaga tushganini tekshirib tasdiqlaganidan keyin sizga «To'lov qabul qilindi» xabari keladi.",
  );
}
type TgCallback = { id: string; from: TgUser; data?: string; message?: { chat: { id: number; type: string } } };

/** The bot has four sections: one report, payment, the portfolio and help. */
const LABELS = {
  hisobot: "📊 Hisobot",
  tolov: "💳 To'lov",
  portfolio: "🎨 Portfolio",
  yordam: "❓ Yordam",
} as const;
type Action = keyof typeof LABELS | "stop";

/** Old buttons and commands (still on some parents' screens) all lead to the report. */
const OLD_TO_REPORT = new Set(["davomat", "baholar", "testlar", "sichqon", "jadval", "kabinet", "farzandlar", "start_report"]);
const OLD_LABELS = new Set(["📅 Davomat", "⭐ Baholar", "📝 Testlar", "🐭 Sichqonlar", "🗓 Jadval", "📊 Kabinet"]);

async function send(chatId: number, text: string, extra: Record<string, unknown> = {}) {
  const r = await telegramApi("sendMessage", { chat_id: chatId, text, parse_mode: "HTML", disable_web_page_preview: true, ...extra });
  if (r && !r.ok) console.error("[telegram] sendMessage failed:", r.description);
  return r;
}

async function sendSticker(chatId: number, mood: Mood) {
  const sticker = await stickerFor(mood);
  if (sticker) await telegramApi("sendSticker", { chat_id: chatId, sticker });
}

/** The keyboard under the message field once a child is linked: 2 × 2 buttons. */
function mainKeyboard() {
  return {
    keyboard: [
      [{ text: LABELS.hisobot }, { text: LABELS.tolov }],
      [{ text: LABELS.portfolio }, { text: LABELS.yordam }],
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

const HELP_TEXT =
  "❓ <b>YORDAM</b>\n" +
  "┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n" +
  "📊 <b>Hisobot</b> — davomat, testlar, baholar, sichqonlar va keyingi dars, hammasi bitta xabarda\n\n" +
  "💳 <b>To'lov</b> — qarz, oxirgi to'lovlar va karta raqami. To'lagach, chek rasmini shu yerga yuboring 🧾\n\n" +
  "🎨 <b>Portfolio</b> — farzandingiz joylagan ishlar: rasmlar, saytlar, o'yinlar, videolar\n" +
  "┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n" +
  "🔔 <b>O'zim yozaman:</b>\n" +
  "❌ darsga kelmasa · ⏱ kechiksa\n" +
  "📝 test natijasi · 🏠 uyga vazifa\n" +
  "🎨 portfolioga yangi ish · 💳 to'lov\n" +
  "┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n" +
  "➕ Yana farzand ulash — ustoz bergan havolani bosing\n" +
  "🔕 Xabarlarni o'chirish — /stop";

/** Under the report: the full cabinet inside Telegram. */
function reportButtons(child: Child, many: boolean) {
  const cabinet = cabinetButton(child.parent_token, many ? child.full_name : undefined);
  return cabinet ? { reply_markup: { inline_keyboard: [[{ ...cabinet.inline_keyboard[0][0], text: many ? `📱 ${child.full_name}: batafsil` : "📱 Batafsil kabinet" }]] } } : {};
}

async function sendReport(chatId: number) {
  const children = await childrenOfChat(chatId);
  if (children.length === 0) return notLinked(chatId);
  for (const child of children) await send(chatId, await reportText(child), reportButtons(child, children.length > 1));
}

async function sendPayment(chatId: number) {
  const children = await childrenOfChat(chatId);
  if (children.length === 0) return notLinked(chatId);
  for (const child of children) await send(chatId, await paymentText(child));
  await sendPaymentCard(chatId);
}

/** The child's works: pictures as an album, then one message with the links, games and videos as buttons. */
async function sendPortfolio(chatId: number) {
  const children = await childrenOfChat(chatId);
  if (children.length === 0) return notLinked(chatId);
  for (const child of children) {
    const items = await shownPortfolio(child.id, 24);
    const name = escapeTg(child.full_name);
    const site = siteBase();
    const allBtn = child.parent_token && site ? [[{ text: "🖼 Hammasini ko'rish", web_app: { url: `${site}/p/${child.parent_token}#portfolio` } }]] : [];
    if (items.length === 0) {
      await send(chatId, `🎨 <b>PORTFOLIO</b> · ${name}\n┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\nHali ish joylanmagan. Farzandingiz saytdagi profilida «Ish qo'shish» orqali bugungi ishini joylashi mumkin 🚀`);
      continue;
    }
    const recent = items.slice(0, 10);
    await send(chatId, `🎨 <b>PORTFOLIO</b> · ${name}\n┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\nJami <b>${items.length}</b> ta ish. Oxirgilari 👇`);

    const pictures = recent
      .filter((i) => (i.fileKind === "image" && i.fileUrl) || (!i.file && isImageUrl(i.url)) || i.albumUrls?.length === 1)
      .map((i) => (i.albumUrls?.length === 1 ? { ...i, fileUrl: i.albumUrls[0] } : i));
    const caption = (i: ShownPortfolioItem) =>
      `${PORTFOLIO_KINDS[i.kind].emoji} <b>${escapeTg(i.title)}</b>` + (i.note ? `\n${escapeTg(i.note.slice(0, 300))}` : "") + `\n<i>${formatShortDate(i.created_at.slice(0, 10))}</i>`;
    if (pictures.length === 1) {
      await telegramApi("sendPhoto", { chat_id: chatId, photo: pictures[0].fileUrl ?? pictures[0].url, caption: caption(pictures[0]), parse_mode: "HTML" });
    } else if (pictures.length > 1) {
      await telegramApi("sendMediaGroup", {
        chat_id: chatId,
        media: pictures.map((i) => ({ type: "photo", media: i.fileUrl ?? i.url, caption: caption(i), parse_mode: "HTML" })),
      });
    }
    for (const a of recent.filter((i) => i.albumUrls && i.albumUrls.length > 1)) {
      await telegramApi("sendMediaGroup", {
        chat_id: chatId,
        media: a.albumUrls!.slice(0, 10).map((u, n) => ({ type: "photo", media: u, ...(n === 0 && { caption: caption(a), parse_mode: "HTML" }) })),
      });
    }
    for (const v of recent.filter((i) => i.fileKind === "video" && i.fileUrl)) {
      await telegramApi("sendVideo", { chat_id: chatId, video: v.fileUrl, caption: caption(v), parse_mode: "HTML" });
    }
    const openUrl = (i: ShownPortfolioItem) => (i.site && site ? site + sitePath(i.site) : i.url);
    const links = recent.filter((i) => openUrl(i) && !pictures.some((p) => p.id === i.id) && !(i.fileKind === "video"));
    if (links.length) {
      await send(chatId, links.map(caption).join("\n\n"), {
        reply_markup: {
          inline_keyboard: [
            ...links.map((i) => [{ text: `${i.kind === "game" ? "🎮 O'ynash" : i.kind === "video" ? "▶️ Ko'rish" : i.site ? "🌐 Ochish" : "🔗 Ochish"}: ${i.title.slice(0, 40)}`, url: openUrl(i)! }]),
            ...allBtn,
          ],
        },
      });
    } else if (allBtn.length) {
      await send(chatId, "Barcha ishlarni katta ko'rinishda ko'rish 👇", { reply_markup: { inline_keyboard: allBtn } });
    }
  }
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

/** After a child gets linked: congratulations, what will come, the keyboard, then the child's report. */
async function welcome(chatId: number, linked: Child[]) {
  const names = linked.map((c) => `<b>${escapeTg(c.full_name)}</b>`).join(", ");
  await sendSticker(chatId, "hello");
  await send(
    chatId,
    `🎉 <b>Ulandingiz!</b>\n${names} — endi shu yerda 🐱\n` +
      "┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n" +
      "🔔 Men darhol yozaman: darsga kelmasa ❌, test natijasi 📝, uyga vazifa 🏠, portfolioga yangi ish 🎨, to'lov 💳\n" +
      "┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈\n" +
      "Pastdagi 4 ta tugma 👇",
    { reply_markup: mainKeyboard() },
  );
  for (const child of linked) await send(chatId, await reportText(child), reportButtons(child, linked.length > 1));
}

async function notLinked(chatId: number) {
  await sendSticker(chatId, "hello");
  await send(
    chatId,
    "Assalomu alaykum! 👋 Men <b>Zuko</b> — o'quv markazining mushukchasi 🐱\n\n" +
      "Farzandingizni ulash uchun:\n" +
      "1️⃣ ustoz bergan <b>shaxsiy havolani</b> bosing, yoki\n" +
      "2️⃣ pastdagi tugma bilan <b>telefon raqamingizni</b> yuboring (ustozga bergan raqamingiz).",
    { reply_markup: SHARE_KEYBOARD },
  );
}

/** Maps a typed command or a keyboard label (new or old) to what to do. */
function route(text: string): { action: Action; old?: boolean } | null {
  const cmd = text.startsWith("/") ? text.slice(1).split(/[\s@]/)[0].toLowerCase() : null;
  if (cmd) {
    if (cmd === "hisobot" || cmd === "tolov" || cmd === "portfolio" || cmd === "yordam" || cmd === "stop") return { action: cmd };
    if (cmd === "tolovlar") return { action: "tolov" };
    if (cmd === "help") return { action: "yordam" };
    if (OLD_TO_REPORT.has(cmd)) return { action: "hisobot" };
    return null;
  }
  const found = (Object.keys(LABELS) as (keyof typeof LABELS)[]).find((k) => LABELS[k] === text);
  if (found) return { action: found };
  if (text === "💳 To'lov") return { action: "tolov" };
  if (OLD_LABELS.has(text)) return { action: "hisobot", old: true };
  return null;
}

async function run(chatId: number, action: Action) {
  if (action === "hisobot") return sendReport(chatId);
  if (action === "tolov") return sendPayment(chatId);
  if (action === "portfolio") return sendPortfolio(chatId);
  if (action === "yordam") return send(chatId, HELP_TEXT, { reply_markup: mainKeyboard() });
  await db().from("telegram_links").delete().eq("chat_id", chatId);
  await send(chatId, "🔕 Xabarlar o'chirildi. Qayta ulanish uchun ustoz bergan havolani bosing yoki /start.", {
    reply_markup: { remove_keyboard: true },
  });
}

async function handleMessage(msg: TgMessage) {
  const chatId = msg.chat.id;
  const text = msg.text?.trim() ?? "";

  if (msg.web_app_data) {
    // An old keyboard is still on the parent's screen: give the new one and the report.
    await send(chatId, "Tugmalar yangilandi ✨", { reply_markup: mainKeyboard() });
    return sendReport(chatId);
  }
  if (msg.photo || msg.document) return handleReceipt(msg);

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
    await welcome(chatId, children);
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
      await welcome(chatId, linked);
      return;
    }
    const children = await childrenOfChat(chatId);
    if (children.length) {
      await send(chatId, "Qaytganingizdan xursandman! 🐱", { reply_markup: mainKeyboard() });
      await sendReport(chatId);
    } else {
      await notLinked(chatId);
    }
    return;
  }

  const r = route(text);
  if (r?.old) await send(chatId, "Tugmalar soddalashtirildi ✨ Endi hammasi bitta hisobotda 👇", { reply_markup: mainKeyboard() });
  if (r) return run(chatId, r.action);
  await send(chatId, "Pastdagi tugmalardan birini tanlang 👇", { reply_markup: mainKeyboard() });
}

export async function POST(req: NextRequest) {
  if (!process.env.TELEGRAM_BOT_TOKEN) return NextResponse.json({ ok: false }, { status: 404 });
  if (req.headers.get("x-telegram-bot-api-secret-token") !== webhookSecret()) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const update = (await req.json().catch(() => null)) as { message?: TgMessage; callback_query?: TgCallback } | null;
  try {
    const cb = update?.callback_query;
    if (cb) {
      await telegramApi("answerCallbackQuery", { callback_query_id: cb.id });
      const chatId = cb.message?.chat.id;
      if (chatId && cb.message?.chat.type === "private" && cb.data === "receipt") {
        await send(
          chatId,
          "📸 To'lov chekining <b>rasmini</b> (skrinshot) shu yerga yuboring.\n" +
            "Izohga qaysi oy uchunligini yozsangiz bo'ladi, masalan: <i>Noyabr</i>.",
        );
      } else if (chatId && cb.message?.chat.type === "private" && cb.data?.startsWith("t:")) {
        // Buttons under old messages: tolov stays, everything else is in the report now.
        await run(chatId, cb.data === "t:tolov" ? "tolov" : "hisobot");
      }
    } else if (update?.message && update.message.chat.type === "private") {
      await handleMessage(update.message);
    }
  } catch (e) {
    // Logged for the server logs; still answer 200 so Telegram never retries a broken update forever.
    console.error("[telegram] update failed:", e);
  }
  return NextResponse.json({ ok: true });
}
