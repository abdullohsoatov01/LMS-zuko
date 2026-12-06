import type { QuizStep, Step } from "../../types";

/**
 * Extra test questions so that every methodology topic has exactly 10 questions.
 * They are appended after a lesson's own steps (see ./index.ts).
 */
const q = (question: string, options: string[], correct: number, explanation?: string): QuizStep => ({
  type: "quiz",
  question,
  options,
  correct,
  ...(explanation ? { explanation } : {}),
});

export const EXTRA_TESTS: Record<string, Step[]> = {
  // ───────────── 1-oy ─────────────
  "m1-01-raqamli-pasport": [
    q("Bir xil parolni hamma saytda ishlatsang nima bo'ladi?", ["Hech narsa, qulay", "Bitta sayt buzilsa, hamma hisoblaring xavf ostida qoladi", "Internet tezlashadi", "Parol kuchliroq bo'ladi"], 1, "Har bir muhim hisobga alohida parol — bitta kalit bilan hamma eshikni ochib bo'lmasin."),
    q("Senga «Bankdan yozyapmiz, SMS kodni ayting» degan xabar keldi. Nima qilasan?", ["Kodni darhol aytaman", "Kodni hech kimga aytmayman va kattalarga xabar beraman", "Kodni do'stimga yuboraman", "Javob qilib parolimni yozaman"], 1, "SMS kod — 2FA ning ikkinchi qulfi. Uni so'ragan — firibgar."),
    q("Pochta manzilining to'g'ri yozilishi qaysi?", ["ali.karimov@gmail.com", "ali karimov gmail", "@ali.karimov.gmail", "ali.karimov#gmail.com"], 0, "Pochta manzili: nom + @ + xizmat (gmail.com)."),
  ],
  "m1-02-word": [
    q("Hujjatni saqlashning tezkor tugmasi qaysi?", ["Ctrl+P", "Ctrl+S", "Ctrl+X", "Ctrl+A"], 1),
    q("Word'da rasm yoki jadval qo'shish qaysi yorliqda?", ["Home", "Insert", "View", "Review"], 1),
    q("Mundarijani Word o'zi yasashi uchun nima qilish kerak?", ["Sarlavhalarni qo'lda katta qilish", "Sarlavhalarga Heading uslubini berish", "Matnni qizil rangga bo'yash", "Har bir sarlavhani rasmga aylantirish"], 1, "Uslub berilsa, Word sarlavhalarni taniydi va mundarijani avtomatik yasaydi."),
    q("Ustozga tayyor hujjatni hamma kompyuterda bir xil ko'rinadigan qilib yubormoqchisan. Qaysi formatda saqlaysan?", [".docx", ".pdf", ".txt", ".mp3"], 1),
  ],
  "m1-03-excel": [
    q("=AVERAGE(4; 6; 8) natijasi nechchi?", ["18", "6", "8", "4"], 1, "O'rtacha: (4 + 6 + 8) / 3 = 6."),
    q("Formulani pastdagi qatorlarga tez ko'chirish uchun nima qilinadi?", ["Har qatorga qaytadan yoziladi", "Katakning burchagidagi kvadrat pastga tortiladi", "Ctrl+Z bosiladi", "Faylni qayta ochish kerak"], 1),
    q("A1 da 10, A2 da 5 bor. =A1*A2 nimani beradi?", ["15", "50", "2", "105"], 1, "* — ko'paytirish belgisi: 10 × 5 = 50."),
  ],
  "m1-04-powerpoint": [
    q("Slayddagi shrift kamida qancha bo'lishi kerak, toki orqa partadan o'qilsin?", ["8", "12", "24", "100"], 2),
    q("Taqdimot mavzusi (fon, ranglar, shriftlar to'plami) qaysi yorliqda tanlanadi?", ["Design", "Insert", "File", "Review"], 0),
    q("Slaydga butun ma'ruzangni so'zma-so'z yozib, o'qib bersang nima bo'ladi?", ["Juda yaxshi taqdimot", "Tinglovchi zeriqadi — slayd shpargalka emas", "Taqdimot tezroq tugaydi", "Shrift kattalashadi"], 1),
    q("Yaxshi slayd qaysi?", ["Bitta katta rasm va 3–5 so'zli sarlavha", "10 qator mayda matn", "5 xil shrift va 8 xil rang", "Har harf alohida uchib kiradigan animatsiya"], 0),
  ],
  "m1-05-ai-qanday-ishlaydi": [
    q("AI'ning javobi har doim to'g'rimi?", ["Ha, AI hech qachon xato qilmaydi", "Yo'q, u ishonch bilan xato gapirishi mumkin — tekshirish kerak", "Faqat ingliz tilida to'g'ri", "Faqat kechasi xato qiladi"], 1),
    q("«O'zbekistonning poytaxti qaysi?» degan savolga Google nima qiladi?", ["Yangi she'r yozadi", "Internetda bor sahifalarni topib ko'rsatadi", "Rasm chizadi", "Hech narsa qilmaydi"], 1, "Qidiruv tizimi bor sahifani topadi, generativ AI esa yangi matn yasaydi."),
    q("AI «manba»ni so'raganingda mavjud bo'lmagan kitob nomini aytdi. Bu nima?", ["Hallutsinatsiya", "Antivirus", "Reklama", "Internet uzilishi"], 0),
    q("Generativ AI'ga misol qaysi?", ["Kalkulyator", "Matn yoki rasm yaratadigan chat-bot", "Oddiy fonar", "Qog'oz lug'at"], 1),
  ],
  "m1-06-ai-maktabi": [
    q("Dataset nima?", ["AI o'rganadigan ma'lumotlar to'plami", "Kompyuterning ekrani", "Internet tezligi", "Klaviatura turi"], 0),
    q("Pochtadagi spam xatlarni ajratadigan AI qaysi turga kiradi?", ["Generativ AI", "Bashoratchi AI", "Diffuziya modeli", "Rasm muharriri"], 1, "U yangi narsa yaratmaydi — mavjud xatni «spam yoki spam emas» deb baholaydi."),
    q("AI'ni o'qitish uchun nima juda ko'p kerak?", ["Qog'oz va qalam", "GPU (videokartalar) va elektr energiyasi", "Faqat bitta noutbuk", "Televizor"], 1),
    q("GAN modelida nima sodir bo'ladi?", ["Ikki tarmoq bahslashadi: biri yasaydi, ikkinchisi tekshiradi", "Model internetdan rasm ko'chiradi", "Model faqat sonlarni qo'shadi", "Model hech narsa o'rganmaydi"], 0),
  ],
  "m1-07-rmkf": [
    q("«Sen tajribali futbol murabbiyisan» — bu RMKF'ning qaysi qismi?", ["R — Rol", "M — Maqsad", "K — Kontekst", "F — Format"], 0),
    q("«…12 yoshli, futbolni yaxshi ko'radigan o'quvchiga» — bu qaysi qism?", ["Rol", "Maqsad", "Kontekst", "Format"], 2),
    q("«Kasrlarni tushuntir» — bu qaysi qism?", ["Rol", "Maqsad", "Kontekst", "Format"], 1),
    q("Prompt juda qisqa bo'lsa («Kasr haqida yoz») nima bo'ladi?", ["AI aynan senga mos dars beradi", "Javob umumiy va quruq chiqadi", "AI javob bermaydi", "Kompyuter o'chadi"], 1, "AI — oshpaz: aniq buyurtma — aniq natija."),
    q("Qaysi prompt RMKF'ning to'rttala qismini o'z ichiga olgan?", [
      "«Ingliz tili haqida yoz»",
      "«Sen ingliz tili o'qituvchisisan. 10 ta yangi so'z o'rgat. Men 6-sinfda o'qiyman va o'yinlarni yaxshi ko'raman. Jadval ko'rinishida, har so'zga misol bilan»",
      "«Menga so'zlar ber»",
      "«Sen o'qituvchisan»",
    ], 1),
  ],
  "m1-08-prompt-texnikalari": [
    q("«Mana 2 ta she'r namunasi, shu uslubda uchinchisini yoz» — bu qaysi texnika?", ["Zero-shot", "Few-shot", "Teskari prompt", "Self-consistency"], 1),
    q("Prompt chaining nima?", ["Katta ishni ketma-ket kichik promptlarga bo'lish", "Bitta promptni 100 marta yuborish", "Promptni o'chirish", "AI'ni o'chirib yoqish"], 0),
    q("Murakkab matematik masalada AI xato qilmasligi uchun nima deysan?", ["«Tezroq javob ber»", "«Qadam-baqadam yech»", "«Faqat javobni yoz»", "«Hech narsa tushuntirma»"], 1, "Chain-of-thought: qadam-baqadam fikrlash hisob xatolarini kamaytiradi."),
    q("Bir savolni 3 marta so'rading: 2 marta «42», 1 marta «40» chiqdi. Qaysi javob ishonchliroq?", ["40", "42", "Ikkalasi ham noto'g'ri", "Uchinchi marta so'ramaslik kerak edi"], 1),
  ],
  "m1-09-fakt-detektiv": [
    q("Qaysi manba eng ishonchli?", ["Anonim Telegram posti", "Rasmiy tashkilot sayti", "«Bir joyda o'qigandim» degan do'st", "Forward qilingan xabar"], 1),
    q("AI senga aniq sana va raqam aytdi. Birinchi navbatda nima qilasan?", ["Darhol uyga vazifaga yozaman", "Qidiruvda rasmiy manbadan tekshiraman", "AI'dan «rostmi?» deb so'rayman va ishonaman", "Do'stlarimga yuboraman"], 1),
    q("Faktni tekshirishda AI'ning o'zidan «bu to'g'rimi?» deb so'rash yetarlimi?", ["Ha, AI o'zini tekshiradi", "Yo'q, AI'siz mustaqil manbadan tekshirish kerak", "Ha, agar ikki marta so'rasang", "Faqat ingliz tilida yetarli"], 1),
    q("Bitta blogda yozilgan ma'lumot — bu…", ["Isbotlangan fakt", "Hali fakt emas: ikkinchi mustaqil manba kerak", "Albatta yolg'on", "Rasmiy hujjat"], 1),
    q("Manba piramidasida YouTube va tanilgan bloglar qayerda turadi?", ["Kuchli", "O'rtacha", "Zaif", "Umuman manba emas"], 1),
  ],
  "m1-10-rasm-video-ovoz": [
    q("«Tog'lar orasidagi ko'l, akvarel uslubida, tinch kayfiyat» — «akvarel uslubida» qaysi qism?", ["Obyekt", "Muhit", "Uslub", "Kayfiyat"], 2),
    q("Videoga avtomatik yozuv (subtitr) qo'shadigan AI qaysi turga kiradi?", ["Matn → rasm", "Ovoz → matn", "Rasm → rasm", "Matn → musiqa"], 1),
    q("Do'stingning yuzini ruxsatsiz kulgili videoga qo'yish mumkinmi?", ["Ha, hazil bo'lsa mumkin", "Yo'q — bu deepfake va uning ruxsatisiz mumkin emas", "Faqat kechasi mumkin", "Faqat sifati past bo'lsa"], 1),
    q("Kampaniya qilishda birinchi qadam nima?", ["Rasm yasash", "Auditoriya va maqsadni aniqlash", "Video montaj", "Ovoz yozish"], 1),
    q("Rasm promptida «quyosh botayotgan sohilda» — bu qaysi qism?", ["Obyekt", "Muhit", "Uslub", "Format"], 1),
  ],
  "m1-11-canva": [
    q("Bitta dizaynda nechta asosiy rang ishlatish tavsiya qilinadi?", ["1", "3", "10", "Qancha ko'p bo'lsa shuncha yaxshi"], 1),
    q("Sarlavha, rasm va matn bir chiziq bo'ylab joylashgan. Bu qaysi qoida?", ["Kontrast", "Tekislash", "Takrorlash", "Yaqinlik"], 1),
    q("Hamma slaydlarda sarlavha bir xil shrift va rangda. Bu qaysi qoida?", ["Takrorlash", "Kontrast", "Yaqinlik", "Tekislash"], 0),
    q("Canva'da tayyor dizayn namunalari qayerda?", ["Templates", "Uploads", "Share", "Text"], 0),
    q("Rasm va uning izohi yonma-yon turibdi. Bu qaysi qoida?", ["Yaqinlik", "Kontrast", "Takrorlash", "Tekislash"], 0),
  ],
  "m1-12-prompt-jang": [
    q("Prompt-jangda ustoz rasmini AI'ga yuklash mumkinmi?", ["Ha", "Yo'q, bu taqiqlangan", "Faqat oxirgi raundda", "Faqat ustoz ko'rmasa"], 1),
    q("Ustoz rasmini ko'rgach, yozishdan oldin nima qilish kerak?", ["Darhol bitta so'z yozish", "30 soniya diqqat bilan qarab, obyekt, muhit, uslub va kayfiyatni aniqlash", "Rasmni AI'ga yuklash", "Raunddan chiqish"], 1),
    q("O'xshashlik bali necha balldan baholanadi?", ["0–5", "0–100", "1–2", "Baholanmaydi"], 0),
    q("Rasmning yorug'ligi va rakursi promptga yozilishi kerakmi?", ["Yo'q, bu ortiqcha", "Ha — natija ustoz rasmiga ko'proq o'xshaydi", "Faqat matn raundida", "Faqat ingliz tilida"], 1),
    q("3-urinishda topgan o'yinchi qancha bonus oladi?", ["+3", "+2", "+1", "0"], 2),
  ],

  // ───────────── 2-oy ─────────────
  "m2-01-frontend": [
    q("Saytdagi tugma va ranglar — bu…", ["Frontend", "Backend", "Server", "Ma'lumotlar bazasi"], 0),
    q("Login paytida parolingni tekshiradigan qism qayerda ishlaydi?", ["Frontendda — ekranda", "Backendda — serverda", "Monitorda", "Klaviaturada"], 1),
    q("Veb-sahifa qanday faylda keladi?", [".html", ".mp3", ".exe", ".jpg"], 0),
    q("Restoran o'xshatmasida frontend nima?", ["Oshxona", "Zal va ofitsiant", "Ombor", "Yetkazib beruvchi"], 1),
    q("Brauzerga misol qaysi?", ["Chrome", "Word", "Excel", "Paint"], 0),
  ],
  "m2-02-taglar": [
    q("Paragraf qaysi teg bilan yoziladi?", ["<p>", "<h1>", "<li>", "<img>"], 0),
    q("Sahifaning ko'rinadigan barcha tarkibi qaysi teg ichida turadi?", ["<head>", "<body>", "<title>", "<meta>"], 1),
    q("Yopiluvchi teg qanday yoziladi?", ["<p>", "</p>", "<p/>", "(p)"], 1),
    q(".mp3 kengaytmali fayl nima?", ["Rasm", "Musiqa / ovoz", "Veb-sahifa", "Matn hujjati"], 1),
  ],
  "m2-03-royxatlar": [
    q("Retsept qadamlari (1, 2, 3) uchun qaysi teg?", ["<ul>", "<ol>", "<table>", "<a>"], 1),
    q("Bo'lim sarlavhasi (bob ichidagi) uchun qaysi teg mos?", ["<h1>", "<h3>", "<p>", "<li>"], 1),
    q("<ul> ichida nima bo'ladi?", ["<li> bandlari", "<td> kataklari", "<img> rasmlari", "Hech narsa"], 0),
    q("Ko'zi ojizlar dasturi sahifani nima orqali tushunadi?", ["Ranglar orqali", "Sarlavha va ro'yxatlar orqali", "Shrift o'lchami orqali", "Animatsiyalar orqali"], 1),
  ],
  "m2-04-havola-iframe": [
    q("href=\"aloqa.html\" — bu qanday havola?", ["Ichki — o'z saytingdagi sahifaga", "Tashqi — boshqa saytga", "Rasm", "Xato"], 0),
    q("YouTube videosini sahifaga joylash kodini qayerdan olasan?", ["«Ulashish → O'rnatish (Embed)» tugmasidan", "Videoni yuklab olib", "Ctrl+P bilan", "Hech qayerdan"], 0),
    q("iframe qaysi atribut bilan nimani ko'rsatishni biladi?", ["src", "alt", "href", "lang"], 0),
    q("Havola qaysi teg bilan yoziladi?", ["<a>", "<p>", "<h1>", "<li>"], 0),
    q("Google xaritani sahifaga joylash uchun nima ishlatiladi?", ["<iframe>", "<ol>", "<table>", "<h2>"], 0),
  ],
  "m2-05-img": [
    q("<img> tegi yopiladimi (</img>)?", ["Ha, har doim", "Yo'q — u yopilmaydigan teg", "Faqat rasm katta bo'lsa", "Faqat alt bo'lsa"], 1),
    q("Internet sekin bo'lib rasm ochilmasa, o'rnida nima ko'rinadi?", ["src manzili", "alt matni", "Hech narsa", "Sahifa nomi"], 1),
    q("src=\"rasmlar/mushuk.png\" — rasm qayerdan olinmoqda?", ["Internetdan", "O'z papkangdagi «rasmlar» ichidan", "Telefoningdan", "YouTube'dan"], 1),
    q("Qaysi alt yaxshiroq?", ["alt=\"rasm\"", "alt=\"Qizil sharf taqqan mushuk derazada o'tiribdi\"", "alt=\"123\"", "alt=\"\""], 1, "alt rasmni ko'rmagan odamga aniq tushuntirsin."),
    q("Rasmning o'zini emas, uning tavsifini qaysi atribut beradi?", ["src", "alt", "href", "title"], 1),
  ],
  "m2-06-table": [
    q("Jadvalning oddiy katagi qaysi teg?", ["<td>", "<tr>", "<th>", "<table>"], 0),
    q("Sahifani ikki ustunga bo'lish uchun jadval ishlatish to'g'rimi?", ["Ha, eng yaxshi usul", "Yo'q — bu eski usul, buning uchun CSS bor", "Faqat telefonda", "Faqat rasmlar uchun"], 1),
    q("Qaysi ma'lumot jadvalga mos?", ["Dars jadvali", "Bitta she'r", "Sahifa sarlavhasi", "Bitta rasm"], 0),
    q("3 qator va 2 ustunli jadvalda nechta <tr> bo'ladi?", ["2", "3", "6", "1"], 1, "<tr> — qator. 3 qator = 3 ta <tr>."),
    q("Butun jadval qaysi teg ichida yoziladi?", ["<table>", "<tr>", "<td>", "<ul>"], 0),
  ],
  "m2-07-ai-yordamchi": [
    q("Rasmni yuklab, «bu rasmda nima bor?» deb so'radik. Bu qaysi tur?", ["Matn → rasm", "Rasm → matn", "Matn → ovoz", "Ovoz → video"], 1),
    q("«Eskirgan bilim» nima degani?", ["AI o'qitilgandan keyingi yangiliklarni bilmasligi mumkin", "AI juda sekin ishlaydi", "AI faqat eski tilni biladi", "AI kompyuterni eskirtiradi"], 0),
    q("AI vositasini tanlashda «maxfiylik» savoli nimani so'raydi?", ["Vosita qancha turadi", "Ma'lumotlarim qayerga ketadi va kim ko'radi", "Vosita chiroylimi", "Vosita qaysi rangda"], 1),
    q("Bir savolni ikki marta so'rasang, AI har xil javob berishi mumkinmi?", ["Yo'q, hech qachon", "Ha — bu AI'ning xususiyati", "Faqat internet bo'lmasa", "Faqat rasm so'rasang"], 1),
    q("Internet uzilsa, ChatGPT kabi onlayn AI ishlaydimi?", ["Ha, har doim", "Yo'q — u serverga bog'liq", "Faqat telefonda", "Faqat kechasi"], 1),
  ],
  "m2-08-internet-qoidalari": [
    q("Qaysi biri shaxsiy ma'lumot?", ["Sevimli rang", "Uy manzili va telefon raqami", "Sevimli multfilm", "Ob-havo"], 1),
    q("Internetdan topilgan musiqani o'z videongga qo'shish uchun nima kerak?", ["Hech narsa", "Muallif ruxsati yoki erkin litsenziya", "Faqat nomini o'zgartirish", "Musiqani tezlashtirish"], 1),
    q("Maktabing nomi, sinfing va rasmingni birga ochiq joyga qo'yish xavflimi?", ["Yo'q", "Ha — birgalikda ular seni topishga yordam beradi", "Faqat yozda", "Faqat kechasi"], 1),
    q("Internetga bir marta chiqqan ma'lumotni to'liq o'chirib bo'ladimi?", ["Ha, osonlikcha", "Yo'q — kimdir saqlab qolgan bo'lishi mumkin", "Faqat dushanba kuni", "Ha, parolni almashtirsang"], 1),
    q("AI yozgan inshoni «o'zim yozdim» deb topshirish…", ["To'g'ri", "Halol emas — AI ishlatganingni ochiq yozish kerak", "Majburiy", "Faqat ingliz tilida mumkin"], 1),
  ],
  "m2-09-algoritm": [
    q("Kompyuter nima qiladi?", ["Nima demoqchi bo'lganingni taxmin qiladi", "Aynan nima desang, o'shani qiladi", "O'zi xohlaganini qiladi", "Hech narsa qilmaydi"], 1),
    q("Qaysi biri algoritm EMAS?", ["Osh retsepti", "Navigatordagi yo'l ko'rsatmasi", "«Yaxshi bo'l» degan tilak", "Kiyim yuvish qadamlari"], 2, "Tilakda aniq, tartibli qadamlar yo'q."),
    q("Algoritmning oxiri bo'lishi shartmi?", ["Yo'q", "Ha — u natijaga olib borib, tugashi kerak", "Faqat uzun bo'lsa", "Faqat matematikada"], 1),
    q("«Eshikni och → xonaga kir → chiroqni yoq» qadamlarini almashtirib yuborsak nima bo'ladi?", ["Hech narsa o'zgarmaydi", "Natija buzilishi mumkin — tartib muhim", "Tezroq bo'ladi", "Algoritm yaxshilanadi"], 1),
    q("Dasturchi kim?", ["Faqat tez yozadigan odam", "Algoritm o'ylab, kompyuterga tushuntiradigan odam", "Kompyuter sotuvchi", "Faqat o'yin o'ynaydigan odam"], 1),
  ],
  "m2-10-dekompozitsiya": [
    q("«Tug'ilgan kun bayrami» ni bo'laklasak, qaysi biri uning qismi?", ["Mehmonlarni taklif qilish", "Matematikadan uy vazifasi", "Avtobus jadvali", "Ob-havo prognozi"], 0),
    q("«Bu qismni bir kishi bir kunda qila oladimi?» — javob YO'Q bo'lsa nima qilinadi?", ["Qism tashlab yuboriladi", "Yana kichikroq qismlarga bo'linadi", "AI'ga to'liq beriladi", "Ish to'xtatiladi"], 1),
    q("Qaysi ish faqat inson ishi bo'lib qoladi?", ["Plakat uchun g'oyalar ro'yxati", "Sahnada qo'shiq aytish", "E'lon matnining qoralamasi", "Rasm variantlari"], 1),
    q("Nega qismlar orasidagi bog'liqlikni bilish kerak?", ["Qaysi ish avval, qaysi keyin bajarilishini bilish uchun", "Bu kerak emas", "Ishni uzaytirish uchun", "Hammasini birdan qilish uchun"], 0),
    q("Dasturchilar katta dasturni qanday yozadi?", ["Bir kunda, bitta faylda", "Kichik qismlarga bo'lib, har birini alohida", "Tasodifiy", "Faqat AI yordamida, o'ylamasdan"], 1),
  ],
  "m2-11-blok-sxema": [
    q("«Choyni stakanga quy» qadami qaysi shaklda chiziladi?", ["Oval", "To'rtburchak", "Romb", "Doira"], 1),
    q("«Uy vazifasi tayyormi?» savoli qaysi shaklda?", ["Romb", "Oval", "To'rtburchak", "Strelka"], 0),
    q("Blok-sxema nimadan boshlanadi?", ["Rombdan", "«Boshlash» ovalidan", "Strelkadan", "To'rtburchakdan"], 1),
    q("Rombdan chiqadigan strelkalarga nima yoziladi?", ["HA va YO'Q", "1 va 2", "Boshlash va tugash", "Hech narsa"], 0),
    q("Blok-sxema nima uchun kerak?", ["Algoritmni ko'z bilan ko'rib, xatosini oson topish uchun", "Rasm chizishni o'rganish uchun", "Kompyuterni bezash uchun", "Matnni chiroyli qilish uchun"], 0),
  ],

  // ───────────── 3-oy ─────────────
  "m3-01-ozgaruvchilar": [
    q("let ism = \"Ali\"; — o'zgaruvchining qiymati nima?", ["let", "ism", "Ali", "="], 2),
    q("Qaysi qiymat son (number)?", ["\"12\"", "12", "true", "\"o'n ikki\""], 1),
    q("true va false qaysi turdagi qiymatlar?", ["Matn", "Son", "Mantiqiy (boolean)", "Rasm"], 2),
    q("ochko o'zgaruvchisi 3 edi, keyin ochko = ochko + 2 bajarildi. Endi ochko nechchi?", ["3", "2", "5", "32"], 2),
  ],
  "m3-02-shartlar": [
    q("Shart qanday savol bo'ladi?", ["Javobi HA yoki YO'Q bo'lgan savol", "Javobi uzun insho", "Javobi har doim son", "Javobi yo'q savol"], 0),
    q("Ball 90 (≥86 → 5, ≥71 → 4, ≥56 → 3, aks holda 2). Qaysi baho?", ["5", "4", "3", "2"], 0),
    q("if (yosh >= 18) { «ovoz bera oladi» } else { «hali erta» }. Yosh 15 bo'lsa?", ["«ovoz bera oladi»", "«hali erta»", "Ikkalasi ham", "Hech narsa"], 1),
    q("Kodda «aks holda» qaysi so'z bilan yoziladi?", ["if", "else", "for", "let"], 1),
  ],
  "m3-03-mantiq": [
    q("true && true = ?", ["true", "false", "0", "Xato"], 0),
    q("!true = ?", ["true", "false", "1", "Xato"], 1, "EMAS (!) qiymatni teskarisiga aylantiradi."),
    q("«Qor yog'yapti YOKI yomg'ir yog'yapti — soyabon ol». Qor ham, yomg'ir ham yo'q. Soyabon olasanmi?", ["Ha", "Yo'q", "Faqat ertalab", "Bilib bo'lmaydi"], 1),
  ],
  "m3-04-sikllar": [
    q("Uchburchak chizish uchun «oldinga 5, o'ngga 120°» necha marta takrorlanadi?", ["3", "4", "6", "120"], 0),
    q("Soni oldindan ma'lum takrorlash kodda qaysi so'z bilan yoziladi?", ["for", "while", "if", "else"], 0),
    q("«Parol to'g'ri bo'lguncha qayta so'ra» — qaysi sikl mos?", ["for (10 marta)", "while (shartga qarab)", "Sikl kerak emas", "if"], 1),
    q("Siklning har aylanishida chiqish yo'li bo'lmasa nima bo'ladi?", ["Dastur tezlashadi", "Cheksiz sikl — dastur qotib qoladi", "Dastur o'zi to'xtaydi", "Hech narsa"], 1),
  ],
  "m3-05-induksiya-deduksiya": [
    q("1, 3, 5, 7, … — keyingi son?", ["8", "9", "10", "11"], 1, "Har safar 2 qo'shiladi — bu induksiya: misollardan qoida topdik."),
    q("«Barcha mushuklar miyovlaydi. Zuko — mushuk. Demak, Zuko miyovlaydi.» Bu qaysi fikrlash?", ["Induksiya", "Deduksiya", "Hallutsinatsiya", "Dekompozitsiya"], 1),
    q("«Men ko'rgan 5 ta oqqush oq — demak, hamma oqqushlar oq». Bu xulosa xato bo'lishi mumkinmi?", ["Yo'q, aniq to'g'ri", "Ha — qora oqqush uchrasa, qoida buziladi", "Bu deduksiya, xato bo'lmaydi", "Oqqushlar bo'lmaydi"], 1),
    q("Nega algoritm va promptda noaniqlik bo'lmasligi kerak?", ["Kompyuter taxmin qilmaydi — noaniq buyruqda adashadi", "Matn uzun bo'lishi uchun", "Bu muhim emas", "AI noaniqlikni yaxshi ko'radi"], 0),
  ],
  "m3-06-funksiyalar": [
    q("qosh(2, 3) funksiyasi ikki sonni qo'shadi. Natija?", ["23", "5", "6", "1"], 1),
    q("choy_damla(\"qora\", 2) — bu yerda parametrlar qaysilar?", ["choy_damla", "\"qora\" va 2", "Faqat 2", "Qavslar"], 1),
    q("Funksiyaning foydasi nima?", ["Bir marta yozib, ko'p marta ishlatish mumkin", "Dastur sekinlashadi", "Kod uzunlashadi", "Hech qanday foydasi yo'q"], 0),
    q("=AVERAGE(C1:C5) — bu Excel'da nima?", ["Funksiya", "Rasm", "Sikl", "O'zgaruvchi nomi"], 0),
  ],
  "m3-07-debugging": [
    q("Kvadrat o'rniga uchburchak chiqdi (sikl 3 marta aylandi). Bu qanday xato?", ["Sikl xatosi", "Tartib xatosi", "Internet xatosi", "Shrift xatosi"], 0),
    q("Xatoni topgach va tuzatgach, nima qilish kerak?", ["Dasturni o'chirib qo'yish", "Qayta sinab, ishlashini tekshirish", "Hech narsa", "Kodni yashirish"], 1),
    q("Ball 86 bo'lganda 5 chiqishi kerak edi, lekin 4 chiqdi. Shartda «> 86» yozilgan. Xato nimada?", ["«>» o'rniga «>=» kerak edi", "86 noto'g'ri son", "else yo'q", "Sikl yo'q"], 0),
    q("«Choyni quy → suvni qaynat» — qanday xato?", ["Tartib xatosi", "Sikl xatosi", "Shart xatosi", "Xato yo'q"], 0),
    q("Debugging nima?", ["Dasturdagi xatoni topish va tuzatish", "Yangi kompyuter sotib olish", "Dasturni o'chirish", "Kod yozishni to'xtatish"], 0),
  ],
  "m3-08-mini-loyiha": [
    q("O'ylangan son 70. Sen 50 deding. Kompyuter nima deydi?", ["«Kattaroq»", "«Kichikroq»", "«Topding!»", "Hech narsa"], 0),
    q("O'yinda «topguncha taxmin qilishni takrorlash» qaysi tushuncha?", ["Sikl", "O'zgaruvchi", "Rasm", "Atribut"], 0),
    q("Urinishlar sonini saqlash uchun nima kerak?", ["O'zgaruvchi", "Romb", "Rasm", "Havola"], 0),
    q("Test jadvalida qaysi ustunlar bo'ladi?", ["Taxmin | Kutganim | Olganim | ✅/❌", "Ism | Familiya", "Rang | Shrift", "Sana | Ob-havo"], 0),
    q("Kompyuter «kattaroq» yoki «kichikroq» deb tanlashi qaysi tushuncha?", ["Shart (if)", "Sikl", "Funksiya nomi", "Ro'yxat"], 0),
  ],
  "m3-09-oy-testi": [
    q("!false = ?", ["true", "false", "0", "Xato"], 0),
    q("«5» + «5» matn sifatida qo'shilsa nima chiqadi?", ["10", "«55»", "0", "Xato"], 1, "Matnlar qo'shilganda yonma-yon yopishadi: «5» + «5» = «55»."),
  ],
};
