import type { Course } from "../../types";
import { keys, order, q, sort, text } from "./helpers";

/**
 * «Kompyuter savodxonligi» — keyboard, mouse, typing, editing and the hot keys, practised on the real keyboard.
 * Self-study, one lesson a day. Keys steps only use combos a web page can catch; OS-level ones (Win+…, Alt+Tab)
 * are asked as questions.
 */
export const computerLiteracy: Course = {
  id: "kompyuter-savodxonligi",
  title: "Kompyuter savodxonligi",
  emoji: "⌨️",
  description:
    "Klaviatura, sichqoncha va issiq klavishlar — haqiqiy klaviaturada mashq.",
  gradient: "from-cyan-500 to-blue-600",
  badge: { name: "Klaviatura ustasi", emoji: "⌨️" },
  daily: true,
  lessons: [
    {
      id: "s01-klaviatura-xaritasi",
      title: "Klaviatura xaritasi",
      emoji: "🗺️",
      description: "1-kun. Tugmalar guruhlari: harflar, raqamlar, F-tugmalar, boshqaruv",
      steps: [
        text("🗺️", "Klaviaturada qanday tugmalar bor?", `| Guruh | Tugmalar | Vazifasi |
|---|---|---|
| **Harf va raqamlar** | A–Z, 0–9 | Matn yozish |
| **Probel** | Space (eng uzun) | So'zlar orasiga bo'sh joy |
| **Enter** | ↵ | Tasdiqlash, yangi qator |
| **Backspace** | ⟵ | Kursordan **chapdagi** belgini o'chiradi |
| **Delete** | Del | Kursordan **o'ngdagi** belgini o'chiradi |
| **Shift** | ⇧ (ikkita) | Bosh harf va tepadagi belgilar (!, ?) |
| **Ctrl, Alt** | | Issiq klavishlar uchun yordamchilar |
| **Win** | ⊞ | Start menyusi |
| **Esc** | | Bekor qilish, chiqish |
| **Tab** | ⇥ | Keyingi maydonga o'tish |
| **F1–F12** | | Maxsus vazifalar: F1 — yordam, F2 — nomini o'zgartirish, F5 — yangilash |
| **Strelkalar** | ← ↑ → ↓ | Kursorni yurgizish |

> **Issiq klavish** — bir necha tugmani birga bosib, buyruqni tez bajarish. Avval Ctrl'ni bosib **ushlab turasan**, keyin harfni bosasan.`),
        keys("Kursordan chapdagi belgini o'chiradigan tugmani bos", "Backspace", ["Delete", "Enter", "Tab"], "Backspace — chapga o'chiradi, Delete — o'ngga."),
        keys("Tasdiqlash yoki yangi qatorga o'tish tugmasini bos", "Enter", ["Space", "Tab", "Esc"]),
        keys("Oynani bekor qilib chiqadigan «qochish» tugmasini bos", "Esc", ["Enter", "F1", "Tab"]),
        q("Klaviaturadagi eng uzun tugma qaysi?", ["Enter", "Probel (Space)", "Shift", "Ctrl"], 1),
        q("Delete tugmasi qaysi belgini o'chiradi?", ["Kursordan chapdagi", "Kursordan o'ngdagi", "Hamma matnni", "Hech narsani"], 1),
        keys("Saytdagi keyingi maydonga (masalan, logindan parolga) o'tish tugmasini bos", "Tab", ["Enter", "Shift", "Esc"]),
        sort("Tugma qaysi guruhga kiradi?", [["fn", "F-tugmalar", "🔢"], ["ctl", "Boshqaruv tugmalari", "🎛️"], ["arr", "Strelkalar", "🧭"]], [["F5", "fn"], ["F2", "fn"], ["Ctrl", "ctl"], ["Shift", "ctl"], ["←", "arr"], ["↓", "arr"]]),
        q("Issiq klavish qanday bosiladi?", ["Hamma tugmani navbat bilan, tez-tez", "Avval Ctrl (yoki Alt, Shift) ni ushlab turib, keyin harfni bosish", "Faqat sichqoncha bilan", "Tugmani 10 soniya ushlab"], 1),
      ],
    },
    {
      id: "s02-sichqoncha",
      title: "Sichqoncha va sensorli panel",
      emoji: "🖱️",
      description: "2-kun. Bosish, ikki marta bosish, o'ng tugma, sudrab olib borish",
      steps: [
        text("🖱️", "Sichqoncha bilan 6 harakat", `- **Bosish (klik)** — chap tugmani bir marta: tanlash, tugmani bosish.
- **Ikki marta bosish** — fayl yoki dasturni **ochish**.
- **O'ng tugma** — **kontekst menyusi**: nusxa olish, nomini o'zgartirish, o'chirish…
- **Sudrab olib borish (drag & drop)** — chap tugmani ushlab turib siljitish: faylni papkaga ko'chirish.
- **G'ildirak** — sahifani yuqoriga-pastga aylantirish.
- **Ctrl + g'ildirak** — kattalashtirish / kichraytirish.

**Noutbukda (sensorli panel):** bir barmoq — kursor, bir marta tegish — bosish, **ikki barmoq** bilan tegish — o'ng tugma, ikki barmoqni surish — aylantirish.`),
        q("Faylni ochish uchun nima qilinadi?", ["Bir marta bosish", "Ikki marta bosish", "O'ng tugmani bosish", "G'ildirakni aylantirish"], 1),
        q("O'ng tugma nima ochadi?", ["Kontekst menyusi (amallar ro'yxati)", "Yangi kompyuter", "Internet", "Hech narsa"], 0),
        q("Faylni papkaga qanday ko'chirasan?", ["Sudrab olib borib, papka ustiga tashlash", "Ikki marta bosib", "G'ildirakni aylantirib", "Esc bosib"], 0),
        q("Sahifani pastga tushirish uchun sichqonchaning qaysi qismi?", ["G'ildirak", "O'ng tugma", "Sim", "Chap tugma ikki marta"], 0),
        keys("Sahifani kattalashtirish uchun Ctrl bilan qaysi tugma? Bosib ko'r", "Ctrl+=", ["Ctrl+-", "Ctrl+0", "Ctrl+B"], "Ctrl + «=» (yoki «+») — kattalashtiradi, Ctrl + «-» — kichraytiradi."),
        keys("Endi sahifani kichraytir", "Ctrl+-", ["Ctrl+=", "Ctrl+0", "Ctrl+M"]),
        keys("Sahifani asl o'lchamiga qaytar", "Ctrl+0", ["Ctrl+=", "Ctrl+-", "Ctrl+O"], "Ctrl + 0 (nol) — 100% asl o'lcham."),
        q("Noutbuk panelida o'ng tugma qanday bosiladi?", ["Ikki barmoq bilan tegish", "Uch marta tegish", "Panelni urib", "Bosib bo'lmaydi"], 0),
      ],
    },
    {
      id: "s03-matn-terish",
      title: "Matn terish: Shift, Caps Lock va belgilar",
      emoji: "🔠",
      description: "3-kun. Bosh harf, belgilar, o'zbekcha harflar va til almashtirish",
      steps: [
        text("🔠", "To'g'ri va chiroyli yoz", `- **Bosh harf:** Shift'ni ushlab, harfni bos → **A**. Bitta harf uchun — Shift, butun so'z uchun — **Caps Lock** (yonib turadi).
- **Tepadagi belgilar:** Shift + 1 → **!**, Shift + / → **?** (ingliz tartibida), Shift + 9 → **(**.
- **O'zbekcha harflar:** o' va g' da **tutuq belgisi** bor: \`oʻ\`, \`gʻ\`. Klaviaturada odatda \`'\` (Enter yonidagi) tugmasi bilan yoziladi.
- **Til almashtirish:** \`Win + Space\` yoki \`Alt + Shift\`. Pastki o'ng burchakda **ENG / RUS** ko'rinadi.
- **Probel** — so'zdan keyin bitta. Vergul va nuqtadan **keyin** probel, **oldin** emas: «Salom, dunyo.»

> Caps Lock yoniq qolsa, parol xato bo'ladi! Kira olmasang — avval Caps Lock'ni tekshir.`),
        keys("Undov belgisini (!) yozish uchun tugmalarni bos", "Shift+1", ["Ctrl+1", "Alt+1", "1"], "Shift + 1 → «!»"),
        q("Butun so'zni KATTA harflarda yozish uchun qaysi tugma qulay?", ["Caps Lock", "Tab", "Esc", "Delete"], 0),
        q("Parol to'g'ri bo'lsa ham kira olmayapsan. Birinchi nimani tekshirasan?", ["Caps Lock yoniqmi", "Monitor rangini", "Sichqoncha simini", "Ovozni"], 0),
        q("Klaviatura tilini almashtirish tugmalari qaysi?", ["Win + Space yoki Alt + Shift", "Ctrl + C", "F5", "Esc"], 0),
        q("Qaysi gap to'g'ri yozilgan?", ["Salom ,dunyo .", "Salom, dunyo.", "Salom,dunyo.", "Salom , dunyo ."], 1),
        keys("Ochiluvchi qavs «(» ni yozish uchun bos", "Shift+9", ["Shift+0", "Ctrl+9", "9"]),
        q("O'zbekcha «o'» va «g'» harflarida nima bor?", ["Tutuq belgisi (apostrof)", "Nuqta", "Vergul", "Hech narsa"], 0),
        q("Bitta bosh harf uchun qaysi usul to'g'ri?", ["Shift'ni ushlab, harfni bosish", "Caps Lock'ni yoqib, yozib, o'chirish", "Esc bosish", "Ikki marta bosish"], 0, "Bitta harf uchun Shift tezroq. Caps Lock — uzun KATTA yozuv uchun."),
      ],
    },
    {
      id: "s04-belgilash",
      title: "Matnni belgilash va kursorni boshqarish",
      emoji: "🖍️",
      description: "4-kun. Ctrl+A, Shift + strelka, Home, End, Ctrl+Backspace",
      steps: [
        text("🖍️", "Sichqonchasiz belgilash", `| Tugmalar | Vazifasi |
|---|---|
| **Ctrl + A** | Hammasini belgilash (All) |
| **Shift + →** | Bitta belgini belgilash |
| **Ctrl + Shift + →** | Butun so'zni belgilash |
| **Home** / **End** | Qator boshiga / oxiriga |
| **Ctrl + Home** / **Ctrl + End** | Matn boshiga / oxiriga |
| **Ctrl + ←** / **Ctrl + →** | So'zma-so'z sakrash |
| **Ctrl + Backspace** | Butun so'zni o'chirish |

**Sichqoncha bilan:** so'z ustida **ikki marta** bosish — so'z belgilanadi, **uch marta** — butun xat boshi.

> Shift = «belgilab bor». Ctrl = «so'zma-so'z / katta qadam».`),
        keys("Butun matnni belgila", "Ctrl+A", ["Ctrl+B", "Ctrl+S", "Shift+A"], "A — All (hammasi)."),
        keys("Kursordan o'ngdagi bitta belgini belgila", "Shift+→", ["Ctrl+→", "→", "Alt+→"]),
        keys("Kursorni qator oxiriga yubor", "End", ["Home", "PageDown", "Ctrl+E"]),
        keys("Kursorni qator boshiga yubor", "Home", ["End", "PageUp", "Esc"]),
        keys("Butun so'zni birdaniga o'chir", "Ctrl+Backspace", ["Backspace", "Delete", "Shift+Backspace"]),
        keys("Butun matnning eng boshiga sakra", "Ctrl+Home", ["Home", "Ctrl+End", "PageUp"]),
        q("So'z ustida ikki marta bossang nima bo'ladi?", ["So'z belgilanadi", "So'z o'chadi", "Fayl ochiladi", "Hech narsa"], 0),
        q("Ctrl + Shift + → nima qiladi?", ["Butun so'zni belgilaydi", "Matnni o'chiradi", "Saqlaydi", "Chop etadi"], 0),
      ],
    },
    {
      id: "s05-nusxa",
      title: "Nusxa olish va qo'yish sehri",
      emoji: "📋",
      description: "5-kun. Ctrl+C, Ctrl+X, Ctrl+V, Ctrl+Z, Ctrl+Y",
      steps: [
        text("📋", "5 ta oltin tugma", `| Tugmalar | Inglizcha | Vazifasi |
|---|---|---|
| **Ctrl + C** | **C**opy | Nusxa olish (asl joyida qoladi) |
| **Ctrl + X** | (qaychi ✂️) | Kesib olish (asl joyidan ketadi) |
| **Ctrl + V** | | Qo'yish |
| **Ctrl + Z** | | Orqaga qaytarish (xatoni bekor qilish) |
| **Ctrl + Y** | | Bekor qilinganni qaytarish |

**Bufer (clipboard)** — nusxa olingan narsa vaqtincha saqlanadigan «cho'ntak». \`Win + V\` — oxirgi nusxalar tarixi.

> C, X, V — klaviaturada yonma-yon: chap qo'l Ctrl'da, barmoqlar C-X-V da. Juda qulay!`),
        keys("Belgilangan matndan nusxa ol", "Ctrl+C", ["Ctrl+V", "Ctrl+X", "Ctrl+Z"]),
        keys("Nusxani qo'y", "Ctrl+V", ["Ctrl+C", "Ctrl+B", "Ctrl+P"]),
        keys("Matnni kesib ol (asl joyidan olib tashlab)", "Ctrl+X", ["Ctrl+C", "Ctrl+Z", "Ctrl+K"]),
        keys("Voy, xato o'chirib yubording! Orqaga qaytar", "Ctrl+Z", ["Ctrl+Y", "Ctrl+X", "Esc"]),
        keys("Bekor qilingan harakatni qayta tikla", "Ctrl+Y", ["Ctrl+Z", "Ctrl+R", "Ctrl+V"]),
        q("Ctrl+C va Ctrl+X farqi?", ["Farqi yo'q", "C — nusxa (asli qoladi), X — kesish (asli ketadi)", "X — saqlash", "C — o'chirish"], 1),
        order("Matnni boshqa joyga ko'chirish tartibi", ["Matnni belgila", "Ctrl + X", "Kursorni yangi joyga qo'y", "Ctrl + V"]),
        q("Nusxa olingan matn vaqtincha qayerda turadi?", ["Buferda (clipboard)", "Savatchada", "Internetda", "Printerda"], 0),
      ],
    },
    {
      id: "s06-word",
      title: "Word va hujjatlar issiq klavishlari",
      emoji: "📝",
      description: "6-kun. Qalin, kursiv, tagiga chiziq, saqlash, chop etish",
      steps: [
        text("📝", "Hujjat bilan tez ishlash", `| Tugmalar | Vazifasi |
|---|---|
| **Ctrl + B** | **Qalin** (Bold) |
| **Ctrl + I** | *Kursiv* (Italic) |
| **Ctrl + U** | Tagiga chiziq (Underline) |
| **Ctrl + S** | Saqlash (Save) |
| **Ctrl + P** | Chop etish (Print) |
| **Ctrl + F** | Qidirish (Find) |
| **Ctrl + H** | Topib almashtirish |
| **Ctrl + E** | Markazga tekislash |
| **Ctrl + N** | Yangi hujjat |
| **Ctrl + Enter** | Yangi sahifa |

> **Ctrl + S ni tez-tez bos!** Chiroq o'chsa, saqlanmagan ish yo'qoladi.`),
        keys("Belgilangan so'zni qalin qil", "Ctrl+B", ["Ctrl+I", "Ctrl+U", "Ctrl+Q"], "B — Bold (qalin)."),
        keys("Kursiv (qiya) qil", "Ctrl+I", ["Ctrl+B", "Ctrl+K", "Ctrl+U"]),
        keys("Tagiga chiziq tort", "Ctrl+U", ["Ctrl+B", "Ctrl+I", "Ctrl+L"]),
        keys("Hujjatni saqla", "Ctrl+S", ["Ctrl+P", "Ctrl+A", "Ctrl+D"]),
        keys("Hujjatni chop etishga yubor", "Ctrl+P", ["Ctrl+S", "Ctrl+O", "Ctrl+E"]),
        keys("Matndan so'z qidir", "Ctrl+F", ["Ctrl+H", "Ctrl+G", "Ctrl+A"]),
        q("Chiroq o'chishidan qo'rqsang, nima qilish kerak?", ["Ctrl+S ni tez-tez bosish", "Hech narsa", "Monitorni o'chirish", "Ctrl+P bosish"], 0),
        q("Word'da yangi sahifaga o'tish uchun?", ["Ctrl + Enter", "Ko'p marta Enter", "Esc", "Ctrl + C"], 0, "Enter'ni ko'p bosish emas — Ctrl + Enter toza yangi sahifa ochadi."),
      ],
    },
    {
      id: "s07-windows",
      title: "Windows oynalari ustasi",
      emoji: "🪟",
      description: "7-kun. Win, Alt+Tab, Win+D, Win+E, Win+L, oynalarni yonma-yon qo'yish",
      steps: [
        text("🪟", "Oynalarni boshqar", `| Tugmalar | Vazifasi |
|---|---|
| **Win** | Start menyusi |
| **Alt + Tab** | Ochiq oynalar orasida o'tish |
| **Win + D** | Ish stoliga chiqish (hamma oyna yashirinadi) |
| **Win + E** | Fayllar (Explorer) ni ochish |
| **Win + L** | Kompyuterni qulflash (Lock) 🔒 |
| **Win + ← / →** | Oynani ekranning yarmiga qo'yish |
| **Win + ↑** | Oynani butun ekranga |
| **Alt + F4** | Oynani yopish |
| **Win + I** | Sozlamalar |

> Kompyuterdan turib ketayotganingda **Win + L** — hech kim fayllaringni ko'rmaydi.`),
        q("Ochiq oynalar orasida tez o'tish uchun?", ["Alt + Tab", "Ctrl + C", "Win + L", "F5"], 0),
        q("Kompyuterdan bir daqiqaga turib ketyapsan. Qaysi tugmalar uni qulflaydi?", ["Win + L", "Win + D", "Ctrl + Z", "Alt + F4"], 0),
        q("Fayllar oynasini (Explorer) ochish uchun?", ["Win + E", "Win + I", "Ctrl + E", "Alt + E"], 0),
        q("Hamma oynani yashirib, ish stoliga chiqish?", ["Win + D", "Win + L", "Ctrl + D", "Esc"], 0),
        q("Ikki oynani yonma-yon qo'yish uchun?", ["Win + ← va Win + →", "Ctrl + C va Ctrl + V", "F1", "Alt + Shift"], 0),
        q("Oynani yopish tugmalari?", ["Alt + F4", "Alt + Tab", "Win + E", "Ctrl + A"], 0),
        sort("Bu tugmalar nima qiladi?", [["lock", "Qulflash", "🔒"], ["desk", "Ish stoli", "🖥️"], ["set", "Sozlamalar", "⚙️"]], [["Win + L", "lock"], ["Win + D", "desk"], ["Win + I", "set"]]),
        q("Start menyusini ochadigan tugma?", ["Win (⊞)", "Tab", "Enter", "Shift"], 0),
      ],
    },
    {
      id: "s08-fayllar",
      title: "Fayllar bilan tez ishlash",
      emoji: "🗂️",
      description: "8-kun. F2, Delete, yangi papka, qidiruv va tiklash",
      steps: [
        text("🗂️", "Explorer'da usta bo'l", `| Tugmalar | Vazifasi |
|---|---|
| **F2** | Fayl nomini o'zgartirish |
| **Delete** | Savatchaga o'chirish |
| **Shift + Delete** | **Butunlay** o'chirish (savatchasiz!) ⚠️ |
| **Ctrl + Shift + N** | Yangi papka |
| **Enter** | Faylni ochish |
| **Ctrl + Z** | O'chirilgan faylni qaytarish (darhol) |
| **Ctrl + bosish** | Bir nechta faylni tanlash |
| **Shift + bosish** | Ketma-ket fayllarni tanlash |
| **Ctrl + F** yoki **F3** | Fayl qidirish |

> Shift + Delete'dan ehtiyot bo'l — fayl savatchaga tushmaydi!`),
        keys("Tanlangan fayl nomini o'zgartirish tugmasini bos", "F2", ["F5", "F1", "Ctrl+R"], "F2 — eng tez nom o'zgartirish."),
        q("Yangi papka yaratish tugmalari?", ["Ctrl + Shift + N", "Ctrl + N", "Alt + P", "F2"], 0),
        q("Shift + Delete nima qiladi?", ["Faylni butunlay, savatchasiz o'chiradi", "Faylni nusxalaydi", "Faylni ochadi", "Faylni saqlaydi"], 0),
        q("Bir-biridan uzoq 3 ta faylni tanlash uchun?", ["Ctrl'ni ushlab, har biriga bosish", "Shift'ni ushlab bosish", "Ikki marta bosish", "Esc"], 0),
        q("Ketma-ket turgan 10 ta faylni tanlash uchun?", ["Birinchisiga bosib, Shift bilan oxirgisiga bosish", "Har biriga ikki marta bosish", "F2", "Ctrl + Z"], 0),
        q("Faylni adashib o'chirding. Darhol qaysi tugmalar qaytaradi?", ["Ctrl + Z", "Ctrl + Y", "Delete", "F2"], 0),
        keys("Tanlangan faylni ochish tugmasini bos", "Enter", ["Space", "F2", "Tab"]),
        q("O'chirilgan fayl qayerga tushadi (oddiy Delete bilan)?", ["Savatchaga (Recycle Bin)", "Internetga", "Ish stoliga", "Butunlay yo'qoladi"], 0),
      ],
    },
    {
      id: "s09-brauzer",
      title: "Brauzer issiq klavishlari",
      emoji: "🌐",
      description: "9-kun. Tablar, yangilash, xatcho'p, qidirish, kattalashtirish",
      steps: [
        text("🌐", "Internetda tezroq yur", `| Tugmalar | Vazifasi |
|---|---|
| **Ctrl + T** | Yangi tab |
| **Ctrl + W** | Tabni yopish |
| **Ctrl + Shift + T** | Adashib yopilgan tabni qaytarish ✨ |
| **Ctrl + Tab** | Keyingi tabga o'tish |
| **F5** yoki **Ctrl + R** | Sahifani yangilash |
| **Ctrl + D** | Xatcho'pga saqlash |
| **Ctrl + F** | Sahifadan so'z qidirish |
| **Ctrl + L** | Manzil satriga o'tish |
| **Ctrl + H** | Tarix |
| **Space** | Sahifani pastga tushirish |

> Tab adashib yopildimi? Vahima qilma — **Ctrl + Shift + T**!`),
        keys("Sahifani yangila (F-tugma bilan)", "F5", ["F2", "F1", "F12"]),
        keys("Sahifani Ctrl bilan yangila", "Ctrl+R", ["Ctrl+T", "Ctrl+N", "Ctrl+Y"], "R — Refresh/Reload (yangilash)."),
        keys("Shu sahifani xatcho'pga saqla", "Ctrl+D", ["Ctrl+S", "Ctrl+B", "Ctrl+H"]),
        keys("Sahifadan so'z qidir", "Ctrl+F", ["Ctrl+G", "Ctrl+Q", "F3"]),
        q("Adashib yopilgan tabni qaytarish?", ["Ctrl + Shift + T", "Ctrl + Z", "Ctrl + T", "F5"], 0),
        q("Yangi tab ochish?", ["Ctrl + T", "Ctrl + W", "Ctrl + N", "Ctrl + D"], 0),
        q("Tabni yopish?", ["Ctrl + W", "Ctrl + T", "Esc", "Ctrl + Q"], 0),
        q("Brauzer tarixini ochish?", ["Ctrl + H", "Ctrl + D", "Ctrl + J", "F5"], 0),
      ],
    },
    {
      id: "s10-skrinshot",
      title: "Skrinshot va ekranni yozish",
      emoji: "📸",
      description: "10-kun. PrtSc, Win+Shift+S, ekran videosi",
      steps: [
        text("📸", "Ekranni suratga ol", `| Tugmalar | Vazifasi |
|---|---|
| **PrtSc** (Print Screen) | Butun ekran buferga — keyin Ctrl+V bilan qo'yasan |
| **Win + Shift + S** | Ekranning kerakli qismini qirqib olish ✂️ |
| **Win + PrtSc** | Butun ekran avtomatik **Rasmlar → Skrinshotlar** papkasiga saqlanadi |
| **Alt + PrtSc** | Faqat faol oyna |
| **Win + G** | Ekranni video qilib yozish paneli (Xbox Game Bar) |

**Qachon kerak:** ustozga xatoni ko'rsatish, yo'riqnoma yozish, chiroyli natijani saqlash.

> Skrinshotda shaxsiy ma'lumot (parol, telefon, manzil) qolmasin — yuborishdan oldin tekshir!`),
        q("Ekranning faqat bir qismini qirqib olish uchun?", ["Win + Shift + S", "Ctrl + C", "F5", "Alt + Tab"], 0),
        q("Skrinshot avtomatik papkaga saqlanishi uchun?", ["Win + PrtSc", "PrtSc", "Ctrl + P", "Shift + S"], 0),
        q("Faqat faol oynani suratga olish?", ["Alt + PrtSc", "Win + D", "Ctrl + A", "Esc"], 0),
        q("PrtSc bosganingdan keyin rasm qayerda?", ["Buferda — Ctrl + V bilan qo'yish mumkin", "Printerda", "Internetda", "Savatchada"], 0),
        q("Ekranni video qilib yozish uchun Windows'da?", ["Win + G (Game Bar)", "Win + L", "Ctrl + R", "F2"], 0),
        q("Ustozga xato skrinshotini yuborishdan oldin nimani tekshirasan?", ["Shaxsiy ma'lumot (parol, telefon) ko'rinmayaptimi", "Rasm rangini", "Hech narsani", "Kompyuter narxini"], 0),
        order("Xatoni ustozga ko'rsatish tartibi", ["Win + Shift + S bos", "Xato joyni belgilab qirqib ol", "Telegram'da ustoz chatini och", "Ctrl + V bilan qo'yib, yubor"]),
        q("Skrinshot qachon foydali?", ["Ustozga xatoni ko'rsatishda", "Hech qachon", "Faqat o'yinda", "Kompyuterni o'chirishda"], 0),
      ],
    },
    {
      id: "s11-muammolar",
      title: "Kompyuter qotib qolsa",
      emoji: "🧯",
      description: "11-kun. Task Manager, qayta ishga tushirish, sozlamalar",
      steps: [
        text("🧯", "Vahima qilma — reja bor", `**Dastur qotib qoldi:**
1. Biroz kut (10–20 soniya).
2. \`Ctrl + Shift + Esc\` — **Vazifalar dispetcheri (Task Manager)** → dasturni tanla → **Vazifani tugatish (End task)**.
3. Yordam bermasa — kompyuterni **qayta ishga tushir** (Restart).

**Hammasi qotdi:** \`Ctrl + Alt + Delete\` → o'ng pastdagi ⏻ → Restart.

**To'g'ri o'chirish:** Start → ⏻ → **O'chirish (Shut down)**. Simni sug'urib o'chirma — fayllar buzilishi mumkin!

**Tezkor sozlamalar:** \`Win + I\` — sozlamalar, \`Win + A\` — Wi-Fi, ovoz, yorug'lik paneli.`),
        q("Vazifalar dispetcherini (Task Manager) ochish?", ["Ctrl + Shift + Esc", "Ctrl + C", "Win + D", "F2"], 0),
        q("Task Manager'da qotgan dasturni yopish tugmasi?", ["End task (Vazifani tugatish)", "Save", "Print", "Open"], 0),
        order("Dastur qotsa, nima qilasan? Tartibla", ["10–20 soniya kut", "Ctrl + Shift + Esc bilan Task Manager'ni och", "Dasturni tanlab End task bos", "Yordam bermasa — Restart"]),
        q("Kompyuterni qanday o'chirish to'g'ri?", ["Start → ⏻ → Shut down", "Simni sug'urib", "Monitorni o'chirib", "Ctrl + Z"], 0),
        q("Wi-Fi, ovoz va yorug'lik paneli qaysi tugmalar bilan ochiladi?", ["Win + A", "Win + L", "Alt + F4", "Ctrl + A"], 0),
        q("Hamma narsa qotib, sichqoncha ham ishlamasa?", ["Ctrl + Alt + Delete → Restart", "Monitorni urish", "Kutib o'tirish bir kun", "Klaviaturani sug'urish"], 0),
        q("Nega simni sug'urib o'chirish xavfli?", ["Ochiq fayllar buzilishi mumkin", "Xavfli emas", "Kompyuter tezlashadi", "Internet uziladi"], 0),
        q("Sozlamalarni ochish?", ["Win + I", "Win + E", "Ctrl + S", "F1"], 0),
      ],
    },
    {
      id: "s12-yakuniy",
      title: "Yakuniy sinov: klaviatura ustasi",
      emoji: "🏆",
      description: "12-kun. Butun kurs: tugmalarni bosib ko'rsat!",
      steps: [
        text("🏆", "Barmoqlaring tayyormi?", `Bu kursda o'rganding:
- Klaviatura xaritasi va **sichqoncha** harakatlari.
- **Shift, Caps Lock**, belgilar va til almashtirish.
- **Belgilash:** Ctrl+A, Shift + strelka, Home/End.
- **Nusxa:** Ctrl + C / X / V / Z / Y.
- **Word:** Ctrl + B / I / U / S / P / F.
- **Windows:** Alt+Tab, Win+D, Win+L, Win+E.
- **Fayllar:** F2, Shift+Delete, Ctrl+Shift+N.
- **Brauzer:** Ctrl+T / W / Shift+T, F5, Ctrl+D.
- **Skrinshot** va **Task Manager**.

Endi hammasini klaviaturada ko'rsat! ⌨️🔥`),
        keys("Hammasini belgila", "Ctrl+A", ["Ctrl+S", "Shift+A", "Ctrl+Z"]),
        keys("Nusxa ol", "Ctrl+C", ["Ctrl+X", "Ctrl+V", "Ctrl+B"]),
        keys("Xatoni bekor qil", "Ctrl+Z", ["Ctrl+Y", "Ctrl+X", "Esc"]),
        keys("Hujjatni saqla", "Ctrl+S", ["Ctrl+P", "Ctrl+D", "Ctrl+A"]),
        keys("Fayl nomini o'zgartir", "F2", ["F5", "Delete", "Ctrl+R"]),
        q("Kompyuterni qulflash?", ["Win + L", "Win + D", "Alt + F4", "Ctrl + L"], 0),
        q("Adashib yopilgan brauzer tabini qaytarish?", ["Ctrl + Shift + T", "Ctrl + T", "Ctrl + Z", "F5"], 0),
        q("Dastur qotsa, Task Manager'ni ochish?", ["Ctrl + Shift + Esc", "Ctrl + Esc", "Win + T", "Alt + Tab"], 0),
      ],
    },
  ],
};
