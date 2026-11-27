import { escapeTg, type Mood } from "./notify";
import { formatMonth, formatSum } from "./payments";

/**
 * Every Telegram text a parent gets about their child, in one place: warm, short, and with a
 * sticker mood. Frequent events pick one of several phrasings so the bot never sounds like a robot.
 */

export type TgText = { text: string; sticker: Mood };

const pick = <T,>(options: T[]) => options[Math.floor(Math.random() * options.length)];
const who = (fullName: string) => `<b>${escapeTg(fullName)}</b>`;
const SIGN = "\n\n🐱 <i>Zuko o'quv markazi</i>";

export function cameText(fullName: string, mice: number, total: number): TgText {
  const n = who(fullName);
  return {
    sticker: "came",
    text:
      pick([
        `✅ ${n} darsga yetib keldi va allaqachon o'qishga kirishdi! 💪`,
        `🎒 Xushxabar: ${n} darsda! Bugun yangi bilimlar kutib turibdi ✨`,
        `✅ ${n} bugun ham darsda — intizomi uchun rahmat! 🙌`,
        `🌞 ${n} darsga keldi. Bugun ham birga zo'r natijalarga intilamiz! 🚀`,
      ]) + `\n\n🐭 +${mice} sichqon · jami <b>${total}</b>`,
  };
}

export function homeworkDoneText(fullName: string, mice: number, total: number): TgText {
  const n = who(fullName);
  return {
    sticker: "proud",
    text:
      pick([
        `🌟 ${n} uyga vazifani bajarib keldi! Mehnatiga tasanno 👏`,
        `📚 ${n} uyga vazifani bajargan — mana bu mas'uliyat! 💯`,
        `🔥 ${n} uyga vazifani a'lo bajardi! Shunday davom etsin 💪`,
      ]) +
      `\n🐭 +${mice} sichqon · jami <b>${total}</b>\n\nUyda bir og'iz maqtab qo'ying — bu unga katta kuch beradi 🤗`,
  };
}

export function homeworkMissedText(fullName: string, mice: number): TgText {
  return {
    sticker: "think",
    text:
      `🤔 ${who(fullName)} bugun uyga vazifani bajarmagan ekan.\n\n` +
      `Hechqisi yo'q, hamma bilan bo'ladi 🙂 Kechqurun 15–20 daqiqa birga ko'rib chiqsangiz, keyingi darsda albatta ✓ oladi 💪\n` +
      `🐭 Bajarganida +${mice} sichqon olardi — keyingi safar olamiz!`,
  };
}

export function missedText(fullName: string, groupName: string, status: "absent" | "late", time: string | null): TgText {
  const where = `${escapeTg(groupName)}${time ? `, ${time}` : ""}`;
  return status === "absent"
    ? {
        sticker: "sad",
        text:
          `😢 ${who(fullName)} bugun darsga <b>kelmadi</b>.\n👥 ${where}\n\n` +
          `Hammasi joyidami? 🙏 Sababini ustozga yozib qo'ysangiz, o'tilgan mavzuni yetkazib olishga yordam beramiz. ` +
          `Mavzu testi saytda ochiq bo'ladi 📝`,
      }
    : {
        sticker: "think",
        text:
          `⏱ ${who(fullName)} bugun darsga biroz <b>kechikib</b> keldi.\n👥 ${where}\n\n` +
          `Zarari yo'q, asosiysi keldi 🙂 Vaqtida kelsa, darsni boshidan to'liq o'zlashtiradi ⏰`,
      };
}

/** The lesson summary at «Darsni tasdiqlash». */
export function lessonDoneText(
  fullName: string,
  kind: "present" | "absentNow" | "absentBefore" | "presentPastDay",
  topic: string,
  homework: string | null | undefined,
): TgText {
  const n = who(fullName);
  const head =
    kind === "present"
      ? pick([`📚 Bugungi dars yakunlandi! ${n} faol qatnashdi 👏`, `🎓 Dars tugadi — ${n} bugun ham bir qadam oldinga yurdi 🚀`])
      : kind === "presentPastDay"
        ? `✅ ${n} darsga keldi.`
        : kind === "absentNow"
          ? `😢 ${n} bugun darsga <b>kelmadi</b>.`
          : `📚 Bugungi dars yakunlandi. ${n} bugun yo'q edi — mavzuni o'tkazib yubormaslik uchun:`;
  const present = kind === "present" || kind === "presentPastDay";
  return {
    sticker: present ? "study" : "sad",
    text:
      head +
      "\n\n" +
      (topic ? `📖 Mavzu: <b>${escapeTg(topic)}</b>\n` : "") +
      (homework ? `🏠 Uyga vazifa: ${escapeTg(homework)}\n` : "") +
      `📝 Mavzu testi saytda ochildi — yechsa XP oladi!` +
      (present ? `\n\nKechqurun "Bugun nima o'rganding?" deb so'rab qo'ying — farzandingiz aytib berishni yaxshi ko'radi 😊` : ""),
  };
}

export function homeworkPostedText(fullName: string, homework: string): TgText {
  return {
    sticker: "study",
    text: `🏠 ${who(fullName)} uchun uyga vazifa:\n\n${escapeTg(homework)}\n\nBirga bajarsangiz yanada qiziqarli bo'ladi 😉`,
  };
}

export function testText(fullName: string, topic: string, score: number, max: number, xp: number): TgText {
  const n = who(fullName);
  const t = `«${escapeTg(topic)}»`;
  const ratio = max ? score / max : 0;
  const xpLine = xp > 0 ? `\n⚡ +${xp} XP` : "";
  if (ratio === 1)
    return { sticker: "party", text: `🏆 Mukammal natija! ${n} ${t} testini <b>${score}/${max}</b> bilan yechdi! 🎉${xpLine}\n\nBugun uni alohida maqtashga arziydi 🌟` };
  if (ratio >= 0.7)
    return { sticker: "proud", text: `👏 ${n} ${t} testini yechdi: <b>${score}/${max}</b>. Juda yaxshi natija! 💪${xpLine}` };
  return {
    sticker: "think",
    text: `📝 ${n} ${t} testini yechdi: <b>${score}/${max}</b>.${xpLine}\n\nBoshlanishi yaxshi! Mavzuni yana bir ko'rib chiqsa, keyingi safar natija ancha yuqori bo'ladi 💪`,
  };
}

export function miceText(fullName: string, delta: number, total: number, why: string): TgText {
  const reason = why ? ` — <i>${escapeTg(why)}</i>` : "";
  return delta > 0
    ? {
        sticker: "proud",
        text: `🐭 Ustoz ${who(fullName)}ga <b>${delta} ta sichqon</b> berdi${reason}! 🎉\n\nJami: <b>${total} 🐭</b> — do'kondagi sovg'alarga bir qadam yaqinroq 🎁`,
      }
    : {
        sticker: "think",
        text: `🐭 ${who(fullName)}dan ${-delta} ta sichqon olindi${reason}.\n\nJami: <b>${total} 🐭</b>. Xafa bo'lmasin — darsda faol bo'lsa, tezda qaytarib oladi 💪`,
      };
}

export function giftText(fullName: string, reward: string): TgText {
  return {
    sticker: "gift",
    text: `🎁 Yutuq! ${who(fullName)} yig'gan sichqonlariga sovg'a oldi: <b>${escapeTg(reward)}</b> 🥳\n\nMehnatining mevasi! Barakalla 👏`,
  };
}

export function announcementText(title: string, body: string): TgText {
  return {
    sticker: "news",
    text: `📢 <b>${escapeTg(title)}</b>${body ? `\n\n${escapeTg(body.slice(0, 3500))}` : ""}${SIGN}`,
  };
}

function balanceLine(balance: number) {
  return balance > 0
    ? `📌 Qolgan qarz: <b>${formatSum(balance)}</b>`
    : balance < 0
      ? `🟢 Oldindan to'langan: <b>${formatSum(-balance)}</b>`
      : `✅ Qarz yo'q — hammasi joyida!`;
}

export function paymentReceivedText(fullName: string, amount: number, month: string, balance: number): TgText {
  return {
    sticker: "paid",
    text:
      `💚 <b>To'lov qabul qilindi — rahmat!</b>\n\n` +
      `👤 ${who(fullName)}\n💵 ${formatSum(amount)} · ${formatMonth(month)} uchun\n${balanceLine(balance)}\n\n` +
      `Farzandingiz ta'limiga qo'shayotgan hissangiz uchun minnatdormiz 🙏` +
      SIGN,
  };
}

const HOW_TO_PAY = "💳 To'lovni naqd, karta yoki o'tkazma orqali ustozga qilishingiz mumkin.";

/** A debt reminder; «newMonth» is the friendlier one sent on the 1st, when the month's fee is added. */
export function paymentReminderText(fullName: string, balance: number, monthlyFee: number, newMonth = false): TgText {
  const n = who(fullName);
  return {
    sticker: "remind",
    text: newMonth
      ? `🗓 <b>Yangi oy boshlandi!</b>\n\n${n} — oylik to'lov: <b>${formatSum(monthlyFee)}</b>\n` +
        `To'lanishi kerak: <b>${formatSum(balance)}</b>\n\n` +
        `Yangi oyda ham birga yangi cho'qqilarni zabt etamiz 🚀\n${HOW_TO_PAY}` +
        SIGN
      : `🔔 <b>Kichik eslatma</b> 🙂\n\n${n} bo'yicha to'lanmagan summa: <b>${formatSum(balance)}</b>\n\n` +
        `To'lov o'z vaqtida qilinsa, darslar uzluksiz davom etadi 📚\n${HOW_TO_PAY}\n` +
        `Agar to'lagan bo'lsangiz — rahmat, bu xabarga e'tibor bermang 🙏` +
        SIGN,
  };
}

/** «Ota-onaga maqtov xati» from the mice shop: a short letter from the teacher about the child. */
export function praiseLetterText(fullName: string, teacherName: string, xp: number): TgText {
  const n = who(fullName);
  return {
    sticker: "party",
    text:
      `💌 <b>Maqtov xati</b>

` +
      `Hurmatli ota-ona!

` +
      `Farzandingiz ${n} darslarda faol qatnashib, mehnati bilan <b>${xp} XP</b> to'pladi va o'z sichqonlariga aynan shu xatni tanladi — ` +
      `siz uning yutuqlaridan xabardor bo'lishingizni xohladi 🥹

` +
      `U bilan faxrlanishga arziydi. Bugun uni albatta maqtab qo'ying — bu unga yangi kuch beradi 💪

` +
      `Hurmat bilan, ustoz ${escapeTg(teacherName)}` +
      SIGN,
  };
}
