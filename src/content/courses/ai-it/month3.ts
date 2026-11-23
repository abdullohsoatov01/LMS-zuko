import type { Lesson } from "../../types";

/** 3-oy · Mantiq va algoritmlar (kod yozmasdan). */
export const month3: Lesson[] = [
  {
    id: "m3-01-ozgaruvchilar",
    title: "O'zgaruvchilar va ma'lumot turlari",
    emoji: "📦",
    description: "3-oy · 1-dars. Nomli quti, son, matn va mantiqiy tur",
    steps: [
      {
        type: "text",
        emoji: "📦",
        title: "Darsda nimani o'rgandik",
        body: `- **O'zgaruvchi = nomli quti.** Nomi — yorliq (\`ochko\`), qiymati — ichidagi narsa (\`5\`). Dastur ishlaganda qiymat o'zgaradi, nom qoladi.
- **Son (number):** 5, 3.14, -10 — hisoblasa bo'ladi.
- **Matn (string):** «Ali», «Salom» — qo'shtirnoqda.
- **Mantiqiy (boolean):** HA yoki YO'Q (\`true\` / \`false\`).
- «5» va 5 — har xil: biri matn, biri son.
- Kodda: \`let ochko = 0;\` — \`let\` «yangi quti och» degani.`,
      },
      {
        type: "classify",
        question: "Qiymat turini aniqla",
        buckets: [
          { id: "num", label: "Son", emoji: "🔢" },
          { id: "str", label: "Matn", emoji: "🔤" },
          { id: "bool", label: "Mantiqiy", emoji: "✅" },
        ],
        items: [
          { text: "14 (yosh)", bucket: "num" },
          { text: "«Ali»", bucket: "str" },
          { text: "Yomg'ir yog'yaptimi: HA", bucket: "bool" },
          { text: "36.6 (harorat)", bucket: "num" },
          { text: "«7-B» (sinf nomi)", bucket: "str" },
          { text: "O'yin tugadimi: YO'Q", bucket: "bool" },
        ],
      },
      {
        type: "quiz",
        question: "O'zgaruvchining nomi va qiymati farqi?",
        options: [
          "Nom — qutidagi yorliq, qiymat — ichidagi narsa",
          "Nom o'zgaradi, qiymat o'zgarmaydi",
          "Ikkalasi bir xil",
          "Qiymat — faqat matn",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«5» va 5 nima bilan farq qiladi?",
        options: ["«5» — matn, 5 — son", "Farqi yo'q", "5 — matn, «5» — son", "Ikkalasi ham mantiqiy"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "let tugadi = false; — bu qaysi turdagi o'zgaruvchi?",
        options: ["Mantiqiy (boolean)", "Son", "Matn", "Funksiya"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Gol urildi va ochko 0 dan 1 ga o'zgardi. Nima o'zgardi?",
        options: ["O'zgaruvchining qiymati", "O'zgaruvchining nomi", "Ma'lumot turi", "Hech narsa"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Kodda let so'zi nimani bildiradi?",
        options: ["Yangi o'zgaruvchi (quti) ochish", "Dasturni to'xtatish", "Shart tekshirish", "Takrorlash"],
        correct: 0,
      },
    ],
  },
  {
    id: "m3-02-shartlar",
    title: "Shartlar: agar / aks holda",
    emoji: "🚦",
    description: "3-oy · 2-dars. AGAR ... UNDA ... AKS HOLDA, if va else",
    steps: [
      {
        type: "text",
        emoji: "🚦",
        title: "Darsda nimani o'rgandik",
        body: `- **AGAR** shart to'g'ri **UNDA** bu ishni qil, **AKS HOLDA** boshqa ishni qil.
- Shart — doim HA yoki YO'Q bilan javob beriladigan savol (blok-sxemadagi romb).
- Bir nechta variant: **AGAR** ball ≥ 86 → «5», **AKS HOLDA AGAR** ≥ 71 → «4», ≥ 56 → «3», **AKS HOLDA** → «2».
- **Tartib muhim:** tekshiruv yuqoridan pastga boradi va birinchi to'g'ri shartda to'xtaydi.
- Kodda: \`if (...) { } else { }\`.`,
      },
      {
        type: "quiz",
        question: "Ball 71 bo'lsa, qaysi baho chiqadi? (≥86 → 5, ≥71 → 4, ≥56 → 3, aks holda 2)",
        options: ["5", "4", "3", "2"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Ball 55 bo'lsa-chi?",
        options: ["5", "4", "3", "2"],
        correct: 3,
      },
      {
        type: "quiz",
        question: "Nega shartlar tartibi muhim?",
        options: [
          "Tekshiruv yuqoridan boradi va birinchi to'g'ri shartda to'xtaydi",
          "Tartib muhim emas",
          "Kompyuter pastdan boshlaydi",
          "Chunki shartlar tasodifiy tanlanadi",
        ],
        correct: 0,
      },
      {
        type: "order",
        question: "Svetofor algoritmini to'g'ri tartibla",
        items: ["AGAR qizil → to'xta", "AKS HOLDA AGAR sariq → tayyorlan", "AKS HOLDA → yur"],
      },
      {
        type: "quiz",
        question: "Kodda shart qaysi so'z bilan boshlanadi?",
        options: ["if", "let", "for", "return"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«Ball > 86 bo'lsa — 5». 86 ball olgan o'quvchi nima oladi?",
        options: ["5 olmaydi — chegara noto'g'ri yozilgan, ≥ bo'lishi kerak", "5 oladi", "Xato chiqadi", "6 oladi"],
        correct: 0,
        explanation: "Chegaradagi sonlarni doim tekshir: > va ≥ farqi muhim.",
      },
    ],
  },
  {
    id: "m3-03-mantiq",
    title: "Mantiq: VA, YOKI, EMAS",
    emoji: "🧠",
    description: "3-oy · 3-dars. AND, OR, NOT va rostlik jadvali",
    steps: [
      {
        type: "text",
        emoji: "🧠",
        title: "Darsda nimani o'rgandik",
        body: `- **VA (AND)** — **ikkalasi ham** rost bo'lsa → rost.
- **YOKI (OR)** — **kamida bittasi** rost bo'lsa → rost.
- **EMAS (NOT)** — teskarisiga aylantiradi.

| Bilet | Forma | VA | YOKI |
|---|---|---|---|
| HA | HA | HA | HA |
| HA | YO'Q | YO'Q | HA |
| YO'Q | HA | YO'Q | HA |
| YO'Q | YO'Q | YO'Q | YO'Q |

Kodda: \`&&\` — VA, \`||\` — YOKI, \`!\` — EMAS.`,
      },
      {
        type: "quiz",
        question: "«Bilet bor VA forma kiygan». Bileti bor, formasi yo'q o'quvchi kira oladimi?",
        options: ["Yo'q", "Ha"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«Talaba YOKI 65 yoshdan katta» — chegirma. 70 yoshli, talaba bo'lmagan odam oladimi?",
        options: ["Ha", "Yo'q"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "YOKI qachon yolg'on bo'ladi?",
        options: ["Ikkala shart ham yolg'on bo'lganda", "Bittasi rost bo'lganda", "Ikkalasi rost bo'lganda", "Hech qachon"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "EMAS (NOT) nima qiladi?",
        options: ["Rostni yolg'onga, yolg'onni rostga aylantiradi", "Ikki shartni birlashtiradi", "Sonni ikki barobar qiladi", "Hech narsa"],
        correct: 0,
      },
      {
        type: "classify",
        question: "Kod belgisini o'zbekchaga «tarjima» qil",
        buckets: [
          { id: "and", label: "VA", emoji: "&&" },
          { id: "or", label: "YOKI", emoji: "||" },
          { id: "not", label: "EMAS", emoji: "!" },
        ],
        items: [
          { text: "&&", bucket: "and" },
          { text: "||", bucket: "or" },
          { text: "!", bucket: "not" },
        ],
      },
      {
        type: "quiz",
        question: "«Futbolga chiqish: dars tugagan VA yomg'ir EMAS». Dars tugagan, yomg'ir yog'yapti. Chiqadimi?",
        options: ["Yo'q", "Ha"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "if (ochko >= 100 && jon > 0) — keyingi bosqichga o'tish uchun nima kerak?",
        options: [
          "Ochko kamida 100 VA jon 0 dan ko'p",
          "Faqat ochko 100",
          "Ochko 100 YOKI jon bor",
          "Jon 0 bo'lishi",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m3-04-sikllar",
    title: "Sikllar: takrorlash",
    emoji: "🔁",
    description: "3-oy · 4-dars. N marta va «... bo'lguncha», cheksiz sikl",
    steps: [
      {
        type: "text",
        emoji: "🔁",
        title: "Darsda nimani o'rgandik",
        body: `- **N marta takrorla** — soni oldindan ma'lum: «10 marta o'tirib-tur». Kodda \`for\`.
- **... bo'lguncha takrorla** — soni noma'lum, shartga bog'liq: «suv qaynaguncha kut». Kodda \`while\`.
- **Cheksiz sikl** — shart hech qachon bajarilmasa, dastur «qotib qoladi». Har siklda chiqish yo'li bo'lsin!
- Kvadrat: «oldinga 5, o'ngga 90°» × **4**. Uchburchak: × 3 va 120°. Oltiburchak: × 6 va 60°.`,
      },
      {
        type: "classify",
        question: "Qaysi turdagi sikl?",
        buckets: [
          { id: "n", label: "N marta", emoji: "🔢" },
          { id: "until", label: "... bo'lguncha", emoji: "⏳" },
        ],
        items: [
          { text: "10 marta o'tirib-tur", bucket: "n" },
          { text: "Suv qaynaguncha kut", bucket: "until" },
          { text: "3 marta qarsak chal", bucket: "n" },
          { text: "Sonni topguncha taxmin qil", bucket: "until" },
          { text: "Avtobus kelguncha bekatda tur", bucket: "until" },
        ],
      },
      {
        type: "quiz",
        question: "Kvadrat chizish uchun «oldinga 5, o'ngga 90°» necha marta takrorlanadi?",
        options: ["3", "4", "6", "90"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Cheksiz sikl nima uchun xavfli?",
        options: [
          "Dastur hech qachon tugamaydi va qotib qoladi",
          "Kompyuter tezlashadi",
          "Xavfli emas",
          "Faqat bir marta ishlaydi",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«Qor yog'guncha muzqaymoq ye» — yozda nima bo'ladi?",
        options: ["Sikl hech qachon tugamaydi (cheksiz sikl)", "Bir marta ishlaydi", "Darhol tugaydi", "Xato chiqadi"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "for (let i = 0; i < 4; i++) — sikl necha marta aylanadi?",
        options: ["3", "4", "5", "Cheksiz"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Oltiburchak uchun nima kerak?",
        options: ["× 6 va 60° burilish", "× 4 va 90°", "× 3 va 120°", "× 8 va 45°"],
        correct: 0,
      },
    ],
  },
  {
    id: "m3-05-induksiya-deduksiya",
    title: "Detektiv fikrlash: induksiya va deduksiya",
    emoji: "🔍",
    description: "3-oy · 5-dars. Misoldan qoidaga va qoidadan xulosaga, noaniqlik",
    steps: [
      {
        type: "text",
        emoji: "🔍",
        title: "Darsda nimani o'rgandik",
        body: `- **Induksiya:** misollardan → umumiy qoida. «2, 4, 8, 16 → har safar 2 barobar». Xato bo'lishi mumkin — yangi misol qoidani buzadi.
- **Deduksiya:** qoidadan → aniq xulosa. «Barcha qushlarning qanoti bor. Laylak — qush. Demak, laylakning qanoti bor». Qoida to'g'ri bo'lsa, xulosa ham to'g'ri.
- **Noaniqlik:** «Ali Vali bilan uning akasini ko'rdi» — kimning akasi? Odam taxmin qiladi, kompyuter adashadi. Algoritm va prompt noaniqliksiz yozilsin.
- AI misollardan o'qitiladi — ya'ni **induksiya**.`,
      },
      {
        type: "classify",
        question: "Induksiyami yoki deduksiya?",
        buckets: [
          { id: "ind", label: "Induksiya", emoji: "🧩" },
          { id: "ded", label: "Deduksiya", emoji: "📐" },
        ],
        items: [
          { text: "Har kuni quyosh sharqdan chiqdi → doim sharqdan chiqadi", bucket: "ind" },
          { text: "Barcha qushlarning qanoti bor, laylak — qush → laylakning qanoti bor", bucket: "ded" },
          { text: "Ko'rgan barcha oqqushlarim oq → hamma oqqush oq", bucket: "ind" },
          { text: "Barcha juft sonlar 2 ga bo'linadi, 8 — juft → 8 ikkiga bo'linadi", bucket: "ded" },
        ],
      },
      {
        type: "quiz",
        question: "Qaysi biri xato bo'lishi mumkin?",
        options: ["Induksiya — yangi misol qoidani buzishi mumkin", "Deduksiya — qoida to'g'ri bo'lsa ham", "Ikkalasi hech qachon xato qilmaydi", "Ikkalasi doim xato"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "2, 4, 8, 16, ... keyingi son?",
        options: ["18", "24", "32", "20"],
        correct: 2,
      },
      {
        type: "quiz",
        question: "Ali suzmaydi. Vali shaxmat o'ynamaydi va suzmaydi. Uch do'stda: futbol, shaxmat, suzish. Kim suzadi?",
        options: ["Sami", "Ali", "Vali", "Hech kim"],
        correct: 0,
        explanation: "Ali ham, Vali ham suzmaydi — demak Sami. Vali shaxmat ham o'ynamaydi — u futbolchi, Ali esa shaxmatchi.",
      },
      {
        type: "quiz",
        question: "Qaysi gap noaniq?",
        options: [
          "Ali Vali bilan uning akasini ko'rdi",
          "Ali soat 9 da maktabga keldi",
          "Daftar stol ustida",
          "Bugun dushanba",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "AI misollardan o'qitiladi. Bu qaysi fikrlash turiga o'xshaydi?",
        options: ["Induksiya", "Deduksiya", "Hech biriga", "Faqat taxmin"],
        correct: 0,
      },
    ],
  },
  {
    id: "m3-06-funksiyalar",
    title: "Funksiyalar: bir marta yoz, ko'p ishlat",
    emoji: "🧩",
    description: "3-oy · 6-dars. Nom, parametr, kirish va chiqish",
    steps: [
      {
        type: "text",
        emoji: "🧩",
        title: "Darsda nimani o'rgandik",
        body: `- **Funksiya** — qadamlar to'plamiga berilgan **nom**. Bir marta yozasan, nomini aytib istalgancha ishlatasan.
- **Parametr** — sozlama: \`choy_damla("ko'k", 0)\` — shakarsiz ko'k choy, \`choy_damla("qora", 2)\` — 2 qoshiq shakarli.
- **Kirish → funksiya → chiqish:** 2 va 3 → qo'sh → 5.
- Excel'dagi \`SUM()\` va \`AVERAGE()\` ham funksiya, qavs ichidagisi — parametr.
- Kodda: \`function salom_ayt(ism) { return "Salom, " + ism + "!"; }\`
- Yaxshi funksiya faqat **bitta** ish qiladi.`,
      },
      {
        type: "quiz",
        question: "Funksiya nima?",
        options: ["Qadamlar to'plamiga berilgan nom — bir marta yoziladi, ko'p ishlatiladi", "O'zgaruvchi turi", "Xato turi", "Rasm formati"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Parametr nima uchun kerak?",
        options: [
          "Bir xil qadamlarni har xil sozlama bilan ishlatish uchun",
          "Funksiyani o'chirish uchun",
          "Kodni chiroyli qilish uchun",
          "Kerak emas",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "salom_ayt(\"Ali\") nima qaytaradi? (funksiya «Salom, » + ism + «!» qaytaradi)",
        options: ["Salom, Ali!", "Ali", "Salom", "Xato"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "=SUM(B2:B10) da parametr qaysi?",
        options: ["B2:B10", "SUM", "=", "Hech biri"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Kodda funksiya natijasini qaytaradigan so'z?",
        options: ["return", "let", "if", "for"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Qaysi funksiya yaxshi loyihalangan?",
        options: [
          "ochko_qosh(qancha) — faqat ochko qo'shadi",
          "hammasini_qil() — ochko qo'shadi, jon ayiradi, musiqa qo'yadi va o'yinni tugatadi",
          "f() — nomi tushunarsiz",
          "Funksiyasiz yozish",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m3-07-debugging",
    title: "Debugging: xatoni topish va tuzatish",
    emoji: "🐞",
    description: "3-oy · 7-dars. Xato turlari, protokol va AI'dan to'g'ri so'rash",
    steps: [
      {
        type: "text",
        emoji: "🐞",
        title: "Darsda nimani o'rgandik",
        body: `- 1947-yilda kompyuter ichidan haqiqiy kuya (**bug**) topilgan. Xatoni tuzatish — **debugging**.
- **Xato turlari:** tartib xatosi (choyni quy → suvni qaynat), shart xatosi (> o'rniga ≥ kerak edi), sikl xatosi (4 o'rniga 3 marta yoki cheksiz).
- **Protokol:** qayta takrorla → har qadamda qiymatlarni kuzat (jadvalda) → qaysi qadamda buzilishini top → tuzat va qayta sina.
- **AI'dan so'rash formulasi:** kutganim + olganim + kod + «tushuntir».`,
      },
      {
        type: "classify",
        question: "Xato turini aniqla",
        buckets: [
          { id: "order", label: "Tartib", emoji: "🔀" },
          { id: "cond", label: "Shart", emoji: "◇" },
          { id: "loop", label: "Sikl", emoji: "🔁" },
        ],
        items: [
          { text: "Avval choyni quy, keyin suvni qaynat", bucket: "order" },
          { text: "«ball > 86» — 86 ball 5 olmaydi", bucket: "cond" },
          { text: "Kvadrat uchun 3 marta takrorlash", bucket: "loop" },
          { text: "Sikl hech qachon tugamaydi", bucket: "loop" },
          { text: "Kiyinishdan oldin poyabzal kiyish", bucket: "order" },
        ],
      },
      {
        type: "order",
        question: "Xato ovlash protokolini tartibla",
        items: ["Xatoni qayta takrorlash", "Har qadamda qiymatlarni kuzatish", "Qaysi qadamda buzilishini topish", "Tuzatish va qayta sinash"],
      },
      {
        type: "quiz",
        question: "AI'dan xatoni so'rashning eng yaxshi usuli?",
        options: [
          "«Kutgan natijam: kvadrat. Olganim: uchburchak. Mana kod: ... Xatoni top va tushuntir»",
          "«Kodim ishlamayapti»",
          "«Tuzat»",
          "Kodsiz «nima xato?» deb so'rash",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Kuzatuv jadvali nima uchun kerak?",
        options: [
          "Har qadamda o'zgaruvchilar qiymatini ko'rib, xato qayerda paydo bo'lishini topish uchun",
          "Chiroyli ko'rinish uchun",
          "Kodni tezlashtirish uchun",
          "Kerak emas",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Dasturdagi xato inglizcha qanday ataladi?",
        options: ["Bug", "Byte", "Boot", "Bit"],
        correct: 0,
      },
    ],
  },
  {
    id: "m3-08-mini-loyiha",
    title: "Mini-loyiha: AI bilan o'yin",
    emoji: "🎮",
    description: "3-oy · 8-dars. «Sonni top» o'yini: blok-sxema → AI → test",
    steps: [
      {
        type: "text",
        emoji: "🎮",
        title: "«Sonni top» o'yini",
        body: `Kompyuter 1 dan 100 gacha son o'ylaydi. O'yinchi taxmin qiladi. Kompyuter aytadi: «kattaroq» yoki «kichikroq». Topganda — urinishlar sonini ko'rsatadi.

**O'yinda hammasi bor:** o'zgaruvchi (son, urinish), shart (katta/kichik), sikl (topguncha), funksiya (tekshir).

**Qadamlar:** blok-sxema chizish → RMKF bilan AI'ga topshiriq → 5 marta o'ynab **test jadvali** (Taxmin | Kutganim | Olganim | ✅/❌) → koddan o'zgaruvchi, \`if\`, sikl va funksiyani topish.

Chegaralarni sina: 1, 100, 0, 101, harf.`,
      },
      {
        type: "classify",
        question: "O'yindagi qism qaysi tushunchaga mos?",
        buckets: [
          { id: "var", label: "O'zgaruvchi", emoji: "📦" },
          { id: "cond", label: "Shart", emoji: "◇" },
          { id: "loop", label: "Sikl", emoji: "🔁" },
        ],
        items: [
          { text: "O'ylangan son", bucket: "var" },
          { text: "Urinishlar soni", bucket: "var" },
          { text: "Taxmin o'ylangan sondan kattami?", bucket: "cond" },
          { text: "Son topilguncha qayta so'rash", bucket: "loop" },
        ],
      },
      {
        type: "order",
        question: "Loyiha qadamlarini tartibla",
        items: ["Blok-sxema chizish", "AI'ga RMKF bilan topshiriq berish", "O'yinni test jadvali bilan sinash", "Topilgan xatoni AI'ga tuzattirish"],
      },
      {
        type: "quiz",
        question: "O'ylangan son 40. Sen 60 deding. Kompyuter nima deydi?",
        options: ["Kichikroq", "Kattaroq", "Topding!", "Xato"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Qaysi kiritish chegarani sinaydi?",
        options: ["101", "50", "47", "63"],
        correct: 0,
        explanation: "1 dan 100 gacha o'yinda 0, 101 va harf — chegaradan tashqari qiymatlar.",
      },
      {
        type: "quiz",
        question: "1 dan 100 gacha sonni eng tez topish usuli?",
        options: [
          "Har safar qolgan oraliqning o'rtasini aytish (50, keyin 25 yoki 75...)",
          "1 dan boshlab ketma-ket aytish",
          "Tasodifiy sonlar aytish",
          "Doim 100 deyish",
        ],
        correct: 0,
        explanation: "Bu usul bilan 7 ta urinishda albatta topasan.",
      },
    ],
  },
  {
    id: "m3-09-oy-testi",
    title: "Ko'rsatish kuni va oy testi",
    emoji: "🏁",
    description: "3-oy · 9-dars. Oy mavzulari bo'yicha yakuniy test",
    steps: [
      {
        type: "text",
        emoji: "🏁",
        title: "Oy yakuni",
        body: `Bu oyda dasturning «miyasi»ni o'rganding: **o'zgaruvchi**, **shart**, **VA / YOKI / EMAS**, **sikl**, **induksiya va deduksiya**, **funksiya**, **debugging**.

Kodni AI yozadi — uni boshqaradigan va tekshiradigan sensan. Quyidagi savollar butun oy bo'yicha.`,
      },
      {
        type: "quiz",
        question: "let ism = \"Ali\"; — ism qaysi turdagi o'zgaruvchi?",
        options: ["Matn (string)", "Son", "Mantiqiy", "Funksiya"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "if (harorat < 0) { palto } else { kurtka }. Harorat 5° bo'lsa?",
        options: ["Kurtka", "Palto", "Ikkalasi", "Hech biri"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "true && false = ?",
        options: ["false (YO'Q)", "true (HA)"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "true || false = ?",
        options: ["true (HA)", "false (YO'Q)"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "while (!qaynadi) { kut(1); } — bu qanday sikl?",
        options: ["Suv qaynaguncha takrorlanadi", "Aniq 1 marta", "10 marta", "Hech qachon ishlamaydi"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Funksiya natijasi qaysi so'z bilan qaytariladi?",
        options: ["return", "if", "let", "while"],
        correct: 0,
      },
      {
        type: "classify",
        question: "Tushuncha va kod so'zini moslashtir",
        buckets: [
          { id: "var", label: "O'zgaruvchi", emoji: "📦" },
          { id: "cond", label: "Shart", emoji: "◇" },
          { id: "loop", label: "Sikl", emoji: "🔁" },
          { id: "fn", label: "Funksiya", emoji: "🧩" },
        ],
        items: [
          { text: "let", bucket: "var" },
          { text: "if / else", bucket: "cond" },
          { text: "for / while", bucket: "loop" },
          { text: "function / return", bucket: "fn" },
        ],
      },
      {
        type: "quiz",
        question: "Kvadrat chizish uchun sikl 3 marta aylandi. Bu qanday xato?",
        options: ["Sikl xatosi", "Tartib xatosi", "Shart xatosi", "Xato emas"],
        correct: 0,
      },
    ],
  },
];
