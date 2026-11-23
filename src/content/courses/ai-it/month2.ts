import type { Lesson } from "../../types";

/** 2-oy · HTML, AI vositalari va algoritm. */
export const month2: Lesson[] = [
  {
    id: "m2-01-frontend",
    title: "Frontend nima?",
    emoji: "🌐",
    description: "2-oy · 1-dars. Frontend va backend, so'rov va javob",
    steps: [
      {
        type: "text",
        emoji: "🌐",
        title: "Darsda nimani o'rgandik",
        body: `- **Frontend** — ko'rinadigan, bosiladigan qism: matn, rasm, tugmalar.
- **Backend** — orqada ishlaydigan, ko'rinmaydigan qism: ma'lumotlar, hisob-kitob.
- Restoran: frontend — zal va ofitsiant, backend — oshxona.
- Manzilni yozding → brauzer serverga **so'rov** yubordi → server **HTML fayl** qaytardi → brauzer uni chizdi.
- \`Ctrl+U\` — sahifa kodini ko'rsatadi.`,
      },
      {
        type: "classify",
        question: "Frontendmi yoki backendmi?",
        buckets: [
          { id: "front", label: "Frontend", emoji: "🖥️" },
          { id: "back", label: "Backend", emoji: "⚙️" },
        ],
        items: [
          { text: "«Like» tugmasi", bucket: "front" },
          { text: "Foydalanuvchilar ma'lumotlar bazasi", bucket: "back" },
          { text: "Sahifadagi rasm va matn", bucket: "front" },
          { text: "Parolni tekshirish", bucket: "back" },
          { text: "Menyu va ranglar", bucket: "front" },
          { text: "Buyurtma narxini hisoblash", bucket: "back" },
        ],
      },
      {
        type: "quiz",
        question: "Brauzer serverdan nima oladi?",
        options: ["HTML fayl (sahifa kodi)", "Elektr", "Faqat rasm", "Hech narsa"],
        correct: 0,
      },
      {
        type: "order",
        question: "Sayt qanday ochiladi? Tartibla",
        items: [
          "Manzilni yozasan",
          "Brauzer serverga so'rov yuboradi",
          "Server HTML fayl qaytaradi",
          "Brauzer sahifani chizadi",
        ],
      },
      {
        type: "quiz",
        question: "Restoran o'xshatmasida backend nima?",
        options: ["Zal", "Ofitsiant", "Oshxona", "Menyu"],
        correct: 2,
      },
      {
        type: "quiz",
        question: "Sahifa kodini ko'rish uchun qaysi tugmalar bosiladi?",
        options: ["Ctrl+U", "Ctrl+S", "Ctrl+Z", "Alt+F4"],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-02-taglar",
    title: "Taglar va extensionlar",
    emoji: "🏷️",
    description: "2-oy · 2-dars. Fayl kengaytmasi, teg va HTML skeleti",
    steps: [
      {
        type: "text",
        emoji: "🏷️",
        title: "Darsda nimani o'rgandik",
        body: `- **Extension** — faylning «kimligi»: \`.jpg\` — rasm, \`.mp3\` — musiqa, \`.html\` — veb-sahifa.
- **Teg** brauzerga nima qilishni emas, **nima ekanini** aytadi: \`<h1>\` — bosh sarlavha, \`<p>\` — paragraf.
- Teg = ochiluvchi teg + tarkib + yopiluvchi teg: \`<p>Matn</p>\`.
- Skelet: \`<!DOCTYPE html>\`, \`<html>\`, \`<head>\`, \`<body>\`.
- \`<meta charset="utf-8">\` bo'lmasa, o'zbekcha harflar buziladi.`,
      },
      {
        type: "quiz",
        question: ".html kengaytmasi nimani bildiradi?",
        options: ["Musiqa fayl", "Veb-sahifa", "Rasm", "Arxiv"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "<meta charset=\"utf-8\"> nima uchun kerak?",
        options: [
          "Harflar (o'zbekcha ham) to'g'ri chiqishi uchun",
          "Rasm qo'yish uchun",
          "Sahifani tezlashtirish uchun",
          "Parol qo'yish uchun",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Qaysi yozuv to'g'ri?",
        options: ["<p>Salom<p>", "<p>Salom</p>", "</p>Salom<p>", "p Salom p"],
        correct: 1,
        explanation: "Yopiluvchi tegda «/» bo'ladi.",
      },
      {
        type: "order",
        question: "HTML skelet qismlarini tartibla",
        items: ["<!DOCTYPE html>", "<html>", "<head> ... </head>", "<body> ... </body>", "</html>"],
      },
      {
        type: "classify",
        question: "Fayl turini kengaytmasidan aniqla",
        buckets: [
          { id: "img", label: "Rasm", emoji: "🖼️" },
          { id: "web", label: "Veb-sahifa", emoji: "🌐" },
          { id: "audio", label: "Musiqa", emoji: "🎵" },
        ],
        items: [
          { text: "logo.png", bucket: "img" },
          { text: "index.html", bucket: "web" },
          { text: "qoshiq.mp3", bucket: "audio" },
          { text: "rasm.jpg", bucket: "img" },
          { text: "aloqa.html", bucket: "web" },
        ],
      },
      {
        type: "quiz",
        question: "Teg brauzerga nimani aytadi?",
        options: ["Narsa nima ekanini (sarlavha, paragraf...)", "Kompyuterni o'chirishni", "Qaysi rangda bo'lishini faqat", "Internet tezligini"],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-03-royxatlar",
    title: "Ro'yxatlar: ul, ol, li",
    emoji: "📋",
    description: "2-oy · 3-dars. Sarlavha darajalari va ro'yxatlar",
    steps: [
      {
        type: "text",
        emoji: "📋",
        title: "Darsda nimani o'rgandik",
        body: `- \`<h1>\` — kitob nomi (sahifada **bitta**!), \`<h2>\` — bob, \`<h3>\` — bo'lim.
- Sarlavha — o'lcham emas, **ma'no**. Word'dagi Heading 1, Heading 2 bilan bir xil g'oya.
- \`<ul>\` + \`<li>\` — tartibsiz ro'yxat (nuqtalar), \`<ol>\` + \`<li>\` — tartibli (1, 2, 3).
- Retsept — \`ol\`, xarid ro'yxati — \`ul\`.
- Google va ko'zi ojizlar dasturi sahifani sarlavha va ro'yxatlar orqali tushunadi.`,
      },
      {
        type: "quiz",
        question: "Sahifada nechta <h1> bo'lishi kerak?",
        options: ["Bitta", "Ikkita", "Har paragrafda bitta", "Cheklov yo'q"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "ul va ol farqi nima?",
        options: [
          "ul — tartibsiz (nuqtali), ol — tartibli (raqamli) ro'yxat",
          "ul — raqamli, ol — nuqtali",
          "Ikkalasi bir xil",
          "ol — rasm qo'yadi",
        ],
        correct: 0,
      },
      {
        type: "classify",
        question: "Qaysi ro'yxat mos?",
        buckets: [
          { id: "ol", label: "ol (tartibli)", emoji: "🔢" },
          { id: "ul", label: "ul (tartibsiz)", emoji: "•" },
        ],
        items: [
          { text: "Osh tayyorlash retsepti", bucket: "ol" },
          { text: "Xarid ro'yxati", bucket: "ul" },
          { text: "Qadam-baqadam o'rnatish yo'riqnomasi", bucket: "ol" },
          { text: "Sevimli o'yinlarim", bucket: "ul" },
          { text: "Musobaqa g'oliblari (1, 2, 3-o'rin)", bucket: "ol" },
        ],
      },
      {
        type: "quiz",
        question: "Ro'yxatning har bir bandi qaysi teg bilan yoziladi?",
        options: ["<li>", "<p>", "<h2>", "<a>"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Matnni «katta ko'rinsin» deb <h1> qilish to'g'rimi?",
        options: [
          "Yo'q — sarlavha o'lcham emas, ma'no",
          "Ha, doim shunday qilinadi",
          "Faqat mobil telefonda",
          "Ha, agar matn uzun bo'lsa",
        ],
        correct: 0,
      },
      {
        type: "order",
        question: "Sarlavhalarni kattadan kichikka tartibla",
        items: ["<h1> — kitob nomi", "<h2> — bob", "<h3> — bo'lim"],
      },
    ],
  },
  {
    id: "m2-04-havola-iframe",
    title: "Havola va iframe",
    emoji: "🔗",
    description: "2-oy · 4-dars. <a>, href atributi va iframe",
    steps: [
      {
        type: "text",
        emoji: "🔗",
        title: "Darsda nimani o'rgandik",
        body: `- \`<a href="https://navi.uz">NAVI</a>\` — \`a\` — teg, \`href\` — **atribut** (qayerga?), «NAVI» — ko'rinadigan matn.
- **Atribut** — tegning sozlamasi.
- Tashqi havola: \`href="https://..."\` — boshqa saytga. Ichki: \`href="aloqa.html"\` — o'z saytingdagi sahifaga.
- \`<iframe src="...">\` — oyna ichidagi oyna: xarita yoki videoni sahifaga joylashtiradi. YouTube'dagi «O'rnatish» tugmasi iframe kodini beradi.`,
      },
      {
        type: "quiz",
        question: "Atribut nima?",
        options: ["Tegning sozlamasi (masalan href)", "Rasm turi", "Sahifa nomi", "Xato turi"],
        correct: 0,
      },
      {
        type: "classify",
        question: "Ichki yoki tashqi havola?",
        buckets: [
          { id: "in", label: "Ichki", emoji: "🏠" },
          { id: "out", label: "Tashqi", emoji: "🌍" },
        ],
        items: [
          { text: "href=\"aloqa.html\"", bucket: "in" },
          { text: "href=\"https://youtube.com\"", bucket: "out" },
          { text: "href=\"galereya.html\"", bucket: "in" },
          { text: "href=\"https://google.com\"", bucket: "out" },
        ],
      },
      {
        type: "quiz",
        question: "iframe nima uchun ishlatiladi?",
        options: [
          "Boshqa sahifani (video, xarita) o'z sahifangga joylashtirish uchun",
          "Matnni qalin qilish uchun",
          "Ro'yxat yasash uchun",
          "Sahifani o'chirish uchun",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "<a href=\"https://navi.uz\">NAVI</a> — ekranda nima ko'rinadi?",
        options: ["NAVI", "https://navi.uz", "a href", "Hech narsa"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Havola qayerga olib borishini qaysi atribut aytadi?",
        options: ["href", "src", "alt", "charset"],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-05-img",
    title: "Rasm qo'yish: img",
    emoji: "🖼️",
    description: "2-oy · 5-dars. src va alt atributlari",
    steps: [
      {
        type: "text",
        emoji: "🖼️",
        title: "Darsda nimani o'rgandik",
        body: `- \`<img src="it.jpg" alt="Qorda o'ynayotgan qora it">\` — **yopilmaydigan** teg.
- \`src\` — rasm **qayerda**, \`alt\` — rasm **nima**.
- \`alt\` internet sekin bo'lsa ko'rinadi va ko'zi ojiz odamga o'qib beriladi.
- Rasm o'z papkangdan (\`rasmlar/it.jpg\`) yoki internetdan (\`https://...\`) olinadi.

> alt yozmaslik — dangasalik emas, hurmatsizlik.`,
      },
      {
        type: "quiz",
        question: "src va alt farqi nima?",
        options: [
          "src — rasm qayerda, alt — rasm nima (tavsif)",
          "src — tavsif, alt — manzil",
          "Ikkalasi bir xil",
          "alt — rasm o'lchami",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Qaysi alt matni eng yaxshi?",
        options: ["rasm", "IMG_2045", "Qorda o'ynayotgan qora it", "it.jpg"],
        correct: 2,
      },
      {
        type: "quiz",
        question: "alt nima uchun kerak? (to'g'risini tanla)",
        options: [
          "Rasm ochilmasa ko'rinadi va ko'zi ojizlarga o'qib beriladi",
          "Rasmni kattalashtiradi",
          "Rasmni rangli qiladi",
          "Hech nima uchun",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "<img> tegi qanday yoziladi?",
        options: ["Yopilmaydi: <img src=\"...\" alt=\"...\">", "<img>...</img> shaklida", "Faqat <img/> yetarli, atributsiz", "<image> deb yoziladi"],
        correct: 0,
      },
      {
        type: "classify",
        question: "src qayerdan olinmoqda?",
        buckets: [
          { id: "local", label: "O'z papkamdan", emoji: "📁" },
          { id: "web", label: "Internetdan", emoji: "🌍" },
        ],
        items: [
          { text: "src=\"rasmlar/it.jpg\"", bucket: "local" },
          { text: "src=\"https://site.uz/rasm.jpg\"", bucket: "web" },
          { text: "src=\"logo.png\"", bucket: "local" },
        ],
      },
    ],
  },
  {
    id: "m2-06-table",
    title: "Table: jadval",
    emoji: "🧮",
    description: "2-oy · 6-dars. table, tr, th, td",
    steps: [
      {
        type: "text",
        emoji: "🧮",
        title: "Darsda nimani o'rgandik",
        body: `- \`<table>\` — jadval, \`<tr>\` — qator, \`<th>\` — sarlavha katak, \`<td>\` — oddiy katak.
- \`th\` — «bu ustun nima haqida» degani: dastur jadvalni shu orqali tushunadi.
- ✅ Dars jadvali, narxlar, natijalar — **jadvalli ma'lumot**.
- ❌ Sahifani ustunlarga bo'lish uchun jadval — eski, xato usul (buning uchun CSS bor).`,
      },
      {
        type: "quiz",
        question: "th va td farqi nima?",
        options: ["th — sarlavha katak, td — oddiy katak", "th — qator, td — jadval", "Ikkalasi bir xil", "td — sarlavha katak"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "tr nima?",
        options: ["Jadval qatori", "Jadval ustuni", "Rasm", "Havola"],
        correct: 0,
      },
      {
        type: "classify",
        question: "Jadval ishlatish to'g'rimi?",
        buckets: [
          { id: "yes", label: "To'g'ri", emoji: "✅" },
          { id: "no", label: "Noto'g'ri", emoji: "❌" },
        ],
        items: [
          { text: "Dars jadvali", bucket: "yes" },
          { text: "Sahifani ikki ustunga bo'lish", bucket: "no" },
          { text: "Musobaqa natijalari", bucket: "yes" },
          { text: "Narxlar ro'yxati", bucket: "yes" },
          { text: "Menyuni chiroyli joylashtirish", bucket: "no" },
        ],
      },
      {
        type: "order",
        question: "Jadval tuzilishini tashqaridan ichkariga tartibla",
        items: ["<table>", "<tr>", "<td>"],
      },
      {
        type: "quiz",
        question: "Jadvalning birinchi qatorida odatda qaysi teg ishlatiladi?",
        options: ["<th>", "<li>", "<img>", "<a>"],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-07-ai-yordamchi",
    title: "O'z AI yordamching va to'g'ri vositani tanlash",
    emoji: "🧰",
    description: "2-oy · 7-dars. Shaxsiy AI, vosita tanlashning 6 savoli, AI cheklovlari",
    steps: [
      {
        type: "text",
        emoji: "🧰",
        title: "Darsda nimani o'rgandik",
        body: `- **Kirish → chiqish:** matn → matn (ChatGPT, Claude, Gemini), matn → rasm (Canva AI), rasm → matn, matn → ovoz / video.
- **Shaxsiy AI:** Custom GPT, Gemini Gem, Copilot agenti — doimiy ko'rsatma bilan sozlangan AI.
- **Vosita tanlashning 6 savoli:** maqsad, qulaylik, narx, maxfiylik, sifat, yosh cheklovi.
- **AI cheklovlari:** hallutsinatsiya, noxolislik (bias), eskirgan bilim, har safar boshqa javob, internet va serverga bog'liqlik.`,
      },
      {
        type: "quiz",
        question: "Custom GPT yoki Gem nima?",
        options: [
          "Doimiy ko'rsatma va fayllar bilan sozlangan shaxsiy AI",
          "Yangi telefon",
          "Kompyuter o'yini",
          "Antivirus",
        ],
        correct: 0,
      },
      {
        type: "classify",
        question: "Kirish → chiqish turini aniqla",
        buckets: [
          { id: "tt", label: "Matn → matn", emoji: "💬" },
          { id: "ti", label: "Matn → rasm", emoji: "🖼️" },
          { id: "ta", label: "Matn → ovoz", emoji: "🔊" },
        ],
        items: [
          { text: "Savolga javob yozish", bucket: "tt" },
          { text: "Plakat chizdirish", bucket: "ti" },
          { text: "E'lon matnini o'qittirish", bucket: "ta" },
          { text: "Inshoni qisqartirish", bucket: "tt" },
        ],
      },
      {
        type: "quiz",
        question: "Qaysi biri vosita tanlashning 6 savolidan biri EMAS?",
        options: ["Maxfiylik", "Narx", "Logotip rangi", "Yosh cheklovi"],
        correct: 2,
      },
      {
        type: "quiz",
        question: "Qaysi biri AI cheklovi?",
        options: ["Bilimi eskirgan bo'lishi mumkin", "Hech qachon xato qilmaydi", "Internetsiz ham hamma narsani biladi", "Har safar bir xil javob beradi"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Shaxsiy AI'ning asosiy foydasi nima?",
        options: [
          "Bir marta sozlaysan — har safar RMKF yozish shart emas",
          "U bepul internet beradi",
          "U hech qachon xato qilmaydi",
          "U kompyuterni tezlashtiradi",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-08-internet-qoidalari",
    title: "Qonun, mualliflik va shaxsiy ma'lumot",
    emoji: "⚖️",
    description: "2-oy · 8-dars. Shaxsiy ma'lumot, mualliflik huquqi, deepfake",
    steps: [
      {
        type: "text",
        emoji: "⚖️",
        title: "Darsda nimani o'rgandik",
        body: `- **Shaxsiy ma'lumot:** to'liq ism + manzil, telefon, pasport, parol, karta raqami, maktab + sinf + rasm birgalikda. Bir marta chiqsa — qaytarib bo'lmaydi.
- Ko'p AI xizmatlari suhbatlardan modelni o'qitishi mumkin — buni **sozlamalarda o'chirish** mumkin.
- **Mualliflik:** birovning rasmi, musiqasi, matni — muallifniki. AI ishlatganingni ochiq yoz.
- **Deepfake** va soxta ovozli firibgarlik — AI natijasini doim **inson tekshiradi**.`,
      },
      {
        type: "classify",
        question: "AI chatiga yozsa bo'ladimi?",
        buckets: [
          { id: "ok", label: "Bo'ladi", emoji: "✅" },
          { id: "no", label: "Yo'q", emoji: "🚫" },
        ],
        items: [
          { text: "Insho mavzusi", bucket: "ok" },
          { text: "Onamning karta raqami", bucket: "no" },
          { text: "Do'stimning uy manzili", bucket: "no" },
          { text: "Matematika masalasi", bucket: "ok" },
          { text: "Mening parolim", bucket: "no" },
          { text: "Sinf uchun o'yin g'oyasi", bucket: "ok" },
        ],
      },
      {
        type: "quiz",
        question: "AI yordamida yaratilgan ishni qanday halol belgilaysan?",
        options: ["«AI yordamida yaratildi» deb yozib", "Hech narsa yozmasdan", "«O'zim qildim» deb", "Boshqaning ismini yozib"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Deepfake nega xavfli?",
        options: [
          "Haqiqiy odam nomidan soxta video yoki ovoz bilan aldash mumkin",
          "Telefonni qizdiradi",
          "Internetni sekinlashtiradi",
          "Xavfli emas",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«Bobo, men nevarangman, tezda pul yubor!» degan qo'ng'iroq keldi. To'g'ri harakat?",
        options: [
          "Darhol pul yuborish",
          "Telefonni qo'yib, nevaraning o'z raqamiga qayta qo'ng'iroq qilib tekshirish",
          "Karta raqamini aytish",
          "Parolni aytish",
        ],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Suhbatlaring AI'ni o'qitishga ketmasligi uchun nima qilasan?",
        options: ["Maxfiylik sozlamalarida tegishli bandni o'chiraman", "Telefonni o'chiraman", "Hech narsa qilib bo'lmaydi", "Parolni o'zgartiraman"],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-09-algoritm",
    title: "Algoritm nima?",
    emoji: "🤖",
    description: "2-oy · 9-dars. Aniq, tartibli qadamlar",
    steps: [
      {
        type: "text",
        emoji: "🤖",
        title: "Darsda nimani o'rgandik",
        body: `- Kompyuter **nima desang, o'shani qiladi** — nima demoqchi bo'lganingni emas.
- **Algoritm** — natijaga olib boradigan **aniq** va **tartibli** qadamlar ro'yxati.
- Yaxshi algoritm: har qadam bir xil tushuniladi, tartibi to'g'ri, oxiri bor.
- Retsept, navigator yo'li, prompt — hammasi algoritm.

> Dasturchi — kod yozuvchi emas, **algoritm o'ylovchi**.`,
      },
      {
        type: "quiz",
        question: "Algoritm nima?",
        options: [
          "Natijaga olib boradigan aniq va tartibli qadamlar",
          "Kompyuterning bir qismi",
          "Tasodifiy buyruqlar",
          "Faqat matematik formula",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«Nonga yog' sur» buyrug'ida nima noaniq?",
        options: [
          "Qancha yog', qaysi pichoq bilan, nonning qaysi tomoniga — aytilmagan",
          "Hammasi aniq",
          "«Non» so'zi",
          "Buyruq juda uzun",
        ],
        correct: 0,
      },
      {
        type: "order",
        question: "Choy damlash algoritmini tartibla",
        items: ["Choynakka suv quyish", "Suvni qaynatish", "Choynakka choy solish", "Qaynoq suvni quyish", "5 daqiqa damlash"],
      },
      {
        type: "quiz",
        question: "Prompt va algoritm nimasi bilan o'xshash?",
        options: [
          "Ikkalasi ham aniq bo'lishi kerak — noaniq buyruq noto'g'ri natija beradi",
          "Hech nimasi bilan",
          "Ikkalasi ham faqat ingliz tilida yoziladi",
          "Ikkalasi ham rasm",
        ],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Yaxshi algoritmning belgisi qaysi?",
        options: ["Oxiri bor — natija bilan tugaydi", "Hech qachon tugamaydi", "Qadamlari tasodifiy", "Har kim har xil tushunadi"],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-10-dekompozitsiya",
    title: "Dekompozitsiya: katta ishni bo'laklash",
    emoji: "🌳",
    description: "2-oy · 10-dars. Vazifa daraxti va 3 savol",
    steps: [
      {
        type: "text",
        emoji: "🌳",
        title: "Darsda nimani o'rgandik",
        body: `- **Dekompozitsiya** — katta muammoni kichik qismlarga bo'lish, toki har biri **bitta oddiy ish** bo'lib qolguncha.
- Masalan: **Konsert** → dastur, zal, reklama, kostyum → **Reklama** → plakat, post, e'lon.

**3 savol:**
1. Bu qismni bir kishi bir kunda qila oladimi? Yo'q bo'lsa — yana bo'l.
2. Qaysi qismlar bir-biriga bog'liq (avval nima, keyin nima)?
3. Qaysi qismni **AI** bajara oladi, qaysi biri faqat **inson** ishi?`,
      },
      {
        type: "quiz",
        question: "Dekompozitsiya nima?",
        options: ["Katta vazifani kichik, oddiy qismlarga bo'lish", "Kompyuterni yig'ish", "Faylni o'chirish", "Kodni nusxalash"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Qachon bo'lishni to'xtatish kerak?",
        options: [
          "Har qism bitta kishi bir kunda qila oladigan oddiy ish bo'lganda",
          "Birinchi bo'lishdan keyin",
          "Hech qachon",
          "100 ta qism bo'lganda",
        ],
        correct: 0,
      },
      {
        type: "classify",
        question: "«Maktab konserti» vazifalari: kim qila oladi?",
        buckets: [
          { id: "ai", label: "AI yordam bera oladi", emoji: "🤖" },
          { id: "human", label: "Faqat inson", emoji: "🧑" },
        ],
        items: [
          { text: "Plakat uchun shior variantlari", bucket: "ai" },
          { text: "Sahnada qo'shiq aytish", bucket: "human" },
          { text: "Dastur matnini yozib chiqish", bucket: "ai" },
          { text: "Zalni direktor bilan kelishish", bucket: "human" },
          { text: "E'lon matnini tahrirlash", bucket: "ai" },
        ],
      },
      {
        type: "quiz",
        question: "«Plakat» qaysi kattaroq vazifaning qismi bo'lishi mumkin?",
        options: ["Reklama", "Kostyum", "Zal", "Hech biri"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Nega katta ishni bo'laklash kerak?",
        options: [
          "Har kichik qism oson bajariladi va ishni taqsimlash mumkin",
          "Ish ko'payishi uchun",
          "Kompyuter talab qiladi",
          "Kerak emas",
        ],
        correct: 0,
      },
    ],
  },
  {
    id: "m2-11-blok-sxema",
    title: "Blok-sxemalar",
    emoji: "🔷",
    description: "2-oy · 11-dars. Oval, to'rtburchak, romb va strelka",
    steps: [
      {
        type: "text",
        emoji: "🔷",
        title: "Darsda nimani o'rgandik",
        body: `Blok-sxema — **algoritmning xaritasi**.

- **⬭ Oval** — boshlanish / tugash
- **▭ To'rtburchak** — harakat («choy qo'y»)
- **◇ Romb** — savol, javobi HA yoki YO'Q
- **→ Strelka** — keyingi qadamga yo'l

Rombdan **ikkita** strelka chiqadi: HA va YO'Q. Orqaga qaytgan strelka — **sikl**. Kodda romb \`if\` so'zi bilan yoziladi.`,
      },
      {
        type: "classify",
        question: "Qaysi shakl?",
        buckets: [
          { id: "oval", label: "Oval", emoji: "⬭" },
          { id: "rect", label: "To'rtburchak", emoji: "▭" },
          { id: "rhomb", label: "Romb", emoji: "◇" },
        ],
        items: [
          { text: "Boshlanish", bucket: "oval" },
          { text: "Suvni qaynat", bucket: "rect" },
          { text: "Suv qaynadimi?", bucket: "rhomb" },
          { text: "Tugash", bucket: "oval" },
          { text: "PIN to'g'rimi?", bucket: "rhomb" },
          { text: "Pulni ber", bucket: "rect" },
        ],
      },
      {
        type: "quiz",
        question: "Rombdan nechta strelka chiqadi?",
        options: ["1 ta", "2 ta (HA va YO'Q)", "3 ta", "Strelka chiqmaydi"],
        correct: 1,
      },
      {
        type: "quiz",
        question: "Oval qayerda ishlatiladi?",
        options: ["Boshlanish va tugashda", "Savollarda", "Harakatlarda", "Hech qayerda"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "Kodda romb qaysi so'z bilan yoziladi?",
        options: ["if", "let", "function", "html"],
        correct: 0,
      },
      {
        type: "quiz",
        question: "«Suv qaynadimi?» → YO'Q → «1 daqiqa kut» → yana rombga qaytish. Bu nima?",
        options: ["Sikl (takrorlash)", "Xato", "Funksiya", "Jadval"],
        correct: 0,
      },
    ],
  },
];
