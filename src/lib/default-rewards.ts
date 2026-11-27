// Ready-made gifts for the mice shop 🐭. The teacher adds them with one button (or they were seeded);
// Prices: 1 🐭 ≈ 1 000 so'm. A student earns ~19,5 🐭 a month on average (+1 coming, +2 homework, 100 XP = 1 🐭),
// so a material gift costs its real price in thousands of so'm; free privileges are the cheap sinks.
/** The free gift whose «given» sends the parents a praise letter (see shop/actions handleOrder). */
export const PRAISE_LETTER_TITLE = "Ota-onaga maqtov xati";

export const DEFAULT_REWARDS: { emoji: string; title: string; price: number; description: string }[] = [
  { emoji: "🍬", title: "Shirinlik", price: 3, description: "Darsdan keyin bitta shirinlik." },
  { emoji: "🌟", title: "Stikerlar to'plami", price: 5, description: "Noutbuk yoki daftarga yopishtirish uchun stikerlar." },
  { emoji: "✏️", title: "Zuko ruchkasi", price: 8, description: "Chiroyli ruchka yoki qalam." },
  { emoji: "📒", title: "Daftar", price: 12, description: "Kod va g'oyalar uchun daftar." },
  { emoji: "💌", title: PRAISE_LETTER_TITLE, price: 8, description: "Ustoz ota-onangga Telegram orqali maqtov xati yuboradi — Zuko stikeri bilan." },
  { emoji: "🎤", title: "Loyihangni guruhga taqdim et", price: 10, description: "Darsda 5 daqiqa o'z loyihang yoki ishingni guruhga ko'rsatasan." },
  { emoji: "👨‍🏫", title: "Ustoz bilan 15 daqiqa shaxsiy dars", price: 15, description: "Tushunmagan mavzuni ustoz bilan yakkama-yakka ko'rib chiqasan." },
  { emoji: "📝", title: "Uyga vazifadan ozod", price: 25, description: "Bir marta uyga vazifani bajarmasang ham bo'ladi." },
  { emoji: "🔑", title: "Zuko brelok", price: 15, description: "Mushukchali brelok — kalit yoki sumkaga." },
  { emoji: "🏆", title: "«Oy o'quvchisi» sertifikati", price: 30, description: "Ismingiz yozilgan chiroyli sertifikat." },
  { emoji: "🖱️", title: "Kompyuter sichqonchasi", price: 70, description: "Haqiqiy sichqoncha — sichqonlarga sichqoncha! 😺" },
  { emoji: "👕", title: "Zuko futbolkasi", price: 80, description: "Mushukchali brendli futbolka." },
];
