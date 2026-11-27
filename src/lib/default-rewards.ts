// Ready-made gifts for the mice shop 🐭. The teacher adds them with one button (or they were seeded);
// Prices: a typical student earns ~40 🐭 a month (+1 coming, +2 homework, 100 XP = 3 🐭);
// small gifts ≈ a week, medium ≈ 2–4 weeks, big ones ≈ 3–5 months.
export const DEFAULT_REWARDS: { emoji: string; title: string; price: number; description: string }[] = [
  { emoji: "🍬", title: "Shirinlik", price: 8, description: "Darsdan keyin bitta shirinlik." },
  { emoji: "🌟", title: "Stikerlar to'plami", price: 10, description: "Noutbuk yoki daftarga yopishtirish uchun stikerlar." },
  { emoji: "✏️", title: "Zuko ruchkasi", price: 20, description: "Chiroyli ruchka yoki qalam." },
  { emoji: "🪑", title: "Joyni o'zing tanla", price: 10, description: "Bir hafta davomida xohlagan kompyuteringda o'tirasan." },
  { emoji: "🎧", title: "Darsda musiqa", price: 12, description: "Bitta dars davomida quloqchinda musiqa tinglab ishlash." },
  { emoji: "📒", title: "Daftar", price: 25, description: "Kod va g'oyalar uchun daftar." },
  { emoji: "🎮", title: "15 daqiqa o'yin", price: 25, description: "Darsdan keyin 15 daqiqa kompyuterda o'yin." },
  { emoji: "📝", title: "Uyga vazifadan ozod", price: 40, description: "Bir marta uyga vazifani bajarmasang ham bo'ladi." },
  { emoji: "🔑", title: "Zuko brelok", price: 40, description: "Mushukchali brelok — kalit yoki sumkaga." },
  { emoji: "🏆", title: "«Oy o'quvchisi» sertifikati", price: 60, description: "Ismingiz yozilgan chiroyli sertifikat." },
  { emoji: "🖱️", title: "Kompyuter sichqonchasi", price: 180, description: "Haqiqiy sichqoncha — sichqonlarga sichqoncha! 😺" },
  { emoji: "👕", title: "Zuko futbolkasi", price: 220, description: "Mushukchali brendli futbolka." },
];
