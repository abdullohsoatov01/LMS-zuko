/**
 * Texts for the touch-typing course's practice and speed lessons. All original (proverbs are folk sayings).
 * Apostrophes are plain ' (that's what the keyboard types).
 */

/** Everyday sentences for races and sprints. */
export const SENTENCES = [
  "Men har kuni kompyuterda yozishni mashq qilaman.",
  "Zuko mushugi baliqni juda yaxshi ko'radi.",
  "Bugun darsda sun'iy intellekt haqida gaplashdik.",
  "Ertaga do'stlarim bilan futbol o'ynaymiz.",
  "O'n barmoq bilan yozish juda qulay va tez.",
  "Kitob o'qish bilimni oshiradi, o'yin esa kayfiyatni.",
  "Biz maktabda yangi loyiha ustida ishlayapmiz.",
  "Yaxshi dasturchi xato qilishdan qo'rqmaydi.",
  "Qishda qor yog'adi, yozda esa quyosh charaqlaydi.",
  "Ustozimiz bizga qiziq savollar beradi.",
  "Har bir katta ish kichik qadamdan boshlanadi.",
  "Telefonimni zaryadga qo'yib, uy vazifasini qildim.",
  "Akam menga shaxmat o'ynashni o'rgatdi.",
  "Bozordan olma, anor va uzum olib keldik.",
  "Kompyuter tez ishlashi uchun keraksiz fayllarni o'chiramiz.",
  "Zuko har safar sichqon ko'rsa, sakrab ketadi.",
  "Parolni hech kimga aytma, hatto eng yaqin do'stingga ham.",
  "Bugun havo ochiq, bog'da sayr qilsak bo'ladi.",
  "Men katta bo'lsam, o'yinlar yaratadigan dasturchi bo'laman.",
  "Kecha kechqurun oilam bilan palov yedik.",
  "Internetda o'qigan har bir narsangni tekshirib ko'r.",
  "Sinfimizda eng tez yozadigan o'quvchi bo'lishni xohlayman.",
  "Daryo bo'yida baliq tutish juda maroqli.",
  "Robot buyruqni bajarib, chiroqni yoqdi.",
  "Yangi yil arafasida hamma bir-biriga sovg'a beradi.",
  "Bir soatlik mashq bir haftalik dangasalikdan yaxshi.",
  "Zuko klaviatura ustida uxlab qolibdi.",
  "Biz jamoa bo'lib ishlasak, hamma narsani uddalaymiz.",
  "Rasm chizish uchun qalam va bo'yoq kerak.",
  "Sun'iy intellekt rasm chizadi, she'r yozadi va savolga javob beradi.",
  "Tez yozish uchun avval to'g'ri yozishni o'rgan.",
  "Ertalab turib, yuvinib, nonushta qildim.",
  "Sayt ochilmasa, internetni tekshirib ko'r.",
  "Do'stim menga qiziqarli kitob sovg'a qildi.",
  "Dars tugagach, hammamiz hovliga chiqdik.",
  "Har kuni o'n daqiqa mashq qilsang, bir oyda usta bo'lasan.",
];

/** Folk proverbs (maqollar). */
export const PROVERBS = [
  "Ilm olish - igna bilan quduq qazish.",
  "Bilim - kuch.",
  "Mehnat qilsang, rohatini ko'rasan.",
  "Sabr tagi - sariq oltin.",
  "Do'st boshga, dushman oyoqqa qaraydi.",
  "Yetti o'lchab, bir kes.",
  "Til - dil kaliti.",
  "Ko'p o'qigan ko'p biladi.",
  "Qush uyasida ko'rganini qiladi.",
  "Har kimning o'z o'rni bor.",
  "Shoshgan qiz erga yolchimas.",
  "Odob - oltin toj.",
  "Vaqt - oltin.",
  "Bir yigitga yetmish hunar oz.",
  "Kitob - bilim manbai.",
  "Kattaga hurmat, kichikka izzat.",
  "Tomchi-tomchi ko'l bo'lur.",
  "Aql - yoshda emas, boshda.",
  "Yaxshi so'z - jon ozig'i.",
  "Hunarli kishi och qolmas.",
];

/** Playful tongue twisters (original), heavy on the hard letter pairs. */
export const TWISTERS = [
  "Shoshqaloq sher shoshib shaftoli shoxiga chiqdi.",
  "Chaqqon chumchuq chinor chetida chirqillab chaqirdi.",
  "Qora qarg'a qor qirg'og'ida qarsillatib qirq qovun qirqdi.",
  "Go'zal g'oz g'ijim g'ildirakda g'izillab g'oyib bo'ldi.",
  "Zuko zo'r zinapoyadan zing'illab zum o'tmay tushdi.",
  "O'ttiz o'rdak o'rmon o'rtasida o'ynab o'tirdi.",
  "Sichqon sakkiz sabzini sekin-sekin sanab chiqdi.",
  "Ninachi ningnab nonvoyning noni ustiga qo'ndi.",
  "Xo'roz xursand xirgoyi qilib xonadan xonaga o'tdi.",
  "Yalqov yo'lbars yaltiroq yong'oqni yeb yotdi.",
];

/** IT words and tiny code lines (they need ( ) " : = — real programmer keys). */
export const IT_WORDS =
  "kompyuter dastur kod fayl papka brauzer sayt server parol login internet tarmoq algoritm sikl shart funksiya o'zgaruvchi massiv prompt model robot sensor ekran klaviatura sichqoncha printer monitor protsessor xotira disk bulut".split(
    " ",
  );
export const CODE_LINES = [
  'print("Salom, dunyo!")',
  "x = 5",
  "y = x + 10",
  "if x > 3:",
  'ism = "Zuko"',
  "for i in range(10):",
  "yosh = 13",
  'print(ism, yosh)',
  "def salom():",
  "son = son * 2",
];

/** The most common Uzbek words: typing them fast = typing everything fast. */
export const TOP_WORDS =
  "va bu u men sen biz siz ular bor yo'q ha emas uchun bilan lekin ham endi bugun ertaga kecha bir ikki uch katta kichik yangi yaxshi juda ko'p kam har hamma nima kim qanday qayerda qachon nega shu o'sha keyin oldin hozir yana faqat hali doim bilim dars kitob maktab ustoz do'st uy ona ota kun yil vaqt ish so'z gap savol javob yoz o'qi ko'r bil qil ber ol kel bor tur o't ayt sev o'rgan".split(
    " ",
  );

/** Frequent letter pairs in Uzbek, drilled as syllables and real words. */
export const BIGRAM_DRILLS = ["sha shi sho shu", "cha chi cho chu", "ng ang ing ong", "o'q o'r o'z o'n", "g'a g'o g'i g'u", "lar lar ni ga da dan"];
export const BIGRAM_WORDS =
  "shahar shirin shamol choy chiroq chiroyli ming tong ming yangi o'qish o'rik o'zbek o'n g'oya g'alaba bog' tog' yog'och bolalar kitoblar maktabda uyga ko'chada".split(
    " ",
  );

/** Sentences with ? ! : - ( ) for the punctuation lesson. */
export const PUNCT_SENTENCES = [
  "Qayerga ketyapsan? Maktabga!",
  "Voy, qanday chiroyli!",
  "Kerak narsalar: qalam, daftar, kitob.",
  "Toshkent - O'zbekiston poytaxti.",
  "Bugun (seshanba) dars bor.",
  "Nega kechikding? Avtobus kelmadi!",
  "Diqqat: ertaga test bo'ladi!",
  "Zuko (mushuk) uxlayapti.",
];
