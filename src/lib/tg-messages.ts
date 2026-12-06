import type { ChildStats } from "./child-stats";
import { getLevel } from "./gamification";
import { escapeTg, type Mood } from "./notify";
import { formatMonth, formatSum } from "./payments";

/**
 * Every Telegram text a parent gets about their child, in one place.
 * Style: short and scannable — a bold headline, the big number, a progress bar or a streak, nothing more.
 * Stickers only for real moments (perfect test, new level, streak milestones, payment, gifts), so they stay special.
 */

export type TgText = { text: string; sticker?: Mood };

const first = (fullName: string) => escapeTg(fullName.trim().split(/\s+/)[0] ?? fullName);
const SIGN = "\n\n🐱 <i>Zuko o'quv markazi</i>";
const pick = <T,>(options: T[]) => options[Math.floor(Math.random() * options.length)];

/** ▰▰▰▰▰▱▱▱▱▱ */
export function bar(ratio: number, size = 10) {
  const full = Math.round(Math.max(0, Math.min(1, ratio)) * size);
  return "▰".repeat(full) + "▱".repeat(size - full);
}

const MILESTONES = [5, 10, 15, 20, 30, 50];
const medal = (rank: number) => (rank === 1 ? "🥇" : rank === 2 ? "🥈" : rank === 3 ? "🥉" : "🏅");

function monthLine(s?: ChildStats) {
  if (!s || !s.monthLessons) return "";
  return `\n📅 Bu oy: <b>${s.monthPresent}/${s.monthLessons}</b> dars  ${bar(s.monthPresent / s.monthLessons)}`;
}
function rankLine(s?: ChildStats) {
  if (!s?.rank || s.groupSize < 3 || s.rank > 3) return "";
  return `\n${medal(s.rank)} Guruhda <b>${s.rank}-o'rin</b>`;
}
/** «Reward unit» of a lesson message: mice before, XP since lessons pay in XP. */
export type RewardUnit = "mice" | "XP";
const miceLine = (gain: number, total: number, unit: RewardUnit = "mice") =>
  unit === "XP" ? `\n⚡ +${gain} XP → <b>${total} XP</b>` : `\n🐭 +${gain} → <b>${total}</b>`;

export function cameText(fullName: string, mice: number, total: number, s?: ChildStats, unit: RewardUnit = "mice"): TgText {
  const streak = s?.presentStreak ?? 0;
  const milestone = MILESTONES.includes(streak);
  const head = milestone
    ? `🔥 <b>${streak} ta dars ketma-ket!</b>\n${first(fullName)} bugun ham darsda — zo'r intizom!`
    : pick([`✅ <b>${first(fullName)} darsda!</b>`, `🎒 <b>${first(fullName)} darsga keldi</b>`, `✅ <b>${first(fullName)} — darsda, joyida!</b>`]);
  return {
    sticker: milestone ? "party" : undefined,
    text:
      head +
      monthLine(s) +
      (!milestone && streak >= 3 ? `\n🔥 Ketma-ket <b>${streak}</b> dars` : "") +
      miceLine(mice, total, unit),
  };
}

export function homeworkDoneText(fullName: string, mice: number, total: number, s?: ChildStats, unit: RewardUnit = "mice"): TgText {
  const streak = s?.homeworkStreak ?? 0;
  const milestone = MILESTONES.includes(streak);
  return {
    sticker: milestone ? "proud" : undefined,
    text:
      (milestone ? `🏆 <b>Uyga vazifa ${streak} marta ketma-ket!</b>` : `🏠 <b>Uyga vazifa — bajarildi ✓</b>`) +
      (!milestone && streak >= 2 ? `\n🔥 Ketma-ket <b>${streak}</b>-marta` : "") +
      miceLine(mice, total, unit) +
      (milestone || Math.random() < 0.35 ? `\n\n💬 Bir og'iz maqtab qo'ying — bu unga kuch beradi` : ""),
  };
}

export function homeworkMissedText(fullName: string, mice: number, unit: RewardUnit = "mice"): TgText {
  return {
    text: `🏠 ${first(fullName)} bugun uyga vazifani <b>bajarmagan</b>\n\n💡 Kechqurun 15 daqiqa birga ko'rib chiqing — keyingi darsda ✓ va +${mice} ${unit === "XP" ? "XP ⚡" : "🐭"}`,
  };
}

export function missedText(fullName: string, groupName: string, status: "absent" | "late", time: string | null): TgText {
  const where = `${escapeTg(groupName)}${time ? `, ${time}` : ""}`;
  return status === "absent"
    ? { text: `❌ <b>${first(fullName)} bugun darsda yo'q</b>\n👥 ${where}\n\n🙏 Sababini ustozga yozib qo'ying. Mavzu testi saytda ochiq — uyda yetkazib oladi.` }
    : { text: `⏱ <b>${first(fullName)} biroz kechikib keldi</b>\nAsosiysi — keldi 🙂 Vaqtida kelsa, darsni boshidan oladi.` };
}

/** The lesson summary at «Darsni tasdiqlash». */
export function lessonDoneText(
  fullName: string,
  kind: "present" | "absentNow" | "absentBefore" | "presentPastDay",
  topic: string,
  homework: string | null | undefined,
): TgText {
  const present = kind === "present" || kind === "presentPastDay";
  const head =
    kind === "present"
      ? `📚 <b>Dars yakunlandi</b>`
      : kind === "presentPastDay"
        ? `✅ <b>${first(fullName)} darsga keldi</b>`
        : kind === "absentNow"
          ? `❌ <b>${first(fullName)} bugun darsda yo'q edi</b>`
          : `📚 <b>Dars yakunlandi</b> · ${first(fullName)} yo'q edi`;
  return {
    text:
      head +
      (topic ? `\n📖 ${escapeTg(topic)}` : "") +
      (homework ? `\n🏠 Vazifa: ${escapeTg(homework)}` : "") +
      `\n📝 Mavzu testi ochildi — yechsa <b>+XP</b>` +
      (present ? `\n\n💬 «Bugun nima o'rganding?» deb so'rang 😊` : ""),
  };
}

export function homeworkPostedText(fullName: string, homework: string): TgText {
  return { text: `🏠 <b>Uyga vazifa</b> · ${first(fullName)}\n${escapeTg(homework)}` };
}

/** A topic test result. With the XP before/after it also celebrates a new level. */
export function testText(fullName: string, topic: string, score: number, max: number, xp: number, s?: ChildStats): TgText {
  const ratio = max ? score / max : 0;
  const before = s ? getLevel(Math.max(0, s.xp - xp)) : null;
  const levelUp = Boolean(s && before && s.level.level > before.level);
  const head =
    ratio === 1
      ? `🏆 <b>${score}/${max} — MUKAMMAL!</b>`
      : ratio >= 0.7
        ? `👏 <b>${score}/${max} — zo'r natija!</b>`
        : `📝 <b>${score}/${max}</b> · ${first(fullName)} testni yechdi`;
  const xpLine = xp > 0 ? `\n⚡ +${xp} XP` : "";
  const levelLine = s
    ? levelUp
      ? `\n\n🎉 <b>YANGI DARAJA: ${s.level.level}</b> · «${escapeTg(s.level.name)}»`
      : `\n${bar(s.level.progress)} ${s.level.level + 1}-darajagacha <b>${s.level.needed - s.level.current}</b> XP`
    : "";
  return {
    sticker: ratio === 1 || levelUp ? "party" : undefined,
    text:
      head +
      `\n📖 ${escapeTg(topic)}` +
      xpLine +
      levelLine +
      rankLine(s) +
      (ratio < 0.7 ? `\n\n💡 Qayta yechsa — natija va XP oshadi` : ""),
  };
}

export function miceText(fullName: string, delta: number, total: number, why: string): TgText {
  const reason = why ? `\n💬 ${escapeTg(why)}` : "";
  return delta > 0
    ? { sticker: delta >= 10 ? "proud" : undefined, text: `🐭 <b>+${delta} sichqon!</b> Ustozdan ${first(fullName)}ga${reason}\nJami: <b>${total}</b> 🐭` }
    : { text: `🐭 −${-delta} sichqon · ${first(fullName)}${reason}\nJami: <b>${total}</b> 🐭` };
}

export function giftText(fullName: string, reward: string): TgText {
  return { sticker: "gift", text: `🎁 <b>Sovg'a qo'lida!</b>\n${first(fullName)} yig'gan sichqonlariga oldi: <b>${escapeTg(reward)}</b>\n\nMehnatining mevasi 👏` };
}

export function announcementText(title: string, body: string): TgText {
  return { text: `📢 <b>${escapeTg(title)}</b>${body ? `\n\n${escapeTg(body.slice(0, 3500))}` : ""}${SIGN}` };
}

function balanceLine(balance: number) {
  return balance > 0
    ? `📌 Qolgan: <b>${formatSum(balance)}</b>`
    : balance < 0
      ? `🟢 Oldindan to'langan: <b>${formatSum(-balance)}</b>`
      : `✅ Qarz yo'q`;
}

export function paymentReceivedText(fullName: string, amount: number, month: string, balance: number): TgText {
  return {
    sticker: "paid",
    text: `💚 <b>To'lov qabul qilindi — rahmat!</b>\n💵 <b>${formatSum(amount)}</b> · ${formatMonth(month)} · ${first(fullName)}\n${balanceLine(balance)}` + SIGN,
  };
}

const HOW_TO_PAY = "💳 Naqd, karta yoki o'tkazma — ustozga.";

/** A debt reminder; «newMonth» is the friendlier one sent on the 1st, when the month's fee is added. */
export function paymentReminderText(fullName: string, balance: number, monthlyFee: number, newMonth = false): TgText {
  return {
    text: newMonth
      ? `🗓 <b>Yangi oy — yangi cho'qqilar!</b>\n${first(fullName)} · oylik: <b>${formatSum(monthlyFee)}</b>\nTo'lanishi kerak: <b>${formatSum(balance)}</b>\n${HOW_TO_PAY}` + SIGN
      : `🔔 <b>Kichik eslatma</b>\n${first(fullName)} bo'yicha: <b>${formatSum(balance)}</b>\n${HOW_TO_PAY}\nTo'lagan bo'lsangiz — rahmat, e'tibor bermang 🙏` + SIGN,
  };
}

/** «Ota-onaga maqtov xati» from the mice shop: a short letter from the teacher about the child. */
export function praiseLetterText(fullName: string, teacherName: string, xp: number): TgText {
  const lvl = getLevel(xp);
  return {
    sticker: "party",
    text:
      `💌 <b>Maqtov xati</b>\n\n` +
      `${escapeTg(fullName)} bu xatni o'z sichqonlariga <b>o'zi tanladi</b> — siz uning yutug'ini bilishingizni xohladi 🥹\n\n` +
      `⚡ <b>${xp} XP</b> · ${lvl.level}-daraja «${escapeTg(lvl.name)}»\n` +
      `💪 Darsda faol, mehnatkash\n\n` +
      `Bugun uni albatta maqtang — bu unga katta kuch beradi.\n\n` +
      `<i>Hurmat bilan, ustoz ${escapeTg(teacherName)}</i>` +
      SIGN,
  };
}

/** «Oy o'quvchisi» — sent to the winner's parents when the month is over. */
export function monthStarText(fullName: string, month: string, points: number, groupName: string): TgText {
  return {
    sticker: "party",
    text:
      `🏆 <b>OY O'QUVCHISI!</b>\n\n` +
      `<b>${escapeTg(fullName)}</b> — ${escapeTg(formatMonth(month))} oyining eng faol o'quvchisi\n` +
      `👥 ${escapeTg(groupName)} · ⭐ <b>${points}</b> ball\n\n` +
      `Butun guruh ichida birinchi! Bugun uni alohida tabriklang 🎉` +
      SIGN,
  };
}

/** XP given by the teacher by hand (activity, a project, a contest). */
export function xpGiftText(fullName: string, xp: number, why: string, s?: ChildStats): TgText {
  const before = s ? getLevel(Math.max(0, s.xp - xp)) : null;
  const levelUp = Boolean(s && before && s.level.level > before.level);
  return {
    sticker: levelUp || xp >= 50 ? "proud" : undefined,
    text:
      `⚡ <b>+${xp} XP!</b> Ustozdan ${first(fullName)}ga` +
      (why ? `\n💬 ${escapeTg(why)}` : "") +
      (s
        ? levelUp
          ? `\n\n🎉 <b>YANGI DARAJA: ${s.level.level}</b> · «${escapeTg(s.level.name)}»`
          : `\n${bar(s.level.progress)} ${s.level.level + 1}-darajagacha <b>${s.level.needed - s.level.current}</b> XP`
        : ""),
  };
}
