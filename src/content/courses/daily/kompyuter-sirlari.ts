import type { Course } from "../../types";
import { order, q, sort, text } from "./helpers";

/** «Kompyuter sirlari» — self-study, one lesson a day. */
export const computerSecrets: Course = {
  id: "kompyuter-sirlari",
  title: "Kompyuter sirlari",
  emoji: "💻",
  description: "Kompyuter ichi, fayllar, internet va bulut.",
  gradient: "from-sky-500 to-indigo-500",
  badge: { name: "Kompyuter ustasi", emoji: "🖥️" },
  daily: true,
  lessons: [
    {
      id: "k01-ichida-nima-bor",
      title: "Kompyuter ichida nima bor?",
      emoji: "🔧",
      description: "1-kun. Protsessor, xotira, disk va ularning vazifasi",
      steps: [
        text("🔧", "Kompyuterning a'zolari", `- **Protsessor (CPU)** — kompyuterning **miyasi**: hamma hisob-kitobni bajaradi.
- **Operativ xotira (RAM)** — **ish stoli**: hozir ochiq dastur va fayllar shu yerda. Kompyuter o'chsa — tozalanadi.
- **Disk (SSD / HDD)** — **shkaf**: fayllar o'chirilganda ham saqlanib qoladi.
- **Videokarta (GPU)** — rasm, video va o'yinlarni chizadi. AI ham GPU'da o'qitiladi.
- **Ona plata** — hamma qismlarni bog'laydigan «shahar yo'llari».

> RAM — tez, lekin vaqtinchalik. Disk — sekinroq, lekin doimiy.`),
        q("Kompyuterning «miyasi» qaysi qism?", ["Monitor", "Protsessor (CPU)", "Sichqoncha", "Kolonka"], 1),
        q("Kompyuter o'chganda qaysi xotira tozalanadi?", ["Disk (SSD)", "Operativ xotira (RAM)", "Fleshka", "Bulut"], 1),
        q("Rasmlaring kompyuter o'chganda ham qayerda saqlanib qoladi?", ["RAM'da", "Diskda", "Protsessorda", "Monitorda"], 1),
        sort("Kiritish yoki chiqarish qurilmasi?", [["in", "Kiritish", "⌨️"], ["out", "Chiqarish", "🖥️"]], [["Klaviatura", "in"], ["Sichqoncha", "in"], ["Mikrofon", "in"], ["Monitor", "out"], ["Printer", "out"], ["Kolonka", "out"]]),
        q("O'yin va videolarni chizadigan qism qaysi?", ["Videokarta (GPU)", "Klaviatura", "Ona plata", "Quvvat bloki"], 0),
        q("RAM ni nimaga o'xshatish mumkin?", ["Shkafga", "Ish stoliga", "Eshikka", "Derazaga"], 1, "Ish stolida hozir ishlayotgan narsalar turadi — ish tugasa, yig'ishtiriladi."),
        q("Hamma qismlarni bir-biriga bog'laydigan katta plata nima deyiladi?", ["Ona plata", "Klaviatura", "Monitor", "Fleshka"], 0),
        q("Qaysi gap to'g'ri?", ["RAM fayllarni abadiy saqlaydi", "Disk — doimiy, RAM — vaqtinchalik xotira", "Monitor hisob-kitob qiladi", "Sichqoncha — chiqarish qurilmasi"], 1),
      ],
    },
    {
      id: "k02-fayl-papka",
      title: "Fayl va papkalar",
      emoji: "📁",
      description: "2-kun. Fayl nomi, kengaytma, papka va tartib",
      steps: [
        text("📁", "Kompyuterdagi tartib", `- **Fayl** — bitta narsa: rasm, matn, musiqa. **Papka** — fayllar qutisi.
- Fayl nomi: **nom + nuqta + kengaytma** — \`insho.docx\`, \`mushuk.jpg\`, \`qoshiq.mp3\`.
- **Kengaytma** fayl turini aytadi: \`.jpg/.png\` — rasm, \`.mp4\` — video, \`.pdf\` — hujjat, \`.zip\` — arxiv.
- **Yo'l (path):** \`D:\\Maktab\\Matematika\\vazifa.docx\` — papkalar ichma-ich.
- O'chirilgan fayl avval **Savatcha (Recycle Bin)** ga tushadi — u yerdan qaytarish mumkin.
- Yaxshi nom: \`2-chorak_matematika_vazifa.docx\`. Yomon nom: \`yangi (3).docx\`.`),
        q("Papka nima?", ["Fayllar saqlanadigan quti", "Bitta rasm", "Internet sayti", "Dastur"], 0),
        sort("Fayl turini kengaytmasidan aniqla", [["img", "Rasm", "🖼️"], ["vid", "Video", "🎬"], ["doc", "Hujjat", "📄"]], [["mushuk.jpg", "img"], ["logo.png", "img"], ["kino.mp4", "vid"], ["insho.docx", "doc"], ["kitob.pdf", "doc"]]),
        q("O'chirilgan fayl birinchi bo'lib qayerga tushadi?", ["Butunlay yo'qoladi", "Savatcha (Recycle Bin) ga", "Internetga", "Fleshkaga"], 1),
        q("Qaysi fayl nomi yaxshiroq?", ["yangi (3).docx", "asdfg.docx", "3-chorak_tarix_referat.docx", "fayl.docx"], 2),
        q("D:\\Maktab\\Rasmlar\\it.jpg — it.jpg qaysi papka ichida?", ["Maktab", "Rasmlar", "D", "it"], 1),
        q(".zip kengaytmali fayl nima?", ["Musiqa", "Bir nechta faylni siqib joylagan arxiv", "Video", "Rasm"], 1),
        order("Yo'lni kattadan kichikka tartibla", ["D: disk", "Maktab papkasi", "Matematika papkasi", "vazifa.docx fayli"]),
        q("Fayl nomidagi nuqtadan keyingi qism nima deyiladi?", ["Kengaytma", "Papka", "Yo'l", "Parol"], 0),
      ],
    },
    {
      id: "k03-tezkor-tugmalar",
      title: "Tezkor tugmalar sehri",
      emoji: "⌨️",
      description: "3-kun. Ctrl+C, Ctrl+V, Alt+Tab va boshqa yorliqlar",
      steps: [
        text("⌨️", "Sichqonchasiz tezlik", `| Tugma | Vazifa |
|---|---|
| \`Ctrl+C\` | Nusxa olish |
| \`Ctrl+V\` | Qo'yish |
| \`Ctrl+X\` | Kesib olish |
| \`Ctrl+Z\` | Orqaga qaytarish |
| \`Ctrl+A\` | Hammasini belgilash |
| \`Ctrl+S\` | Saqlash |
| \`Ctrl+F\` | Qidirish |
| \`Alt+Tab\` | Oynalar orasida o'tish |
| \`Win+D\` | Ish stoliga chiqish |
| \`Win+Shift+S\` | Ekran rasmi (skrinshot) |

> Ustalar sichqonchaga kamroq tegadi — qo'llari klaviaturada.`),
        q("Nusxa olish tugmasi qaysi?", ["Ctrl+V", "Ctrl+C", "Ctrl+Z", "Ctrl+S"], 1),
        q("Xato o'chirib yubording. Qaysi tugma qaytaradi?", ["Ctrl+Z", "Ctrl+A", "Ctrl+X", "Alt+Tab"], 0),
        q("Matnning hammasini belgilash uchun?", ["Ctrl+A", "Ctrl+F", "Ctrl+P", "Win+D"], 0),
        q("Ochiq oynalar orasida tez o'tish uchun?", ["Ctrl+S", "Alt+Tab", "Ctrl+B", "Shift+Enter"], 1),
        q("Sahifadan so'z qidirish uchun?", ["Ctrl+F", "Ctrl+C", "Ctrl+X", "Ctrl+Z"], 0),
        order("Matnni bir joydan boshqa joyga ko'chirish tartibi", ["Matnni belgilash", "Ctrl+X — kesib olish", "Kursorni yangi joyga qo'yish", "Ctrl+V — qo'yish"]),
        q("Ekran rasmini (skrinshot) olish uchun Windows'da?", ["Win+Shift+S", "Ctrl+Z", "Alt+F4", "Ctrl+A"], 0),
        q("Ctrl+C va Ctrl+X farqi nima?", ["Farqi yo'q", "Ctrl+C nusxa oladi, Ctrl+X kesib oladi (asl joyidan olib tashlaydi)", "Ctrl+X saqlaydi", "Ctrl+C o'chiradi"], 1),
      ],
    },
    {
      id: "k04-operatsion-tizim",
      title: "Operatsion tizim va dasturlar",
      emoji: "🪟",
      description: "4-kun. Windows, Android, dastur o'rnatish va yangilash",
      steps: [
        text("🪟", "Kompyuterning boshqaruvchisi", `- **Operatsion tizim (OT)** — kompyuterni boshqaradigan asosiy dastur: Windows, macOS, Linux; telefonda — Android, iOS.
- OT bo'lmasa, kompyuter — temir quti: dasturlar ishga tushmaydi.
- **Dastur (ilova)** — aniq ish uchun: Word — matn, Chrome — internet, Paint — rasm.
- Dasturni faqat **rasmiy joydan** o'rnat: Microsoft Store, Google Play, ishlab chiqaruvchi sayti.
- **Yangilanish (update)** — xatolar tuzatiladi va xavfsizlik teshiklari yopiladi. Uni kechiktirma!
- **Qotib qolsa:** \`Ctrl+Shift+Esc\` — Vazifalar dispetcheri (Task Manager).`),
        q("Operatsion tizim nima?", ["Kompyuterni boshqaradigan asosiy dastur", "Bitta o'yin", "Monitor turi", "Internet sayti"], 0),
        sort("Operatsion tizimmi yoki oddiy dastur?", [["os", "Operatsion tizim", "🪟"], ["app", "Dastur", "📱"]], [["Windows", "os"], ["Android", "os"], ["iOS", "os"], ["Chrome", "app"], ["Word", "app"], ["Telegram", "app"]]),
        q("Dasturni qayerdan o'rnatish xavfsiz?", ["Noma'lum saytdagi «tekin» havoladan", "Rasmiy do'kon yoki ishlab chiqaruvchi saytidan", "Do'stdan kelgan fayldan", "Reklamadagi tugmadan"], 1),
        q("Yangilanish (update) nima uchun kerak?", ["Kompyuterni sekinlashtirish uchun", "Xatolarni tuzatish va xavfsizlikni oshirish uchun", "Fayllarni o'chirish uchun", "Hech qanday foydasi yo'q"], 1),
        q("Dastur qotib qoldi. Vazifalar dispetcherini qaysi tugmalar ochadi?", ["Ctrl+Shift+Esc", "Ctrl+C", "Win+D", "Alt+Tab"], 0),
        q("Telefonlar uchun operatsion tizim qaysi?", ["Excel", "Android", "Chrome", "PowerPoint"], 1),
        q("OT bo'lmasa nima bo'ladi?", ["Hamma narsa ishlayveradi", "Dasturlar ishga tushmaydi", "Internet tezlashadi", "Kompyuter rangi o'zgaradi"], 1),
        q("Rasm chizish uchun qaysi dastur?", ["Paint", "Calculator", "Excel", "Telegram"], 0),
      ],
    },
    {
      id: "k05-internet-qanday",
      title: "Internet qanday ishlaydi?",
      emoji: "🌐",
      description: "5-kun. Server, IP-manzil, Wi-Fi va sayt manzili",
      steps: [
        text("🌐", "Dunyoni bog'lagan to'r", `- **Internet** — millionlab kompyuterlarni bog'lagan ulkan tarmoq.
- **Server** — saytlar saqlanadigan, kecha-kunduz ishlaydigan kuchli kompyuter.
- Har bir qurilmaning **IP-manzili** bor — xuddi uy manzili kabi: \`192.168.1.5\`.
- **Domen** — odam eslab qoladigan nom: \`kun.uz\`. **DNS** domenni IP-manzilga «tarjima» qiladi — internetning telefon kitobi.
- **Wi-Fi** — simsiz ulanish, **router** — uydagi internet «svetofori».
- \`https://\` dagi **s** — **xavfsiz**: ma'lumot shifrlangan. 🔒 qulf belgisiga qara!`),
        q("Server nima?", ["Saytlar saqlanadigan kuchli kompyuter", "Sichqoncha turi", "Monitor", "Bitta rasm"], 0),
        q("DNS nima qiladi?", ["Domen nomini IP-manzilga aylantiradi", "Rasm chizadi", "Parol yaratadi", "Kompyuterni o'chiradi"], 0, "DNS — internetning telefon kitobi: nom → raqam."),
        q("https:// dagi «s» nimani bildiradi?", ["Sekin", "Xavfsiz (secure) — ma'lumot shifrlangan", "Sayt", "Server o'chiq"], 1),
        order("Saytga kirish qanday bo'ladi? Tartibla", ["Manzilni yozasan: kun.uz", "DNS uni IP-manzilga aylantiradi", "Brauzer serverga so'rov yuboradi", "Server sahifani qaytaradi va u ochiladi"]),
        q("IP-manzilni nimaga o'xshatish mumkin?", ["Uy manziliga", "Ovqatga", "Kiyimga", "Ob-havoga"], 0),
        q("Uyda Wi-Fi tarqatadigan qurilma qaysi?", ["Router", "Printer", "Kolonka", "Skaner"], 0),
        q("Qaysi saytga parol kiritish xavfsizroq?", ["http://bank-login.xyz", "https://... va manzil satrida 🔒 bor sayt", "Manzili ko'rinmaydigan sayt", "Reklamadan ochilgan sayt"], 1),
        q("kun.uz — bu nima?", ["Domen (sayt nomi)", "IP-manzil", "Parol", "Fayl kengaytmasi"], 0),
      ],
    },
    {
      id: "k06-brauzer",
      title: "Brauzer va qidiruv ustasi",
      emoji: "🔎",
      description: "6-kun. Tablar, xatcho'p, yaxshi qidiruv so'rovi",
      steps: [
        text("🔎", "Yaxshi qidiruvchi bo'l", `- **Brauzer** — saytlarni ochadigan dastur: Chrome, Edge, Firefox, Safari.
- **Tab** — bitta oynadagi sahifalar: \`Ctrl+T\` — yangi tab, \`Ctrl+W\` — yopish.
- **Xatcho'p (bookmark)** — \`Ctrl+D\`: yoqqan sahifani saqlab qo'yish.
- **Qidiruv sirlari:**
  - Kalit so'zlar: «Amir Temur tug'ilgan yili» — uzun gap emas.
  - Qo'shtirnoq: \`"aniq ibora"\` — so'zlar aynan shu tartibda.
  - Minus: \`yaguar -mashina\` — mashinasiz natijalar.
- **Inkognito** — tarixni saqlamaydi, lekin seni internetda **ko'rinmas qilmaydi**.`),
        q("Qaysi biri brauzer?", ["Chrome", "Word", "Paint", "Windows"], 0),
        q("Yangi tab ochish tugmasi?", ["Ctrl+T", "Ctrl+Z", "Ctrl+S", "Ctrl+A"], 0),
        q("Sahifani xatcho'pga saqlash uchun?", ["Ctrl+D", "Ctrl+X", "Alt+Tab", "Win+D"], 0),
        q("Qaysi qidiruv so'rovi yaxshiroq?", ["«menga iltimos ayting amir temur qachon tug'ilgan ekan»", "«Amir Temur tug'ilgan yili»", "«temur»", "«tarix»"], 1),
        q("\"Alpomish dostoni\" — qo'shtirnoq nima qiladi?", ["Shu iborani aynan qidiradi", "Qidiruvni o'chiradi", "Rasmlarni yashiradi", "Hech narsa"], 0),
        q("«yaguar -mashina» so'rovi nimani topadi?", ["Faqat mashinalarni", "Mashinalardan tashqari natijalarni (hayvon yaguar)", "Hech narsa", "Faqat rasmlarni"], 1),
        q("Inkognito rejimi seni internetda butunlay ko'rinmas qiladimi?", ["Ha", "Yo'q — u faqat qurilmadagi tarixni saqlamaydi", "Ha, agar Wi-Fi bo'lsa", "Faqat kechasi"], 1),
        q("Tabni yopish tugmasi?", ["Ctrl+W", "Ctrl+T", "Ctrl+D", "Ctrl+F"], 0),
      ],
    },
    {
      id: "k07-bulut",
      title: "Bulut va zaxira nusxa",
      emoji: "☁️",
      description: "7-kun. Google Drive, sinxronlash va 3-2-1 qoidasi",
      steps: [
        text("☁️", "Fayllaring yo'qolmasin", `- **Bulut (cloud)** — fayllar boshqa kompaniyaning serverida saqlanadi: Google Drive, OneDrive, iCloud.
- Afzalligi: istalgan qurilmadan ochasan, telefon yo'qolsa ham fayl qoladi, havola bilan ulashasan.
- **Sinxronlash** — o'zgarish hamma qurilmada bir xil bo'ladi.
- **Zaxira nusxa (backup)** — muhim faylning qo'shimcha nusxasi.
- **3-2-1 qoidasi:** **3** ta nusxa, **2** xil joyda, **1** tasi uydan tashqarida (bulutda).
- Ulashishda ehtiyot bo'l: «havolasi bor hamma ko'ra oladi» — shaxsiy fayl uchun xavfli.`),
        q("Bulut xizmatiga misol qaysi?", ["Google Drive", "Paint", "Kalkulyator", "Klaviatura"], 0),
        q("Bulutning afzalligi nima?", ["Faylni istalgan qurilmadan ochish mumkin", "Internet kerak emas", "Fayl hech qachon ulashilmaydi", "Kompyuter tezlashadi"], 0),
        q("3-2-1 qoidasida «1» nimani bildiradi?", ["1 ta nusxa yetarli", "1 ta nusxa uydan tashqarida (masalan, bulutda)", "1 kunda bir marta", "1 ta fleshka"], 1),
        q("Sinxronlash nima?", ["Fayldagi o'zgarish hamma qurilmada bir xil bo'lishi", "Faylni o'chirish", "Faylni chop etish", "Parolni almashtirish"], 0),
        q("Shaxsiy rasmlaringni «havolasi bor hamma ko'ra oladi» qilib ulashish…", ["Xavfsiz", "Xavfli — havola kimga borib qolishini bilmaysan", "Majburiy", "Tezroq"], 1),
        q("Zaxira nusxa nima uchun kerak?", ["Asl fayl yo'qolsa, uni tiklash uchun", "Kompyuterni bezash uchun", "Internetni tezlashtirish uchun", "O'yin o'ynash uchun"], 0),
        q("Telefoning suvga tushib buzildi. Qaysi holatda rasmlaring saqlanib qoladi?", ["Hech qachon", "Agar ular bulutga zaxiralangan bo'lsa", "Agar telefonni quritsang", "Agar ekran butun bo'lsa"], 1),
        q("Bulutdagi fayllar aslida qayerda turadi?", ["Hech qayerda", "Kompaniyaning serverlarida", "Osmonda", "Faqat telefoningda"], 1),
      ],
    },
    {
      id: "k08-yakuniy",
      title: "Yakuniy sinov: kompyuter ustasi",
      emoji: "🏁",
      description: "8-kun. Butun kurs bo'yicha test",
      steps: [
        text("🏁", "Kompyuter ustasi bo'lish vaqti!", `Bu kursda nimalarni o'rganding:
- Kompyuter qismlari: **CPU, RAM, disk, GPU**.
- **Fayl, papka, kengaytma** va tartib.
- **Tezkor tugmalar**: Ctrl+C/V/X/Z/A/S/F, Alt+Tab.
- **Operatsion tizim** va xavfsiz o'rnatish.
- **Internet**: server, IP, DNS, https.
- **Brauzer** va qidiruv sirlari.
- **Bulut** va 3-2-1 zaxira qoidasi.

Endi hammasini tekshiramiz! 💪`),
        q("RAM va disk farqi nima?", ["Farqi yo'q", "RAM — vaqtinchalik ish xotirasi, disk — doimiy saqlash", "Disk tezroq va vaqtinchalik", "RAM — monitor"], 1),
        q("Ctrl+Z nima qiladi?", ["Saqlaydi", "Oxirgi harakatni bekor qiladi", "Nusxa oladi", "Yopadi"], 1),
        q("referat.pdf — bu qanday fayl?", ["Video", "Hujjat", "Musiqa", "Arxiv"], 1),
        q("Windows — bu…", ["Operatsion tizim", "Brauzer", "Bulut", "Videokarta"], 0),
        q("DNS ni nimaga o'xshatgan edik?", ["Telefon kitobiga", "Shkafga", "Ish stoliga", "Svetoforga"], 0),
        q("Aniq iborani qidirish uchun nima ishlatiladi?", ["Qo'shtirnoq \" \"", "Minus -", "Yulduzcha *", "Hech narsa"], 0),
        q("3-2-1 qoidasi nima haqida?", ["Parollar", "Zaxira nusxalar", "Tezkor tugmalar", "Internet tezligi"], 1),
        sort("To'g'ri odatmi yoki xavfli?", [["ok", "To'g'ri", "✅"], ["bad", "Xavfli", "⚠️"]], [["Yangilanishni o'z vaqtida o'rnatish", "ok"], ["Muhim fayllarni bulutga zaxiralash", "ok"], ["Noma'lum saytdan «tekin» dastur yuklash", "bad"], ["Shaxsiy rasmlarni hammaga ochiq havola bilan ulashish", "bad"]]),
      ],
    },
  ],
};
