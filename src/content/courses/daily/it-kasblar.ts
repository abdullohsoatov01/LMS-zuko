import type { Course } from "../../types";
import { q, sort, text } from "./helpers";

/** «IT kasblar olami» — what IT people actually do. One lesson a day. */
export const itCareers: Course = {
  id: "it-kasblar",
  title: "IT kasblar olami",
  emoji: "👩‍💻",
  description: "Kim nima qiladi va senga qaysi kasb mos?",
  gradient: "from-orange-500 to-rose-500",
  badge: { name: "Kelajak mutaxassisi", emoji: "🚀" },
  daily: true,
  lessons: [
    {
      id: "i01-it-nima",
      title: "IT nima va unda kimlar ishlaydi?",
      emoji: "🌍",
      description: "1-kun. IT sohasi va jamoa",
      steps: [
        text("🌍", "IT — hamma joyda", `**IT (axborot texnologiyalari)** — kompyuter, internet va dasturlar bilan bog'liq hamma narsa. Bank ilovasi, Telegram, o'yinlar, Yandex Taxi — hammasini IT jamoalar yaratadi.

**Bitta ilovani kim yasaydi?**
- **Mahsulot menejeri** — nima yasashni hal qiladi.
- **UI/UX dizayner** — qanday ko'rinishi va qulayligini chizadi.
- **Dasturchi** — kod yozadi.
- **Testchi (QA)** — xatolarni qidiradi.
- **DevOps** — serverlarda ishlab turishini ta'minlaydi.

> IT — faqat kod emas! Rasm chizadigan, gaplashadigan, tahlil qiladigan odamlar ham kerak.`),
        q("IT nimaning qisqartmasi?", ["Axborot texnologiyalari", "Internet telefon", "Ilmiy tadqiqot", "Ingliz tili"], 0),
        q("Ilova qanday ko'rinishini kim chizadi?", ["Testchi", "UI/UX dizayner", "DevOps", "Hisobchi"], 1),
        q("Ilovadagi xatolarni maxsus qidiradigan mutaxassis kim?", ["Testchi (QA)", "Dizayner", "Menejer", "Haydovchi"], 0),
        q("Nima yasashni va qaysi tartibda hal qiladigan odam kim?", ["Mahsulot menejeri", "Testchi", "Dasturchi", "DevOps"], 0),
        q("IT da ishlash uchun faqat kod yozishni bilish shartmi?", ["Ha, faqat kod", "Yo'q — dizayn, tahlil, boshqaruv kasblari ham bor", "IT da hech kim ishlamaydi", "Faqat o'yin o'ynash kerak"], 1),
        q("Qaysi biri IT mahsuloti?", ["Telegram ilovasi", "Non", "Velosiped", "Daftar"], 0),
        q("Serverlar to'xtamay ishlashini kim ta'minlaydi?", ["DevOps muhandisi", "Dizayner", "Kontent yozuvchi", "Testchi"], 0),
        q("Bir ilovani odatda kim yasaydi?", ["Bitta odam", "Har xil mutaxassislardan iborat jamoa", "Faqat robot", "Faqat AI"], 1),
      ],
    },
    {
      id: "i02-dasturchi",
      title: "Dasturchi",
      emoji: "⌨️",
      description: "2-kun. Frontend, backend va mobil dasturchilar",
      steps: [
        text("⌨️", "Kompyuterga ish o'rgatadigan odam", `**Dasturchi** — muammoni algoritmga aylantirib, kompyuter tushunadigan tilda yozadi.

- **Frontend** — saytning ko'rinadigan qismi (HTML, CSS, JavaScript).
- **Backend** — server, ma'lumotlar, hisob-kitob (Python, Java, Go).
- **Mobil** — telefon ilovalari (Kotlin — Android, Swift — iPhone).
- **O'yin dasturchisi** — Unity, Unreal.

**Dasturchiga nima kerak:** mantiq, sabr, ingliz tili, xatodan qo'rqmaslik va jamoada ishlash.

> Dasturchi vaqtining katta qismini kod yozishga emas — **o'ylash va xato qidirishga** sarflaydi.`),
        sort("Frontendmi yoki backend?", [["fe", "Frontend", "🎨"], ["be", "Backend", "⚙️"]], [["Tugma rangi va joylashuvi", "fe"], ["Sahifa animatsiyasi", "fe"], ["Parolni tekshirish", "be"], ["Buyurtmani bazaga saqlash", "be"]]),
        q("Android ilovalari ko'pincha qaysi tilda yoziladi?", ["Kotlin", "Swift", "HTML", "Excel"], 0),
        q("Dasturchiga eng kerakli xislat qaysi?", ["Mantiqiy fikrlash va sabr", "Baland ovoz", "Tez yugurish", "Chiroyli yozuv"], 0),
        q("Dasturchi vaqtining katta qismini nimaga sarflaydi?", ["Faqat tez yozishga", "O'ylash va xato qidirishga", "Uxlashga", "Kompyuter ta'mirlashga"], 1),
        q("O'yinlar qaysi dasturda yaratiladi?", ["Unity", "Word", "Paint", "Calculator"], 0),
        q("Nega dasturchiga ingliz tili kerak?", ["Hujjatlar va kod so'zlari asosan inglizcha", "Kerak emas", "Faqat sayohat uchun", "Faqat qo'shiq uchun"], 0),
        q("iPhone ilovalari qaysi tilda yoziladi?", ["Swift", "Kotlin", "CSS", "Word"], 0),
        q("Saytning ko'rinadigan qismi uchun qaysi tillar?", ["HTML, CSS, JavaScript", "Excel va Word", "Faqat Python", "Rus va ingliz"], 0),
      ],
    },
    {
      id: "i03-dizayner",
      title: "UI/UX dizayner",
      emoji: "🎨",
      description: "3-kun. Chiroyli va qulay ilova",
      steps: [
        text("🎨", "Foydalanuvchi uchun qulaylik", `- **UI (User Interface)** — ko'rinish: ranglar, tugmalar, shriftlar, ikonkalar.
- **UX (User Experience)** — qulaylik: foydalanuvchi kerakli narsani **tez va adashmasdan** topadimi?

**Dizayner nima qiladi:**
1. Foydalanuvchilar bilan gaplashadi — muammosini tushunadi.
2. Qog'ozda eskiz chizadi.
3. **Figma**'da maket yasaydi.
4. Odamlarga sinatib ko'radi va tuzatadi.

> Yaxshi dizayn sezilmaydi — hamma narsa o'z-o'zidan tushunarli bo'ladi.`),
        q("UI nimaga javob beradi?", ["Ko'rinishga: rang, tugma, shrift", "Server tezligiga", "Parol xavfsizligiga", "Internet narxiga"], 0),
        q("UX nimaga javob beradi?", ["Foydalanish qulayligiga", "Faqat rangga", "Kompyuter narxiga", "Kod tiliga"], 0),
        q("Dizaynerlar maketni ko'pincha qaysi dasturda yasaydi?", ["Figma", "Excel", "Telegram", "Calculator"], 0),
        q("Dizayner ishni nimadan boshlaydi?", ["Foydalanuvchi muammosini tushunishdan", "Rang tanlashdan", "Kod yozishdan", "Reklamadan"], 0),
        q("Ilovada «To'lash» tugmasi juda kichik va kulrang. Bu qaysi muammo?", ["UX/UI muammosi", "Internet muammosi", "Server muammosi", "Muammo emas"], 0),
        q("«Yaxshi dizayn sezilmaydi» degani nima?", ["Hamma narsa o'z-o'zidan tushunarli bo'ladi", "Dizayn umuman yo'q", "Ekran qora", "Rasm yo'q"], 0),
        q("Maketni odamlarga sinatib ko'rish nima uchun kerak?", ["Qayerda adashishini bilib, tuzatish uchun", "Vaqt o'tkazish uchun", "Kerak emas", "Reklama uchun"], 0),
        q("Qaysi biri yaxshi UX?", ["Kerakli tugma 1 bosishda topiladi", "Tugma 5 ta menyu ichida yashiringan", "Har sahifada boshqa rang va joy", "Matn juda mayda"], 0),
      ],
    },
    {
      id: "i04-tahlilchi",
      title: "Ma'lumotlar tahlilchisi",
      emoji: "📈",
      description: "4-kun. Raqamlardan xulosa chiqarish",
      steps: [
        text("📈", "Raqamlar gapiradi", `**Ma'lumotlar tahlilchisi (Data analyst)** — ko'p raqamlar ichidan **foydali xulosa** topadi.

**Misol:** do'kon savdolari → «Yozda muzqaymoq 3 baravar ko'p sotiladi» → yozda ko'proq muzqaymoq keltiramiz.

**Asboblari:** **Excel / Google Sheets**, diagrammalar, SQL, Power BI.

**Qadamlar:** savol qo'y → ma'lumot yig' → tozala (xatolarni olib tashla) → tahlil qil → diagramma bilan ko'rsat → xulosa.

> Diagramma — 1000 ta raqamni bir qarashda tushuntiradi.`),
        q("Tahlilchi nima qiladi?", ["Raqamlardan foydali xulosa chiqaradi", "Rasm chizadi", "Kompyuter yig'adi", "Qo'shiq yozadi"], 0),
        q("Tahlilchi eng ko'p qaysi dasturni ishlatadi?", ["Excel / Google Sheets", "Paint", "Telegram", "Kamera"], 0),
        q("Ma'lumotni «tozalash» nima degani?", ["Xato va takroriy yozuvlarni olib tashlash", "Kompyuterni artish", "Hamma ma'lumotni o'chirish", "Ekranni tozalash"], 0),
        q("Oylar bo'yicha sotuvlar o'zgarishini ko'rsatish uchun qaysi diagramma mos?", ["Chiziqli grafik", "Rasm", "She'r", "Jadvalsiz matn"], 0),
        q("«Dushanbada mijozlar eng kam» — tahlilchi qanday maslahat berishi mumkin?", ["Dushanba kuni chegirma qilish", "Do'konni yopish", "Hech narsa", "Narxni oshirish"], 0),
        q("Tahlil qaysi qadamdan boshlanadi?", ["Savol qo'yishdan", "Diagramma chizishdan", "Xulosadan", "Hisobotdan"], 0),
        q("Sinfdagi baholar o'rtachasini topish — bu…", ["Kichik ma'lumot tahlili", "Dizayn", "Dasturlash tili", "Kiberhujum"], 0),
        q("Diagrammaning foydasi nima?", ["Ko'p raqamlarni bir qarashda tushuntiradi", "Raqamlarni yashiradi", "Faqat bezak", "Kompyuterni tezlashtiradi"], 0),
      ],
    },
    {
      id: "i05-kiberxavfsizlik",
      title: "Kiberxavfsizlik mutaxassisi",
      emoji: "🛡️",
      description: "5-kun. Raqamli dunyoning qo'riqchisi",
      steps: [
        text("🛡️", "Raqamli qo'riqchi", `**Kiberxavfsizlik mutaxassisi** — kompaniya va odamlarni xakerlardan himoya qiladi.

- **Himoyachi (Blue team)** — hujumlarni kuzatadi va to'xtatadi.
- **Oq xaker (Pentester)** — **ruxsat bilan** tizimni buzib ko'radi va zaif joylarni topadi.
- **Qora xaker** — ruxsatsiz buzadi — bu **jinoyat**.

**Kerakli bilimlar:** tarmoqlar, operatsion tizimlar, mantiq, diqqat, halollik.

> Farq bitta so'zda: **ruxsat**. Ruxsat bilan — kasb, ruxsatsiz — jinoyat.`),
        q("Oq xaker (pentester) nima qiladi?", ["Ruxsat bilan tizimdagi zaif joylarni topadi", "Pul o'g'irlaydi", "Saytlarni buzib ketadi", "Hech narsa"], 0),
        q("Oq va qora xaker orasidagi asosiy farq?", ["Ruxsat", "Kompyuter rangi", "Yoshi", "Internet tezligi"], 0),
        q("Kiberxavfsizlik mutaxassisiga eng kerakli xislat?", ["Halollik va diqqat", "Dangasalik", "Sir saqlamaslik", "Shoshqaloqlik"], 0),
        q("Maktab saytini «sinab ko'rish» uchun ruxsatsiz buzish…", ["Qonunga zid — jinoyat", "Yaxshi ish", "Kasb", "O'yin"], 0),
        q("Blue team nima qiladi?", ["Hujumlarni kuzatib, to'xtatadi", "Saytlarni bezaydi", "Reklama qiladi", "O'yin yasaydi"], 0),
        q("Kiberxavfsizlikni o'rganish uchun qaysi bilim kerak?", ["Tarmoqlar va operatsion tizimlar", "Faqat rasm chizish", "Faqat sport", "Faqat musiqa"], 0),
        q("Kompaniyaga pentester nima uchun kerak?", ["Xakerlardan oldin zaif joyni topib, yopish uchun", "Xodimlarni kuzatish uchun", "Kerak emas", "Saytni o'chirish uchun"], 0),
        q("Kiberxavfsizlik mutaxassislariga talab qanday?", ["Juda katta va o'sib bormoqda", "Hech kimga kerak emas", "Faqat kinoda bor", "Kamaymoqda"], 0),
      ],
    },
    {
      id: "i06-ai-muhandis",
      title: "AI muhandisi",
      emoji: "🤖",
      description: "6-kun. Sun'iy intellektni yaratuvchilar",
      steps: [
        text("🤖", "Mashinalarni o'rgatuvchi", `**AI muhandisi** — sun'iy intellekt modellarini o'qitadi va ilovalarga qo'shadi.

- **ML muhandisi** — ma'lumotlardan modelni o'qitadi.
- **Prompt muhandisi** — AI'dan eng yaxshi javob olish uchun ko'rsatma yozadi.
- **AI etika mutaxassisi** — AI adolatli va xavfsiz ishlashini kuzatadi.

**Ish jarayoni:** ma'lumot yig'ish → modelni o'qitish → sinash → ilovaga qo'shish → kuzatish.

**Kerak:** matematika, mantiq, ingliz tili, qiziquvchanlik.

> Zuko'dagi Qorinvoy ham AI — uni ham odamlar sozlagan! 🐱`),
        q("ML muhandisi nima qiladi?", ["Ma'lumotlardan AI modelini o'qitadi", "Kompyuter sotadi", "Rasm chizadi", "Server yig'adi"], 0),
        q("Prompt muhandisi nima qiladi?", ["AI'ga yaxshi ko'rsatma yozadi", "Telefon ta'mirlaydi", "Kitob chop etadi", "Haydovchilik qiladi"], 0),
        q("AI etika mutaxassisi nimani kuzatadi?", ["AI adolatli va xavfsiz ishlashini", "AI rangini", "Server narxini", "Internet tezligini"], 0),
        q("AI muhandisiga qaysi fan ayniqsa kerak?", ["Matematika", "Jismoniy tarbiya", "Chizmachilik", "Musiqa"], 0),
        q("AI yaratish jarayonida birinchi qadam?", ["Ma'lumot yig'ish", "Ilovaga qo'shish", "Reklama qilish", "Sotish"], 0),
        q("Qorinvoy (Zuko'dagi mushuk-AI) ni kimlar sozlagan?", ["Odamlar", "O'zi paydo bo'lgan", "Mushuklar", "Hech kim"], 0),
        q("Model o'qitilgandan keyin nima qilinadi?", ["Sinab ko'riladi", "Darhol tashlanadi", "Hech narsa", "Unutiladi"], 0),
        q("Kelajakda AI bilan ishlay oladigan odamlarga talab…", ["Oshadi", "Yo'qoladi", "O'zgarmaydi", "Faqat kinoda"], 0),
      ],
    },
    {
      id: "i07-kontent",
      title: "Kontent va o'yin yaratuvchilari",
      emoji: "🎬",
      description: "7-kun. Video, o'yin dizayni va SMM",
      steps: [
        text("🎬", "Ijodkor IT kasblar", `- **SMM mutaxassisi** — kompaniyaning ijtimoiy tarmoqlarini yuritadi: post, rasm, video.
- **Video montajchi** — CapCut, Premiere'da videoni kesadi va bezaydi.
- **Game designer** — o'yin qoidalari, darajalar va qiziqarlilikni o'ylab topadi (kod yozmasligi mumkin!).
- **3D modelyer** — Blender'da qahramon va olamni yasaydi.
- **Copywriter** — reklama va sayt matnlarini yozadi.

> Agar sen chizishni, hikoya yozishni yoki video olishni yaxshi ko'rsang — IT da senga ham joy bor!`),
        q("Kompaniyaning Instagram sahifasini kim yuritadi?", ["SMM mutaxassisi", "DevOps", "Backend dasturchi", "Hisobchi"], 0),
        q("O'yin qoidalari va darajalarini kim o'ylab topadi?", ["Game designer", "Testchi", "Tahlilchi", "Montajchi"], 0),
        q("3D qahramonlar qaysi dasturda yasaladi?", ["Blender", "Excel", "Word", "Notepad"], 0),
        q("Reklama matnlarini kim yozadi?", ["Copywriter", "DevOps", "Pentester", "Server"], 0),
        q("Videoni kesish va bezash uchun dastur?", ["CapCut", "Calculator", "Excel", "Paint"], 0),
        q("Game designer albatta kod yozishi shartmi?", ["Yo'q — u asosan o'yin g'oyasi va qoidalarini o'ylaydi", "Ha, faqat kod", "U hech narsa qilmaydi", "U faqat rasm chizadi"], 0),
        sort("Bu kasb nima bilan ko'proq ishlaydi?", [["vis", "Rasm va video", "🎨"], ["word", "So'z va matn", "✍️"]], [["3D modelyer", "vis"], ["Video montajchi", "vis"], ["Copywriter", "word"], ["Ssenariy yozuvchi", "word"]]),
        q("Chizishni yaxshi ko'rgan o'quvchiga qaysi IT kasb mos kelishi mumkin?", ["UI dizayner yoki 3D modelyer", "Faqat backend", "Faqat server", "Hech qaysi"], 0),
      ],
    },
    {
      id: "i08-yol-xarita",
      title: "Mening IT yo'lim",
      emoji: "🧭",
      description: "8-kun. Qaysi kasb senga mos va qanday boshlash kerak",
      steps: [
        text("🧭", "Bugundan boshla!", `**Qaysi kasb senga mos?**
- Mantiq va jumboqlarni yaxshi ko'rasan → **dasturchi, tahlilchi**.
- Chizish, ranglar → **dizayner, 3D modelyer**.
- Detektiv bo'lishni → **kiberxavfsizlik**.
- Hikoya, video → **kontent, game designer**.
- Hammasini boshqarishni → **mahsulot menejeri**.

**Yo'l xarita:**
1. Kompyuter savodxonligi va **tez yozish** ⌨️
2. **Ingliz tili** 🇬🇧
3. Bitta yo'nalishni tanlab, kichik loyihalar
4. **Portfolio** — qilgan ishlaring to'plami

> Eng muhimi — har kuni ozgina. Zuko'dagi kunlik darslar aynan shu uchun! 🔥`),
        q("Jumboq va mantiqni yaxshi ko'radiganlarga qaysi kasb mos?", ["Dasturchi yoki tahlilchi", "Faqat montajchi", "Faqat SMM", "Hech qaysi"], 0),
        q("Portfolio nima?", ["Qilgan ishlaringning to'plami", "Sumka", "Parol", "Kompyuter turi"], 0),
        q("IT yo'lini nimadan boshlash kerak?", ["Kompyuter savodxonligi va tez yozishdan", "Darhol kompaniya ochishdan", "Hech narsa qilmaslikdan", "Telefon sotib olishdan"], 0),
        q("Nega ingliz tili muhim?", ["IT dagi asosiy ma'lumotlar inglizcha", "Kerak emas", "Faqat maktab uchun", "Faqat musiqa uchun"], 0),
        sort("Qaysi kasbga mos qiziqish?", [["dev", "Dasturchi", "⌨️"], ["des", "Dizayner", "🎨"], ["sec", "Kiberxavfsizlik", "🛡️"]], [["Mantiqiy masalalar yechish", "dev"], ["Ranglar va shakllar bilan o'ynash", "des"], ["Sirli muammoni tergov qilish", "sec"]]),
        q("Muvaffaqiyatning siri nima?", ["Har kuni ozgina o'rganish", "Bir kunda hammasini o'rganish", "Faqat imtihon oldidan", "O'rganmaslik"], 0),
        q("Hammasini rejalashtirib, jamoani boshqarishni yoqtiradiganlarga?", ["Mahsulot menejeri", "Pentester", "3D modelyer", "Montajchi"], 0),
        q("Kichik loyihalar nima uchun kerak?", ["Tajriba orttirish va portfolio uchun", "Vaqt o'tkazish uchun", "Kerak emas", "Kompyuterni charchatish uchun"], 0),
      ],
    },
  ],
};
