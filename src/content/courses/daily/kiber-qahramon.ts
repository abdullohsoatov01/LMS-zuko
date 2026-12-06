import type { Course } from "../../types";
import { order, q, sort, text } from "./helpers";

/** «Kiber qahramon» — internet safety, self-study, one lesson a day. */
export const cyberHero: Course = {
  id: "kiber-qahramon",
  title: "Kiber qahramon",
  emoji: "🛡️",
  description: "Fishing, firibgarlar, viruslar va kiberbullingdan himoya.",
  gradient: "from-emerald-500 to-teal-600",
  badge: { name: "Kiber qahramon", emoji: "🦸" },
  daily: true,
  lessons: [
    {
      id: "c01-fishing",
      title: "Fishing: qarmoqqa ilinma",
      emoji: "🎣",
      description: "1-kun. Soxta xat va saytlarni qanday tanish mumkin",
      steps: [
        text("🎣", "Firibgarning qarmog'i", `**Fishing** — firibgar o'zini bank, do'kon yoki do'st qilib ko'rsatib, parol, kod yoki karta raqamini «ovlaydi».

**Belgilari:**
- **Shoshiltirish:** «1 soat ichida kirmasangiz, hisobingiz o'chadi!»
- **Juda zo'r sovg'a:** «Siz iPhone yutdingiz!»
- **G'alati manzil:** \`telegrarn.org\`, \`click-uz.top\`, \`g00gle.com\`.
- **Parol, SMS kod yoki karta** so'raydi.

> Qoida: havolani bosma — saytga **o'zing** yozib kir yoki rasmiy ilovadan tekshir.`),
        q("Fishing nima?", ["Baliq ovlash o'yini", "Aldab parol yoki kod «ovlash»", "Kompyuterni tozalash", "Antivirus"], 1),
        sort("Ishonchlimi yoki shubhali?", [["ok", "Ishonchli", "✅"], ["bad", "Shubhali", "🚩"]], [["https://telegram.org", "ok"], ["telegrarn.org", "bad"], ["g00gle.com", "bad"], ["https://my.gov.uz", "ok"], ["click-uz-bonus.top", "bad"]]),
        q("«Tabriklaymiz! Siz iPhone yutdingiz, kartangiz raqamini yuboring» — bu…", ["Haqiqiy sovg'a", "Fishing", "Bank xabari", "Ustozning xati"], 1),
        q("Xatda «1 soat ichida kirmasangiz, hisob o'chadi» deyilgan. Bu nima belgisi?", ["Shoshiltirish — fishing belgisi", "Yaxshi xizmat", "Yangilanish", "Hech narsa"], 0),
        q("Shubhali xatdagi havolani bosish o'rniga nima qilasan?", ["Baribir bosaman", "Saytga o'zim manzil yozib kiraman yoki kattalardan so'rayman", "Do'stlarimga yuboraman", "Parolimni yozib javob beraman"], 1),
        q("Qaysi ma'lumotni hech qachon xat orqali yubormaysan?", ["Sevimli rangingni", "SMS kod va parolni", "Sevimli kitobingni", "Ob-havoni"], 1),
        q("Do'stingning profilidan «tezda 50 ming qarz ber» degan xabar keldi. To'g'ri yo'l?", ["Darhol pul yuboraman", "Do'stimga boshqa yo'l bilan (qo'ng'iroq) qilib tekshiraman", "Kartamni yuboraman", "Javob bermasdan pul yuboraman"], 1, "Profil buzilgan bo'lishi mumkin — boshqa kanal orqali tekshir."),
        q("Fishingga ilinib qolsang, birinchi nima qilasan?", ["Hech kimga aytmayman", "Parolni darhol almashtiraman va kattalarga aytaman", "Kompyuterni sotaman", "Kutib turaman"], 1),
      ],
    },
    {
      id: "c02-parol-menejer",
      title: "Parollar qal'asi",
      emoji: "🏰",
      description: "2-kun. Parol menejeri, 2FA va parol gigiyenasi",
      steps: [
        text("🏰", "Har bir eshikka o'z kaliti", `- **Har bir muhim hisobga alohida parol.** Bittasi o'g'irlansa, qolganlari xavfsiz qoladi.
- **Parol menejeri** (Google parollar, Bitwarden) — parollarni seyfda saqlaydi. Sen faqat **bitta asosiy parolni** eslab qolasan.
- **2FA** — ikkinchi qulf: SMS kod yoki ilova (Google Authenticator).
- Parolni **hech kimga** aytma — hatto eng yaqin do'stingga ham. Ota-onang bilan birga saqlash mumkin.
- Parolni qog'ozga yozib, monitorga yopishtirma! 📝❌`),
        q("Nega har bir hisobga alohida parol kerak?", ["Eslab qolish oson bo'lishi uchun", "Bittasi o'g'irlansa, boshqalari xavfsiz qolishi uchun", "Bu talab emas", "Internet tezlashishi uchun"], 1),
        q("Parol menejeri nima?", ["Parollarni xavfsiz saqlaydigan «seyf» dastur", "Parolni o'g'irlaydigan virus", "Klaviatura", "Wi-Fi"], 0),
        q("Parolingni eng yaqin do'stingga aytish…", ["Mumkin", "Mumkin emas", "Faqat tug'ilgan kunida", "Faqat maktabda"], 1),
        sort("Yaxshi odatmi yoki yomon?", [["ok", "Yaxshi", "👍"], ["bad", "Yomon", "👎"]], [["2FA ni yoqish", "ok"], ["Parol menejeridan foydalanish", "ok"], ["Hamma joyda bitta parol", "bad"], ["Parolni monitorga yopishtirish", "bad"], ["Parolni do'stga aytish", "bad"]]),
        q("2FA uchun qaysi ilova ishlatiladi?", ["Google Authenticator", "Paint", "Calculator", "Kamera"], 0),
        q("Saytdan «parolingiz boshqa joyda oshkor bo'ldi» degan xabar keldi (rasmiy ilovada). Nima qilasan?", ["E'tibor bermayman", "Parolni darhol almashtiraman", "Hisobni sotaman", "Parolni hammaga aytaman"], 1),
        q("Qaysi parol eng kuchli?", ["qwerty123", "Mushuk-Bulut-Tarvuz-42!", "12345678", "ali2012"], 1),
        q("Begona kompyuterda hisobingga kirding. Ketishdan oldin nima qilasan?", ["Hech narsa", "Hisobdan chiqaman (Log out)", "Parolni ekranda qoldiraman", "Brauzerga parolni saqlataman"], 1),
      ],
    },
    {
      id: "c03-viruslar",
      title: "Viruslar va zararli dasturlar",
      emoji: "🦠",
      description: "3-kun. Virus, troyan, antivirus va xavfsiz yuklash",
      steps: [
        text("🦠", "Raqamli kasalliklar", `- **Virus** — o'zini ko'paytirib, fayllarni buzadigan dastur.
- **Troyan** — foydali dastur qiyofasidagi zararli dastur («tekin o'yin», «chit»).
- **Ransomware (to'lov talab qiluvchi)** — fayllarni qulflab, pul so'raydi.
- **Josus dastur (spyware)** — sezdirmay kuzatadi.

**Himoya:**
- **Antivirus** (Windows Defender) yoqilgan bo'lsin.
- Dasturni faqat rasmiy joydan yukla. «Chit», «crack», «tekin Robux» — eng ko'p virus manbai.
- Noma'lum fleshka va \`.exe\` fayllarni ochma.`),
        q("Troyan nima?", ["Foydali dastur qiyofasidagi zararli dastur", "Antivirus", "Klaviatura", "Brauzer"], 0),
        q("«Tekin Robux generatori» yuklasang, nima bo'lishi mumkin?", ["Tekin Robux olaman", "Kompyuterga virus yoki troyan tushishi mumkin", "Kompyuter tezlashadi", "Hech narsa"], 1),
        q("Fayllarni qulflab, pul talab qiladigan dastur nima deyiladi?", ["Ransomware", "Brauzer", "Bulut", "Paint"], 0),
        q("Windows'dagi bepul antivirus qaysi?", ["Windows Defender", "Word", "Excel", "Edge"], 0),
        sort("Xavfsizmi yoki xavfli?", [["ok", "Xavfsiz", "✅"], ["bad", "Xavfli", "☠️"]], [["Rasmiy do'kondan o'yin o'rnatish", "ok"], ["Antivirusni yoqiq saqlash", "ok"], ["Ko'chada topilgan fleshkani ochish", "bad"], ["O'yin uchun «chit» yuklash", "bad"], ["Noma'lum xatdagi .exe faylni ochish", "bad"]]),
        q("Josus dastur (spyware) nima qiladi?", ["Sezdirmasdan kuzatadi va ma'lumot o'g'irlaydi", "Rasm chizadi", "Kompyuterni tozalaydi", "Musiqa qo'yadi"], 0),
        q("Kompyuter g'alati ishlay boshladi, o'zi reklama ochyapti. Nima qilasan?", ["E'tibor bermayman", "Internetni uzib, antivirus bilan tekshiraman va kattalarga aytaman", "Yana dastur yuklayman", "Parollarimni reklamaga yozaman"], 1),
        q("Eng ko'p virus qayerdan keladi?", ["Rasmiy do'konlardan", "«Crack», «chit» va noma'lum fayllardan", "Darsliklardan", "Kalkulyatordan"], 1),
      ],
    },
    {
      id: "c04-ijtimoiy-tarmoq",
      title: "Ijtimoiy tarmoqda aqlli bo'l",
      emoji: "📱",
      description: "4-kun. Maxfiylik sozlamalari, nimani joylash mumkin",
      steps: [
        text("📱", "Ko'rinmas tomoshabinlar", `- Joylagan narsangni **sen o'ylagandan ko'p odam** ko'radi va saqlab qolishi mumkin.
- **Maxfiylik sozlamalari:** profilni yopiq qil, telefon raqamingni yashir, joylashuvni (geolokatsiya) o'chir.
- **Joylamaslik kerak:** uy manzili, maktab + sinf, «hozir uyda hech kim yo'q», chipta va hujjat rasmi.
- **Notanish odam** do'stlik so'rasa — tasdiqlama. Internetdagi «13 yoshli qiz» aslida kim ekanini bilmaysan.
- **Bobo-buvi qoidasi:** «Buni bobom ko'rsa, uyalmaymanmi?» — uyalsang, joylama.`),
        q("Profilni kimlar ko'rishi uchun qaysi sozlama yaxshiroq?", ["Hammaga ochiq", "Yopiq — faqat tanishlar ko'radi", "Sozlama muhim emas", "Faqat notanishlar"], 1),
        sort("Joylash mumkinmi?", [["ok", "Mumkin", "👍"], ["bad", "Joylama", "🚫"]], [["Chizgan rasming", "ok"], ["Sport musobaqasidagi g'alaba (manzilsiz)", "ok"], ["Uy manzilingiz", "bad"], ["«Ota-onam ketdi, uyda yolg'izman»", "bad"], ["Pasport rasmi", "bad"]]),
        q("Notanish odam do'stlik so'rov yubordi. Nima qilasan?", ["Darhol qabul qilaman", "Qabul qilmayman", "Unga manzilimni yozaman", "Rasmimni yuboraman"], 1),
        q("Geolokatsiya nima?", ["Qayerda turganingni ko'rsatadigan joylashuv ma'lumoti", "Rasm filtri", "Musiqa", "Parol"], 0),
        q("«Bobo-buvi qoidasi» nima?", ["Bobo ko'rsa uyaladigan narsani joylamaslik", "Faqat bobolarga yozish", "Kechasi joylash", "Hamma narsani joylash"], 0),
        q("Internetdagi «tengdoshing» uchrashishni taklif qildi. To'g'ri yo'l?", ["Yolg'iz boraman", "Bormayman va ota-onamga aytaman", "Manzilimni beraman", "Hech kimga aytmayman"], 1),
        q("O'chirilgan post butunlay yo'qoladimi?", ["Ha, har doim", "Yo'q — kimdir skrinshot qilgan bo'lishi mumkin", "Faqat dushanba kuni", "Ha, 1 soatdan keyin"], 1),
        q("Rasmga maktab formasi va maktab raqami tushib qoldi. Bu nima uchun xavfli?", ["Hech qanday xavfi yo'q", "Begona odam seni qayerda topishni bilib oladi", "Rasm chiroyli chiqmaydi", "Telefon sekinlashadi"], 1),
      ],
    },
    {
      id: "c05-kiberbulling",
      title: "Kiberbullingga qarshi",
      emoji: "🤝",
      description: "5-kun. Internetda xafa qilish va unga qarshi turish",
      steps: [
        text("🤝", "Mehribon bo'l — ekran ortida ham odam bor", `**Kiberbulling** — internetda ataylab, qayta-qayta xafa qilish: haqoratli izoh, kulgili rasmni tarqatish, guruhdan haydash, soxta profil.

**Senga qilinsa — STOP qoidasi:**
- **S**ukut — javob qaytarma, janjalga kirishma.
- **T**o'xtat — bloklash va shikoyat qilish (Report).
- **O**'zingni saqla — skrinshot qilib dalil saqla.
- **P**ast emas — kattalarga ayt: ota-ona, ustoz.

**Guvoh bo'lsang:** kulma, tarqatma, jabrlanuvchini qo'llab-quvvatla va kattalarga ayt.`),
        q("Kiberbulling nima?", ["Internetda ataylab, qayta-qayta xafa qilish", "Onlayn o'yin", "Parol turi", "Brauzer"], 0),
        order("STOP qoidasi bo'yicha harakatlarni tartibla", ["Javob qaytarmaslik", "Bloklash va shikoyat qilish", "Skrinshot bilan dalil saqlash", "Kattalarga aytish"]),
        q("Kimdir guruhda sinfdoshingning kulgili rasmini tarqatdi. Sen nima qilasan?", ["Kulib, yana tarqataman", "Tarqatmayman, sinfdoshimni qo'llab-quvvatlayman va kattalarga aytaman", "Indamay ko'proq odamga yuboraman", "Rasmga izoh yozaman"], 1),
        q("Nega haqoratli xabarni o'chirishdan oldin skrinshot qilish kerak?", ["Dalil sifatida kattalarga ko'rsatish uchun", "Do'stlarga tarqatish uchun", "Kerak emas", "Profilga qo'yish uchun"], 0),
        q("Bulliga javoban sen ham haqorat yozsang nima bo'ladi?", ["Muammo hal bo'ladi", "Janjal kattalashadi", "Bulli kechirim so'raydi", "Hech narsa"], 1),
        sort("Bu kiberbullingmi?", [["yes", "Ha, bulling", "😠"], ["no", "Yo'q", "🙂"]], [["Birovning ustidan kuladigan soxta profil ochish", "yes"], ["Ataylab guruhdan haydab, masxara qilish", "yes"], ["Do'stingga tug'ilgan kun tabrigi", "no"], ["Darsdagi savol bo'yicha muhokama", "no"]]),
        q("Kiberbulling haqida kimga aytish mumkin?", ["Hech kimga", "Ota-ona yoki ustozga", "Faqat bulliga", "Notanish odamga"], 1),
        q("Ekran ortidagi odam haqida nimani eslash kerak?", ["U robot", "U ham his-tuyg'usi bor odam", "U hech narsa sezmaydi", "U albatta yomon"], 1),
      ],
    },
    {
      id: "c06-firibgar-qongiroq",
      title: "Telefon firibgarlari",
      emoji: "📞",
      description: "6-kun. Soxta qo'ng'iroq, SMS kod va «bankdan» xabarlar",
      steps: [
        text("📞", "«Assalomu alaykum, bankdan bezovta qilyapmiz…»", `**Firibgarlar nimani so'raydi:** SMS kod, karta raqami va orqasidagi 3 ta raqam (CVV), parol, «ilovani o'rnating» (masofadan boshqarish).

**Haqiqat:**
- Bank **hech qachon** SMS kod yoki CVV so'ramaydi.
- «Qarindoshing muammoda, tezda pul yubor» — avval qarindoshingga **o'zing** qo'ng'iroq qil.
- AI bilan **ovozni soxtalashtirish** mumkin — tanish ovoz ham aldashi mumkin.
- Shubha bo'lsa — go'shakni qo'y va **kartaning orqasidagi rasmiy raqamga** o'zing qo'ng'iroq qil.

> Buvi-bobolaringga ham shu qoidalarni o'rgat — ular eng ko'p aldanadi.`),
        q("Bank xodimi qo'ng'iroq qilib SMS kodni so'radi. Bu…", ["Oddiy holat", "Firibgar — bank kod so'ramaydi", "Yangi qoida", "Bonus"], 1),
        q("CVV nima?", ["Kartaning orqasidagi 3 xonali maxfiy raqam", "Bank nomi", "Telefon modeli", "Wi-Fi paroli"], 0),
        q("«Nevarangiz avariyaga tushdi, tezda pul yuboring» deb qo'ng'iroq qilishdi. To'g'ri yo'l?", ["Darhol pul yuborish", "Go'shakni qo'yib, nevaraga o'zing qo'ng'iroq qilish", "Karta raqamini aytish", "Kodni aytish"], 1),
        q("Nega tanish ovoz ham aldashi mumkin?", ["AI ovozni soxtalashtira oladi", "Telefon buziladi", "Bu mumkin emas", "Ovoz har doim haqiqiy"], 0),
        q("Firibgar «bu ilovani o'rnating, yordam beramiz» dedi. Nima bo'lishi mumkin?", ["Telefoningni masofadan boshqarib, pulni o'g'irlaydi", "Telefon tezlashadi", "Bonus beriladi", "Hech narsa"], 0),
        sort("Bank so'rashi mumkinmi?", [["ok", "So'rashi mumkin", "🏦"], ["bad", "Hech qachon so'ramaydi", "🚫"]], [["Ismingni tasdiqlash", "ok"], ["SMS kod", "bad"], ["CVV raqami", "bad"], ["Karta paroli (PIN)", "bad"]]),
        q("Shubhali qo'ng'iroqdan keyin bankka qaysi raqam bilan qo'ng'iroq qilasan?", ["Firibgar bergan raqam", "Kartaning orqasidagi rasmiy raqam", "Tasodifiy raqam", "Do'stning raqami"], 1),
        q("Kimga bu qoidalarni o'rgatish ayniqsa muhim?", ["Buvi-bobolarga", "Mushukka", "Hech kimga", "Faqat bankka"], 0),
      ],
    },
    {
      id: "c07-raqamli-iz",
      title: "Raqamli iz va obro'",
      emoji: "👣",
      description: "7-kun. Internetdagi izing kelajagingga ta'sir qiladi",
      steps: [
        text("👣", "Internet hamma narsani eslaydi", `- **Raqamli iz** — internetda qoldirgan hamma narsang: postlar, izohlar, like'lar, qidiruvlar, rasmlar.
- **Faol iz** — o'zing joylagan narsalar. **Passiv iz** — saytlar sezdirmay yig'adigan ma'lumot (cookie, joylashuv).
- Universitetlar va ish beruvchilar ham internetdan izlaydi.
- **Yaxshi iz qoldir:** loyihalaring, chizganlaring, yutuqlaring, mehribon izohlar.
- Ism-familiyangni Google'da qidirib ko'r — nima chiqyapti?`),
        q("Raqamli iz nima?", ["Internetda qoldirgan barcha ma'lumoting", "Oyoq izi", "Kompyuter rangi", "Wi-Fi nomi"], 0),
        sort("Faol izmi yoki passiv?", [["act", "Faol (o'zim joyladim)", "✍️"], ["pas", "Passiv (sezdirmay yig'ildi)", "🕵️"]], [["Instagram'ga post", "act"], ["YouTube'ga izoh", "act"], ["Sayt yozib olgan cookie", "pas"], ["Ilova yig'gan joylashuv", "pas"]]),
        q("Kim internetdagi izingni ko'rishi mumkin?", ["Faqat do'stlaring", "Universitet va kelajakdagi ish beruvchilar ham", "Hech kim", "Faqat sen"], 1),
        q("Qaysi biri yaxshi raqamli iz?", ["Birovni masxara qilgan izoh", "Olimpiada g'alabasi va loyihang haqida post", "Haqoratli video", "Soxta yangilik tarqatish"], 1),
        q("Jahl ustida haqoratli izoh yozding, 1 daqiqada o'chirding. Iz qoladimi?", ["Yo'q, aslo", "Qolishi mumkin — kimdir ko'rib, saqlab olgan bo'lishi mumkin", "Faqat telefoningda", "Bu imkonsiz"], 1),
        q("Post joylashdan oldin qaysi savolni berish kerak?", ["«5 yildan keyin buni ko'rsam, uyalmaymanmi?»", "«Like ko'p bo'ladimi?»", "«Qaysi filtr chiroyli?»", "«Soat nechada joylayman?»"], 0),
        q("Cookie nima?", ["Sayt brauzeringda saqlaydigan kichik ma'lumot", "Shirinlik", "Virus turi", "Parol"], 0),
        q("Yaxshi raqamli obro' uchun nima qilish kerak?", ["Hech narsa joylamaslik", "Foydali, mehribon va halol narsalar joylash", "Hammani masxara qilish", "Soxta profil ochish"], 1),
      ],
    },
    {
      id: "c08-yakuniy",
      title: "Yakuniy sinov: kiber qahramon",
      emoji: "🦸",
      description: "8-kun. Butun kurs bo'yicha test",
      steps: [
        text("🦸", "Qahramonlik imtihoni!", `Sen endi bilasan:
- **Fishing** belgilarini: shoshiltirish, g'alati manzil, kod so'rash.
- **Parollar qal'asi:** alohida parol, menejer, 2FA.
- **Viruslar**dan himoya: rasmiy manba, antivirus.
- **Ijtimoiy tarmoq** maxfiyligi.
- **STOP** qoidasi kiberbullingga qarshi.
- **Telefon firibgarlari**ni tanish.
- **Raqamli iz** va obro'.

Ko'rsat-chi, haqiqiy kiber qahramonmisan! 🛡️`),
        q("Fishing xatining asosiy belgisi qaysi?", ["Shoshiltiradi va kod yoki parol so'raydi", "Ustozdan kelgan uy vazifasi", "Ob-havo ma'lumoti", "Maktab jadvali"], 0),
        q("2FA nima?", ["Ikkinchi qulf — paroldan tashqari kod", "Antivirus", "Brauzer", "Virus"], 0),
        q("«Chit» yuklash nima uchun xavfli?", ["Ichida troyan bo'lishi mumkin", "O'yin qiyinlashadi", "Xavfli emas", "Ekran yorilib ketadi"], 0),
        q("STOP qoidasidagi «P» nima?", ["Pul yuborish", "Kattalarga aytish (Past emas)", "Parol berish", "Post joylash"], 1),
        q("Bank SMS kod so'raydimi?", ["Ha, har doim", "Hech qachon", "Faqat kechasi", "Faqat bayramda"], 1),
        q("Passiv raqamli izga misol?", ["O'zing joylagan rasm", "Sayt sezdirmay yig'gan joylashuv ma'lumoti", "Yozgan izohing", "Bergan like'ing"], 1),
        q("Notanish odam uchrashishni taklif qilsa?", ["Boraman", "Bormayman va ota-onamga aytaman", "Manzilimni beraman", "Rasm yuboraman"], 1),
        sort("Kiber qahramon nima qiladi?", [["hero", "Qahramon qiladi", "🦸"], ["no", "Qilmaydi", "🙅"]], [["Buvisiga firibgarlar haqida o'rgatadi", "hero"], ["Bullingga uchragan do'stini qo'llab-quvvatlaydi", "hero"], ["Hamma joyda bitta parol ishlatadi", "no"], ["Shubhali havolani darhol bosadi", "no"]]),
      ],
    },
  ],
};
