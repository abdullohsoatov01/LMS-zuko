import type { Lesson } from "../../types";

/** 1-oy · Raqamli savodxonlik va AI. Each lesson: a short recap, then the topic test. */
export const month1: Lesson[] = [
  {
    id: "m1-01-raqamli-pasport",
    title: "Raqamli pasport: pochta, parol, 2FA",
    emoji: "🛂",
    description: "1-oy · 1-dars. Pochta, kuchli parol, 2FA va rasmiy xat",
    steps: [
      {
        type: "text",
        emoji: "🛂",
        title: "Darsda nimani o'rgandik",
        body: `- **Pochta** — internetdagi pasporting: Google, ChatGPT, Instagram — hammasiga u orqali kirasan.
- **Kuchli parol formulasi:** 4 ta bog'lanmagan so'z + raqam + belgi. Masalan: \`Osh-Palov-7-Choynak!\`
- **Uzunlik kuchdan muhim:** \`anvar2013\` 3 soniyada buziladi, uzun parol — asrlar.
- **2FA** — ikkinchi qulf: parolni bilishsa ham, telefoningdagi kodsiz kira olmaydi.
- **Rasmiy xat:** mavzu qatori + murojaat + matn + imzo.`,
      },
      {
        type: "quiz",
        question: "Qaysi parol eng kuchli?",
        options: ["anvar2013", "12345678", "Osh-Palov-7-Choynak!", "qwerty"],
        correct: 2,
        explanation: "4 ta bog'lanmagan so'z + raqam + belgi — uzun va taxmin qilib bo'lmaydi.",
      },
      {
        type: "quiz",
        question: "Kuchli parol formulasi qanday edi?",
        options: [
          "Ism + tug'ilgan yil",
          "4 ta bog'lanmagan so'z + raqam + belgi",
          "Faqat raqamlar, kamida 6 ta",
          "Klaviaturadagi qatorni ketma-ket bosish",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "2FA nimadan himoya qiladi?",
        options: [
          "Kompyuter virusidan",
          "Parol o'g'irlansa ham, telefondagi kodsiz hisobga kirib bo'lmaydi",
          "Internet sekin ishlashidan",
          "Spam xatlardan",
        ],
        correct: 1,
        explanation: "Parol — eshik quli, 2FA — ichkaridagi zanjir. Ikkalasi birga — uy qo'rg'on.",
      },
      {
        type: "quiz",
        question: "Parol kuchli bo'lishi uchun eng muhim narsa nima?",
        options: ["Uzunligi", "Bosh harf bilan boshlanishi", "Ismingiz bo'lishi", "Eslab qolish osonligi"],
        correct: 0,
        explanation: "Uzunlik — kuchdan muhim. Har qo'shilgan belgi buzish vaqtini ko'p marta oshiradi.",
      },
      {
        type: "quiz",
        question: "Rasmiy xatda nimalar bo'lishi shart?",
        options: [
          "Faqat matn",
          "Mavzu qatori, murojaat, matn va imzo",
          "Ko'p emoji va stiker",
          "Faqat rasm",
        ],
        correct: 1,
      },
      {
        type: "order",
        question: "Rasmiy xat qismlarini tartib bilan joylashtir",
        items: ["Mavzu qatori", "Murojaat (Assalomu alaykum, ...)", "Asosiy matn", "Imzo (ism, familiya)"],
      },
      {
        type: "quiz",
        question: "Uydagi kattaning parolini tekshirmoqchisan. To'g'ri yo'l qaysi?",
        options: [
          "Parolini so'rab, daftarga yozib olish",
          "Parolning o'zini emas, tuzilishini so'rash (nechta belgi, so'z bormi)",
          "Telefonini olib, o'zing tekshirish",
          "Parolni do'stlarga ko'rsatish",
        ],
        correct: 1,
        explanation: "Parolni hech kimga aytilmaydi — hatto yordam berayotganga ham.",
      },
    ],
  },
  {
    id: "m1-02-word",
    title: "Word: tartibli hujjat yaratish",
    emoji: "📄",
    description: "1-oy · 2-dars. Uslublar, ro'yxat, jadval, rasm va PDF",
    steps: [
      {
        type: "text",
        emoji: "📄",
        title: "Darsda nimani o'rgandik",
        body: `- **Ribbon (lenta)**: Home — shrift va uslublar, Insert — rasm va jadval, Layout — sahifa, File → Save As — saqlash.
- Sarlavhani shunchaki katta qilma — **uslub** ber: *Heading 1* — hujjat nomi, *Heading 2* — bo'lim, *Normal* — oddiy matn.
- Uslub berilsa, Word **mundarijani o'zi yasaydi**.
- 5 ta oltin tugma: \`Ctrl+S\`, \`Ctrl+Z\`, \`Ctrl+B\`, \`Ctrl+C\` / \`Ctrl+V\`, Format Painter.
- **.docx** — tahrirlanadigan Word fayl, **.pdf** — hamma joyda bir xil ko'rinadigan tayyor hujjat.`,
      },
      {
        type: "quiz",
        question: "Heading uslubi nima uchun kerak?",
        options: [
          "Matnni rangli qilish uchun",
          "Sarlavha va bo'limlarni belgilash uchun — Word ulardan mundarija ham yasaydi",
          "Faylni kichraytirish uchun",
          "Rasm qo'shish uchun",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: ".docx va .pdf farqi nima?",
        options: [
          "Hech qanday farqi yo'q",
          ".docx — tahrirlanadigan Word fayl, .pdf — hamma joyda bir xil ko'rinadigan tayyor hujjat",
          ".pdf — faqat rasm, .docx — faqat matn",
          ".docx faqat telefonda ochiladi",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Ctrl+Z nima qiladi?",
        options: ["Saqlaydi", "Oxirgi harakatni orqaga qaytaradi", "Matnni qalin qiladi", "Nusxa oladi"],
        correct: 1,
      },
      {
        type: "classify",
        question: "Qaysi buyruq qaysi yorliqda (Ribbon)?",
        buckets: [
          { id: "home", label: "Home", emoji: "🏠" },
          { id: "insert", label: "Insert", emoji: "➕" },
        ],
        items: [
          { text: "Shrift o'lchami", bucket: "home" },
          { text: "Rasm qo'shish (Picture)", bucket: "insert" },
          { text: "Qalin / qiya matn", bucket: "home" },
          { text: "Jadval qo'shish (Table)", bucket: "insert" },
          { text: "Heading uslublari", bucket: "home" },
          { text: "Sahifa raqami", bucket: "insert" },
        ],
      },
      {
        type: "quiz",
        question: "Format Painter (cho'tka) nima qiladi?",
        options: [
          "Rasm chizadi",
          "Bir joydagi ko'rinishni (shrift, rang) boshqa matnga ko'chiradi",
          "Hujjatni bo'yaydi",
          "Faylni PDF qiladi",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Arizada «Ariza» so'zi qayerda turadi?",
        options: ["O'ng yuqori burchakda", "O'rtada", "Eng pastda", "Chap pastda"],
        correct: 1,
        explanation: "Kimga va kimdan — o'ng yuqorida, «Ariza» — o'rtada, keyin matn, sana va imzo.",
      },
    ],
  },
  {
    id: "m1-03-excel",
    title: "Excel: jadval va formulalar",
    emoji: "📊",
    description: "1-oy · 3-dars. Katak manzili, SUM, AVERAGE, MAX, MIN va diagramma",
    steps: [
      {
        type: "text",
        emoji: "📊",
        title: "Darsda nimani o'rgandik",
        body: `- **Katak manzili:** ustun — harf, qator — raqam. \`B3\` = B ustun va 3-qator kesishmasi.
- \`B2:B10\` — B2 dan B10 gacha **oraliq (range)**.
- **Formula «=» bilan boshlanadi:** \`=SUM(B2:B10)\` — jami, \`=AVERAGE()\` — o'rtacha, \`=MAX()\` / \`=MIN()\` — eng katta / eng kichik.
- Sonni o'zgartirsang — natija **o'zi yangilanadi**.
- Burchakdagi kvadratni pastga tortsang — formula hamma qatorga ko'chadi. **Insert → Chart** — diagramma.`,
      },
      {
        type: "quiz",
        question: "Excel'da formula qaysi belgi bilan boshlanadi?",
        options: ["+", "=", "#", "$"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "B3 nimani bildiradi?",
        options: ["B ustun va 3-qator kesishmasidagi katak", "3-varaq", "3 ta B harfi", "B dan 3 gacha bo'lgan oraliq"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "SUM va AVERAGE farqi nima?",
        options: [
          "SUM — jami, AVERAGE — o'rtacha",
          "SUM — o'rtacha, AVERAGE — jami",
          "Ikkalasi bir xil",
          "SUM — eng katta son, AVERAGE — eng kichik son",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "30 metrga yugurish soniyalari: 5.1, 4.8, 5.4. Eng yaxshi natijani qaysi formula topadi?",
        options: ["MAX", "MIN", "SUM", "AVERAGE"],
        correct: 1,
        explanation: "Yugurishda kam soniya — yaxshi natija. Shuning uchun MIN.",
      },
      {
        type: "quiz",
        question: "B2:B10 nimani bildiradi?",
        options: ["Faqat B2 va B10 kataklarini", "B2 dan B10 gacha bo'lgan barcha kataklarni", "B ustundagi 10 ta qatorni ayirishni", "Xato yozuv"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Jadvalda bitta narxni o'zgartirding. =SUM() bilan hisoblangan jami nima bo'ladi?",
        options: ["O'zgarmaydi", "O'zi yangilanadi", "Xato chiqadi", "O'chib ketadi"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Jadvaldan diagramma yasash uchun qayerga kiramiz?",
        options: ["File → Save", "Insert → Chart", "Home → Bold", "View → Zoom"],
        correct: 1,
      },
    ],
  },
  {
    id: "m1-04-powerpoint",
    title: "PowerPoint: taqdimot san'ati",
    emoji: "🖥️",
    description: "1-oy · 4-dars. 1 slayd — 1 fikr, Design, o'tishlar va F5",
    steps: [
      {
        type: "text",
        emoji: "🖥️",
        title: "Darsda nimani o'rgandik",
        body: `**3 ta qoida:**
1. **1 slayd — 1 fikr.** Ikki fikr bo'lsa — ikki slayd.
2. **Kam matn, ko'p rasm.** Slayd — sening shpargalkang emas.
3. **Orqa partadan o'qilsin:** shrift kamida 24, kontrast kuchli.

**Kerakli joylar:** New Slide / Layout, Design — mavzu, Transitions — slayddan slaydga o'tish, Animations — slayd ichidagi harakat, **F5** — boshidan ko'rsatish, **Presenter View** — senga izoh, sinfga slayd.`,
      },
      {
        type: "quiz",
        question: "Bitta slaydda nechta asosiy fikr bo'lishi kerak?",
        options: ["1 ta", "3 ta", "5 ta", "Qancha ko'p bo'lsa, shuncha yaxshi"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "F5 tugmasi PowerPoint'da nima qiladi?",
        options: ["Faylni saqlaydi", "Taqdimotni boshidan ko'rsatadi", "Yangi slayd qo'shadi", "Animatsiyani o'chiradi"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Animatsiya qachon zarar qiladi?",
        options: [
          "Hech qachon",
          "Juda ko'p bo'lib, diqqatni fikrdan chalg'itganda",
          "Faqat oxirgi slaydda",
          "Rasm bo'lsa",
        ],
        correct: 1,
      },
      {
        type: "classify",
        question: "Yaxshi slaydmi yoki yomon?",
        buckets: [
          { id: "good", label: "Yaxshi", emoji: "✅" },
          { id: "bad", label: "Yomon", emoji: "❌" },
        ],
        items: [
          { text: "12 qator mayda matn", bucket: "bad" },
          { text: "Bitta fikr va bitta katta rasm", bucket: "good" },
          { text: "5 xil rang va 3 ta animatsiya", bucket: "bad" },
          { text: "Shrift 28, kontrast kuchli", bucket: "good" },
          { text: "Butun konspekt slaydga ko'chirilgan", bucket: "bad" },
        ],
      },
      {
        type: "quiz",
        question: "Transitions va Animations farqi nima?",
        options: [
          "Transitions — slayddan slaydga o'tish, Animations — slayd ichidagi narsalarning harakati",
          "Ikkalasi bir xil",
          "Transitions — rang, Animations — shrift",
          "Animations — slaydlar orasidagi o'tish",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Presenter View nima beradi?",
        options: [
          "Sinf slaydni ko'radi, sen esa izohlaring va keyingi slaydni ko'rasan",
          "Taqdimotni videoga aylantiradi",
          "Slaydlarni chop etadi",
          "Hamma slaydlarni o'chiradi",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m1-05-ai-qanday-ishlaydi",
    title: "AI qanday ishlaydi: bashorat mashinasi",
    emoji: "🔮",
    description: "1-oy · 5-dars. Keyingi so'zni bashorat qilish, AI ≠ Google, hallutsinatsiya",
    steps: [
      {
        type: "text",
        emoji: "🔮",
        title: "Darsda nimani o'rgandik",
        body: `- AI millionlab matnni «o'qigan». Savolga javobni **bilmaydi** — uni **so'zma-so'z bashorat qilib quradi**.
- Shuning uchun ravon gapiradi — va ba'zan ishonch bilan yolg'on gapiradi.
- **Qidiruv tizimi (Google)** internetda **bor** sahifani topadi. **Generativ AI** esa **yangi** matn yasaydi.
- **Hallutsinatsiya** — AI bilmagan joyda to'xtamay, to'qib davom etadi.

> AI javobini o'zing tekshirasan — uning «manbasi» yo'q.`,
      },
      {
        type: "quiz",
        question: "AI javobni qanday «topadi»?",
        options: [
          "Internetdan tayyor javobni qidiradi",
          "Eng mos keyingi so'zni ketma-ket bashorat qilib quradi",
          "Har bir javobni odam yozib qo'ygan",
          "Tasodifiy so'zlarni tanlaydi",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Hallutsinatsiya nima?",
        options: [
          "AI kompyuterni buzishi",
          "AI bilmagan narsani ishonch bilan to'qib aytishi",
          "Internet uzilishi",
          "AI'ning tez ishlashi",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Google va generativ AI farqi nima?",
        options: [
          "Google mavjud sahifani topadi, generativ AI yangi matn yasaydi",
          "Ikkalasi bir xil ishlaydi",
          "Google matn yozadi, AI sahifa topadi",
          "AI faqat rasm chizadi",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "AI'ga mavjud bo'lmagan alpinist haqida so'rading va u biografiya yozib berdi. Bu nima?",
        options: ["To'g'ri javob", "Hallutsinatsiya", "Reklama", "Virus"],
        correct: 1,
      },
      {
        type: "classify",
        question: "Qaysi savol turida AI javobini albatta tekshirish kerak?",
        buckets: [
          { id: "check", label: "Albatta tekshir", emoji: "🔎" },
          { id: "ok", label: "Ijodiy — tekshirish shart emas", emoji: "🎨" },
        ],
        items: [
          { text: "Tarixiy sana", bucket: "check" },
          { text: "Mushuk haqida she'r", bucket: "ok" },
          { text: "Shahar aholisi soni", bucket: "check" },
          { text: "Ertak uchun g'oyalar", bucket: "ok" },
          { text: "Mashhur odamning iqtibosi", bucket: "check" },
        ],
      },
      {
        type: "quiz",
        question: "Nega AI ravon, lekin ba'zan xato gapiradi?",
        options: [
          "Chunki u bilmagan joyda ham eng ehtimolli so'zlarni bashorat qilib davom etadi",
          "Chunki internet sekin",
          "Chunki uni ataylab shunday qilishgan",
          "AI hech qachon xato qilmaydi",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m1-06-ai-maktabi",
    title: "AI qanday o'rganadi va qanday turlari bor",
    emoji: "🏫",
    description: "1-oy · 6-dars. Ma'lumot → o'qitish → model, token, generativ va bashoratchi AI",
    steps: [
      {
        type: "text",
        emoji: "🏫",
        title: "Darsda nimani o'rgandik",
        body: `**AI'ning maktabi:** 1) **ma'lumot (dataset)** → 2) **o'qitish (training)** — qonuniyatlarni topadi → 3) **model** — tayyor «miya».
- O'qitish uchun minglab **GPU** va juda ko'p elektr kerak. Ma'lumotdagi xato va qarashlar AI'ga ham o'tadi (**bias**).
- AI matnni **token** — bo'laklar bilan o'qiydi: \`maktab\` + \`imiz\` + \`da\`.
- **Bashoratchi AI** mavjud narsani baholaydi (spam, ob-havo, tavsiya). **Generativ AI** yangi narsa yaratadi (matn, rasm, ovoz).
- **Transformer** — matn modellari, **diffuziya** — shovqindan rasm, **GAN** — ikki tarmoq bahslashadi.`,
      },
      {
        type: "order",
        question: "AI qanday paydo bo'ladi? Tartib bilan joylashtir",
        items: ["Ma'lumot to'planadi (dataset)", "O'qitish (training)", "Tayyor model", "Model savolga javob beradi"],
      },
      {
        type: "classify",
        question: "Generativmi yoki bashoratchi AI?",
        buckets: [
          { id: "gen", label: "Generativ", emoji: "🎨" },
          { id: "pred", label: "Bashoratchi", emoji: "📈" },
        ],
        items: [
          { text: "Spam filtr", bucket: "pred" },
          { text: "ChatGPT javobi", bucket: "gen" },
          { text: "AI chizgan rasm", bucket: "gen" },
          { text: "YouTube tavsiyasi", bucket: "pred" },
          { text: "Face ID", bucket: "pred" },
          { text: "AI yozgan qo'shiq", bucket: "gen" },
        ],
      },
      {
        type: "quiz",
        question: "Diffuziya modeli nima yasaydi?",
        options: ["Matn", "Rasm — shovqindan boshlab asta-sekin tozalaydi", "Faqat ovoz", "Jadval"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Token nima?",
        options: [
          "AI matnni o'qiydigan bo'lak (so'z qismi)",
          "Parolning turi",
          "AI'ning narxi",
          "Kompyuter xotirasi",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Nega AI noxolis (bias) bo'lishi mumkin?",
        options: [
          "Chunki o'qitilgan ma'lumotdagi xato va qarashlar unga o'tadi",
          "Chunki internet sekin",
          "Chunki u o'zi xohlaydi",
          "AI hech qachon noxolis bo'lmaydi",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "ChatGPT, Claude, Gemini qaysi turdagi modellar?",
        options: ["Diffuziya", "Transformer (matn modellari)", "GAN", "Kalkulyator"],
        correct: 1,
      },
    ],
  },
  {
    id: "m1-07-rmkf",
    title: "Prompt formulasi: RMKF",
    emoji: "🧪",
    description: "1-oy · 7-dars. Rol, Maqsad, Kontekst, Format",
    steps: [
      {
        type: "text",
        emoji: "🧪",
        title: "Darsda nimani o'rgandik",
        body: `AI — oshpaz: **aniq buyurtma — aniq natija.**

**RMKF formulasi:**
- **R — Rol:** «Sen tajribali matematika o'qituvchisisan»
- **M — Maqsad:** «kasrlarni tushuntir»
- **K — Kontekst:** «12 yoshli, futbolni yaxshi ko'radigan o'quvchiga»
- **F — Format:** «3 misol bilan, futbol o'xshatmalari orqali»

> «Kasrlar haqida yoz» → quruq matn. RMKF bilan → aynan senga mos dars.`,
      },
      {
        type: "order",
        question: "RMKF qismlarini tartib bilan joylashtir",
        items: ["Rol", "Maqsad", "Kontekst", "Format"],
      },
      {
        type: "classify",
        question: "Promptning bu qismi RMKF'ning qaysi harfi?",
        buckets: [
          { id: "r", label: "Rol", emoji: "🎭" },
          { id: "m", label: "Maqsad", emoji: "🎯" },
          { id: "k", label: "Kontekst", emoji: "🧭" },
          { id: "f", label: "Format", emoji: "📐" },
        ],
        items: [
          { text: "Sen tajribali tarix o'qituvchisisan", bucket: "r" },
          { text: "Amir Temur haqida tushuntir", bucket: "m" },
          { text: "7-sinf o'quvchisiga, u o'yinlarni yaxshi ko'radi", bucket: "k" },
          { text: "5 ta qisqa punkt va 1 ta savol bilan", bucket: "f" },
        ],
      },
      {
        type: "quiz",
        question: "Qaysi prompt kuchliroq?",
        options: [
          "Kasrlar haqida yoz",
          "Sen matematika o'qituvchisisan. Kasrlarni 12 yoshli futbolchi bolaga, futbol misollari bilan, 3 ta mashq qo'shib tushuntir",
          "Kasr",
          "Menga yordam ber",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Nega rol berish javobni o'zgartiradi?",
        options: [
          "AI o'sha mutaxassis kabi so'zlar, uslub va chuqurlikni tanlaydi",
          "Rol hech narsani o'zgartirmaydi",
          "Rol javobni qisqartiradi xolos",
          "AI rolni bilmaydi",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«3 ta misol bilan, jadval ko'rinishida» — bu RMKF'ning qaysi qismi?",
        options: ["Rol", "Maqsad", "Kontekst", "Format"],
        correct: 3,
      },
    ],
  },
  {
    id: "m1-08-prompt-texnikalari",
    title: "Prompt texnikalari: misol, qadam, zanjir",
    emoji: "🔗",
    description: "1-oy · 8-dars. Zero-shot, few-shot, chain-of-thought, zanjir va teskari prompt",
    steps: [
      {
        type: "text",
        emoji: "🔗",
        title: "Darsda nimani o'rgandik",
        body: `- **Zero-shot** — namunasiz so'rash. **Few-shot** — 2-3 namuna bilan: AI uslub, uzunlik va ohangni namunadan oladi.
- **Chain-of-thought** — «qadam-baqadam yech»: hisob va mantiq masalalarida xato kamayadi.
- **Self-consistency** — bir savolni 3 marta so'ra, eng ko'p takrorlangan javob ishonchliroq.
- **Prompt chaining** — katta ishni zanjirga bo'lamiz: g'oyalar → reja → matn → tekshiruv.
- **Teskari prompt** — tayyor natijani ko'rsatib so'raymiz: «Buni yaratish uchun qanday prompt kerak edi?»`,
      },
      {
        type: "quiz",
        question: "Few-shot nima?",
        options: [
          "Promptga 2-3 ta namuna berib, shu uslubda yozdirish",
          "AI'dan bir necha marta so'rash",
          "Juda qisqa prompt",
          "Rasm chizdirish",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Qachon «qadam-baqadam yech» deyish kerak?",
        options: ["She'r yozdirganda", "Hisob va mantiq masalalarida", "Rasm chizdirganda", "Hech qachon"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Teskari prompt nima uchun kerak?",
        options: [
          "Tayyor natijadan uni yaratgan promptni topish uchun",
          "Promptni o'chirish uchun",
          "AI'ni o'chirish uchun",
          "Javobni teskari o'qish uchun",
        ],
        correct: 0,
      },
      {
        type: "order",
        question: "«Sinf tadbiri rejasi» uchun prompt zanjirini tartibla",
        items: ["G'oyalar ro'yxati", "Eng yaxshi g'oyani tanlash", "Batafsil reja", "Xatolarni tekshirish"],
      },
      {
        type: "classify",
        question: "Zero-shot yoki few-shot?",
        buckets: [
          { id: "zero", label: "Zero-shot", emoji: "0️⃣" },
          { id: "few", label: "Few-shot", emoji: "📚" },
        ],
        items: [
          { text: "Maktab gazetasiga 5 ta sarlavha yoz", bucket: "zero" },
          { text: "Mana 2 ta sarlavha: ... Shu uslubda yana 5 ta yoz", bucket: "few" },
          { text: "Mana 3 ta to'rtlik namuna. Shunga o'xshatib she'r yoz", bucket: "few" },
          { text: "Mushuk haqida she'r yoz", bucket: "zero" },
        ],
      },
      {
        type: "quiz",
        question: "Self-consistency usuli qanday?",
        options: [
          "Bir savolni 3 marta so'rab, eng ko'p takrorlangan javobni olish",
          "AI'dan o'zini maqtashini so'rash",
          "Har safar boshqa AI ishlatish",
          "Faqat bitta so'zli savol berish",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m1-09-fakt-detektiv",
    title: "Fakt-detektiv: AI xatosini ovlash",
    emoji: "🕵️",
    description: "1-oy · 9-dars. Tekshirish protokoli va manba piramidasi",
    steps: [
      {
        type: "text",
        emoji: "🕵️",
        title: "Darsda nimani o'rgandik",
        body: `**Tekshirish protokoli:**
1. Shubhali faktni ajrat: sana, raqam, ism, iqtibos.
2. Qidiruvda **AI'siz** tekshir: rasmiy sayt, ensiklopediya, yangiliklar.
3. **2 ta mustaqil manba** tasdiqlasa — fakt. Bitta blog — fakt emas.

**Manba piramidasi:** kuchli — rasmiy tashkilot, ensiklopediya, yirik nashr; o'rtacha — tanilgan blog, YouTube; zaif — anonim post, «bir joyda o'qigandim», forward xabar.`,
      },
      {
        type: "quiz",
        question: "Fakt deb hisoblash uchun nechta mustaqil manba kerak?",
        options: ["1 ta", "Kamida 2 ta", "Manba shart emas", "AI aytsa yetarli"],
        correct: 1,
      },
      {
        type: "classify",
        question: "Manba qanchalik ishonchli?",
        buckets: [
          { id: "strong", label: "Kuchli", emoji: "🟢" },
          { id: "mid", label: "O'rtacha", emoji: "🟡" },
          { id: "weak", label: "Zaif", emoji: "🔴" },
        ],
        items: [
          { text: "Davlat statistika qo'mitasi sayti", bucket: "strong" },
          { text: "Ensiklopediya", bucket: "strong" },
          { text: "Tanilgan bloger videosi", bucket: "mid" },
          { text: "Anonim Telegram post", bucket: "weak" },
          { text: "«Bir joyda o'qigandim»", bucket: "weak" },
          { text: "Forward qilingan xabar", bucket: "weak" },
        ],
      },
      {
        type: "order",
        question: "Tekshirish protokoli qadamlarini tartibla",
        items: [
          "Shubhali faktni ajratish",
          "AI'siz qidiruvda tekshirish",
          "2 ta mustaqil manbani solishtirish",
          "Xulosa chiqarish",
        ],
      },
      {
        type: "quiz",
        question: "AI javobidagi qaysi narsalar ko'proq shubhali bo'ladi?",
        options: ["Sana, raqam, ism va iqtiboslar", "Salomlashish", "Tinish belgilari", "Emoji"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Faktni tekshirishda nima qilmaslik kerak?",
        options: [
          "Rasmiy saytni ochish",
          "Shu AI'ning o'zidan «to'g'rimi?» deb so'rab qoniqish",
          "Ensiklopediyaga qarash",
          "Ikkita manbani solishtirish",
        ],
        correct: 1,
        explanation: "AI'siz, mustaqil manbadan tekshiriladi.",
      },
    ],
  },
  {
    id: "m1-10-rasm-video-ovoz",
    title: "Rasm, video va ovoz: kampaniya yasaymiz",
    emoji: "🎬",
    description: "1-oy · 10-dars. Rasm prompti anatomiyasi, video va ovoz AI, etika",
    steps: [
      {
        type: "text",
        emoji: "🎬",
        title: "Darsda nimani o'rgandik",
        body: `**Rasm prompti anatomiyasi:** obyekt (nima?) + muhit (qayerda?) + uslub (qanday?) + kayfiyat.

**Video va ovoz AI:** rasm → video, matn → ovoz, avto-subtitr, avatar.

**3 ta qat'iy chegara (etika):**
1. Haqiqiy odamning yuzi yoki ovozini ruxsatsiz ishlatmaymiz (deepfake).
2. AI ishini «o'zim chizdim» demaymiz — «AI yordamida yaratildi» deb yozamiz.
3. Birovni kamsitadigan tasvir yasamaymiz.

**Kampaniya retsepti:** auditoriya va maqsad → shior → rasm → video yoki ovoz.`,
      },
      {
        type: "classify",
        question: "Rasm promptining qaysi qismi?",
        buckets: [
          { id: "obj", label: "Obyekt", emoji: "🧍" },
          { id: "env", label: "Muhit", emoji: "🏞️" },
          { id: "style", label: "Uslub", emoji: "🖌️" },
          { id: "mood", label: "Kayfiyat", emoji: "🌅" },
        ],
        items: [
          { text: "samarqandlik chavandoz bola", bucket: "obj" },
          { text: "Registon oldida, quyosh botishi", bucket: "env" },
          { text: "akvarel uslubi", bucket: "style" },
          { text: "iliq ranglar, epik", bucket: "mood" },
        ],
      },
      {
        type: "quiz",
        question: "Qaysi biri etika chegarasini buzadi?",
        options: [
          "Ertak qahramonini AI bilan chizish",
          "Sinfdoshning yuzini ruxsatsiz videoga qo'yish",
          "Plakatga «AI yordamida yaratildi» deb yozish",
          "O'ylab topilgan manzara yasash",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "AI chizgan rasmni ko'rgazmaga qo'yyapsan. To'g'ri yo'l?",
        options: [
          "«O'zim chizdim» deb yozish",
          "«AI yordamida yaratildi» deb yozish",
          "Hech narsa yozmaslik",
          "Do'stimning ismini yozish",
        ],
        correct: 1,
      },
      {
        type: "order",
        question: "Kampaniya retseptini tartibla",
        items: ["Auditoriya va maqsadni yozish", "AI'dan shior olish", "Rasm prompti bilan plakat", "Rasmni video yoki ovozga aylantirish"],
      },
      {
        type: "quiz",
        question: "Deepfake nima?",
        options: [
          "Haqiqiy odamning soxta video yoki ovozi",
          "Chuqur suvda suratga olish",
          "Yangi telefon modeli",
          "Rasmni kattalashtirish",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m1-11-canva",
    title: "Canva: taqdimot va dizayn",
    emoji: "🎨",
    description: "1-oy · 11-dars. Dizaynning 4 qoidasi va Canva asboblari",
    steps: [
      {
        type: "text",
        emoji: "🎨",
        title: "Darsda nimani o'rgandik",
        body: `**Dizaynning 4 qoidasi:**
- **Kontrast** — muhim narsa ajralib tursin.
- **Tekislash** — hamma narsa bir chiziqda.
- **Takrorlash** — hamma slaydda bir xil uslub.
- **Yaqinlik** — bog'liq narsalar yonma-yon.

> Oltin me'yor: **2 ta shrift, 3 ta rang.**

**Canva:** Templates, Elements, Text, Uploads, **Magic Write / Magic Design** — Canva ichidagi AI, **Share** — havola, PDF yoki PPTX.`,
      },
      {
        type: "quiz",
        question: "Bitta taqdimotda nechta shrift bo'lishi tavsiya qilinadi?",
        options: ["1 ta", "2 ta", "5 ta", "Har slaydda boshqa"],
        correct: 1,
      },
      {
        type: "classify",
        question: "Bu qaysi dizayn qoidasi?",
        buckets: [
          { id: "contrast", label: "Kontrast", emoji: "🌓" },
          { id: "align", label: "Tekislash", emoji: "📏" },
          { id: "repeat", label: "Takrorlash", emoji: "🔁" },
          { id: "prox", label: "Yaqinlik", emoji: "🧲" },
        ],
        items: [
          { text: "Sarlavha katta, qalin va boshqa rangda", bucket: "contrast" },
          { text: "Barcha matnlar chap chetdan bir chiziqda", bucket: "align" },
          { text: "Har slaydda bir xil rang va shrift", bucket: "repeat" },
          { text: "Rasm va uning izohi yonma-yon", bucket: "prox" },
        ],
      },
      {
        type: "quiz",
        question: "Canva'dagi Magic Write nima?",
        options: ["Canva ichidagi AI yozuvchi", "Shrift turi", "Rasm o'chirgich", "Printer"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Canva'dan taqdimotni qaysi formatlarda yuklab olish mumkin?",
        options: ["PDF va PPTX", "Faqat MP3", "Faqat TXT", "Hech qanday"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Oltin me'yor qanday?",
        options: ["2 ta shrift, 3 ta rang", "5 ta shrift, 10 ta rang", "1 ta shrift, 1 ta rang", "Cheklov yo'q"],
        correct: 0,
      },
    ],
  },
  {
    id: "m1-12-prompt-jang",
    title: "Prompt-jang: ustoz natijasini takrorla",
    emoji: "⚔️",
    description: "1-oy · 12-dars. Natijani ko'rib, uning promptini «o'qish»",
    steps: [
      {
        type: "text",
        emoji: "⚔️",
        title: "Prompt-jang qoidalari",
        body: `- Ustoz maqsad-natijani ko'rsatadi, promptini yashiradi.
- Har bir yuborilgan prompt — **1 urinish**. Ustoz rasmini AI'ga yuklash taqiqlanadi.
- **Ball:** o'xshashlik 0–5 + urinish bonusi (1 prompt = +3, 2 = +2, 3 = +1).

**G'oliblar strategiyasi:**
- Avval 30 soniya qara, keyin yoz: obyekt, muhit, uslub, kayfiyat.
- Rakurs, ranglar va yorug'likni ham qo'sh.
- Birinchi promptni **to'liq** yoz — qisqa prompt urinishni behuda sarflaydi.
- Ikkinchi urinishda faqat farq qilgan joyni tuzat.`,
      },
      {
        type: "quiz",
        question: "Prompt-jangda eng ko'p bonus qachon beriladi?",
        options: ["1 ta prompt bilan topganda (+3)", "5 ta prompt bilan", "Ustoz rasmini AI'ga yuklaganda", "Eng uzun prompt yozganda"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Birinchi promptni qanday yozish kerak?",
        options: [
          "Imkon qadar qisqa — 2 so'z",
          "To'liq: obyekt, muhit, uslub, kayfiyat, rakurs va yorug'lik bilan",
          "Faqat uslubni yozish",
          "Ustozdan promptni so'rash",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Ikkinchi urinishda nima qilinadi?",
        options: [
          "Hammasini boshidan, boshqacha yozish",
          "Faqat natija farq qilgan joyni tuzatish",
          "Ustoz rasmini AI'ga yuklash",
          "Taslim bo'lish",
        ],
        correct: 1,
      },
      {
        type: "classify",
        question: "«Tepadan qaralgan, neon yorug'likdagi kechki bozor, kiberpank» — bo'laklarni ajrat",
        buckets: [
          { id: "obj", label: "Obyekt / muhit", emoji: "🏙️" },
          { id: "angle", label: "Rakurs", emoji: "📷" },
          { id: "style", label: "Uslub / yorug'lik", emoji: "💡" },
        ],
        items: [
          { text: "kechki bozor", bucket: "obj" },
          { text: "tepadan qaralgan", bucket: "angle" },
          { text: "neon yorug'lik", bucket: "style" },
          { text: "kiberpank", bucket: "style" },
        ],
      },
      {
        type: "quiz",
        question: "Matn raundida ustoz matnini takrorlash uchun nimadan foydalanasan?",
        options: [
          "RMKF va matnning uslubi, uzunligi, ohangi",
          "Ustoz matnini AI'ga namuna qilib berish",
          "Tasodifiy so'zlar",
          "Faqat emoji",
        ],
        correct: 0,
        explanation: "Ustoz matnini namuna qilib berish taqiqlangan — uslubni o'zing tasvirlaysan.",
      },
    ],
  },
];
