import type { Course } from "../../types";
import { order, q, sort, text } from "./helpers";

/** «Mantiq va jumboqlar» — thinking like a programmer, without any code. One lesson a day. */
export const logicPuzzles: Course = {
  id: "mantiq-jumboqlar",
  title: "Mantiq va jumboqlar",
  emoji: "🧠",
  description: "Naqshlar, shifrlar va jumboqlar — kodsiz dasturchi fikrlashi.",
  gradient: "from-violet-500 to-fuchsia-500",
  badge: { name: "Mantiq ustasi", emoji: "🧩" },
  daily: true,
  lessons: [
    {
      id: "m01-naqshlar",
      title: "Naqshlarni top",
      emoji: "🔢",
      description: "1-kun. Sonlar va shakllardagi qonuniyat",
      steps: [
        text("🔢", "Qonuniyatni ko'ra olish — super kuch", `Kompyuter ham, AI ham **naqsh (qonuniyat)** qidiradi. Sen ham buni qila olasan!

- **2, 4, 6, 8, …** — har safar **+2** → keyingisi **10**.
- **1, 2, 4, 8, …** — har safar **×2** → keyingisi **16**.
- **🔴🔵🔴🔵…** — rang almashadi → keyingisi 🔴.
- **1, 1, 2, 3, 5, 8, …** — oldingi ikkitasining **yig'indisi** (Fibonachchi) → **13**.

**Qanday topiladi:** qo'shni sonlar farqini yoz → farq bir xilmi? Yo'q bo'lsa — nisbatini (necha marta) tekshir.`),
        q("3, 6, 9, 12, … — keyingi son?", ["13", "15", "18", "14"], 1),
        q("1, 3, 9, 27, … — keyingi son?", ["36", "54", "81", "30"], 2, "Har safar 3 ga ko'payadi: 27 × 3 = 81."),
        q("20, 17, 14, 11, … — keyingi son?", ["8", "9", "10", "7"], 0),
        q("🟡🟢🟢🟡🟢🟢🟡… — keyingisi?", ["🟡", "🟢", "🔴", "🔵"], 1),
        q("1, 1, 2, 3, 5, 8, … — keyingisi?", ["11", "12", "13", "16"], 2),
        q("2, 5, 11, 23, … — qonuniyat «×2 va +1». Keyingisi?", ["46", "47", "45", "35"], 1),
        q("Haftaning kunlari: Dushanba, Chorshanba, Juma, … — keyingisi?", ["Shanba", "Yakshanba", "Seshanba", "Payshanba"], 1, "Bir kun tashlab ketilyapti: Juma → (Shanba) → Yakshanba."),
        q("A, C, E, G, … — keyingi harf?", ["H", "I", "J", "K"], 1),
      ],
    },
    {
      id: "m02-ketma-ketlik",
      title: "Aniq ko'rsatma bera olasanmi?",
      emoji: "🤖",
      description: "2-kun. Robotga buyruq berish va tartib",
      steps: [
        text("🤖", "Robot faqat aytilganini qiladi", `Robot «tushunib» olmaydi — u **aynan** aytilganini bajaradi.

**Robot buyruqlari:** ⬆️ oldinga 1 katak, ↩️ chapga buril, ↪️ o'ngga buril.

- «Do'konga bor» — robot uchun **noaniq**.
- «⬆️ ⬆️ ↪️ ⬆️» — **aniq**.

**Yaxshi ko'rsatma:** har qadam bitta harakat, tartib to'g'ri, oxiri bor. Bu — **algoritm**.

> Xato topilsa, robotni emas — ko'rsatmani tuzatamiz.`),
        q("Robot sharqqa qarab turibdi. «↪️ o'ngga buril» dan keyin qayerga qaraydi?", ["Shimolga", "Janubga", "G'arbga", "Sharqqa"], 1),
        q("Robot uchun qaysi buyruq aniq?", ["«Uyga bor»", "«Tez yur»", "«3 katak oldinga yur»", "«Yaxshi narsa qil»"], 2),
        order("Tish yuvish algoritmini tartibla", ["Tish cho'tkasini ol", "Pasta sur", "2 daqiqa tishlarni yuv", "Og'izni chay", "Cho'tkani yuvib joyiga qo'y"]),
        q("Robot ⬆️⬆️↩️⬆️ bajardi. Necha katak yurdi?", ["2", "3", "4", "1"], 1, "Burilish yurish emas: 3 ta ⬆️ = 3 katak."),
        q("Robot devorga urildi. Nima qilish kerak?", ["Robotni urishib berish", "Ko'rsatmadagi xato qadamni topib tuzatish", "Robotni tashlab yuborish", "Hech narsa"], 1),
        q("To'rt marta «↪️ o'ngga buril» desa, robot qayerga qaraydi?", ["Teskari tomonga", "Boshidagi tomonga", "Chapga", "O'ngga"], 1, "4 × 90° = 360° — to'liq aylana."),
        q("Yaxshi algoritmning belgisi qaysi?", ["Oxiri yo'q", "Har qadam aniq va tartibi to'g'ri", "Qadamlar tasodifiy", "Faqat bitta so'zdan iborat"], 1),
        order("Sendvich tayyorlash qadamlarini tartibla", ["Ikki bo'lak non ol", "Bir bo'lakka yog' sur", "Ustiga pishloq qo'y", "Ikkinchi bo'lak bilan yop"]),
      ],
    },
    {
      id: "m03-shifrlar",
      title: "Maxfiy shifrlar",
      emoji: "🔐",
      description: "3-kun. Sezar shifri va kodlash",
      steps: [
        text("🔐", "Xabarni yashir!", `**Shifrlash** — xabarni faqat kalitni bilgan odam o'qiy oladigan qilish. Internetdagi parollar va xabarlar ham shifrlanadi.

**Sezar shifri:** har bir harfni alifboda **N ta oldinga** suramiz.
- Kalit 1: A → B, B → C, … , Z → A.
- «SALOM» → kalit 1 → «TBMPN».
- Ochish uchun — teskari: N ta **orqaga**.

**Raqam shifri:** A=1, B=2, C=3, … → «ABC» = 1-2-3.

> Kalit — eng muhim sir. Kalit oshkor bo'lsa, shifr foydasiz.`),
        q("Kalit 1 bilan «A» qaysi harfga aylanadi?", ["Z", "B", "C", "A"], 1),
        q("Kalit 1 bilan «OT» qanday shifrlanadi?", ["PU", "NS", "OT", "QV"], 0),
        q("«DBU» kalit 1 bilan shifrlangan. Asl so'z?", ["CAT", "DOG", "EBV", "BAT"], 0, "Har harfni 1 ta orqaga suramiz: D→C, B→A, U→T."),
        q("A=1, B=2, C=3… bo'lsa, «BAD» qanday yoziladi?", ["2-1-4", "1-2-3", "2-4-1", "4-1-2"], 0),
        q("Shifrdagi eng muhim sir nima?", ["Xabarning uzunligi", "Kalit", "Harflar rangi", "Qog'oz"], 1),
        q("Kalit 3 bilan «A» qaysi harf bo'ladi?", ["C", "D", "B", "E"], 1),
        q("Internetda shifrlash qayerda ishlatiladi?", ["https saytlar va messenjerlarda", "Faqat qog'oz xatlarda", "Hech qayerda", "Faqat o'yinlarda"], 0),
        q("Kalit 1 bilan «Z» qaysi harfga aylanadi?", ["Y", "A", "Z", "B"], 1, "Alifbo aylana bo'lib yopiladi: Z dan keyin yana A."),
      ],
    },
    {
      id: "m04-saralash",
      title: "Saralash va qidirish",
      emoji: "📊",
      description: "4-kun. Kompyuter qanday tez qidiradi",
      steps: [
        text("📊", "Tartibli narsani topish oson", `**Saralash** — narsalarni tartibga keltirish: kichikdan kattaga, alifbo bo'yicha.
- Lug'at, telefon kontaktlari, reyting — hammasi saralangan.

**Qidirish usullari:**
- **Ketma-ket qidirish** — boshidan bittalab tekshirish. 100 ta narsada 100 tagacha qadam.
- **Ikkiga bo'lib qidirish** — faqat **saralangan** ro'yxatda: o'rtasiga qara → kerakli yarmini qoldir → yana o'rtasi… 100 ta ichidan **7 qadamda** topasan!

> «Son top» o'yinida 50 deb boshlash — ikkiga bo'lib qidirish.`),
        q("5, 2, 9, 1 ni kichikdan kattaga sarala", ["1, 2, 5, 9", "9, 5, 2, 1", "2, 5, 1, 9", "1, 5, 2, 9"], 0),
        order("So'zlarni alifbo tartibida joylashtir", ["Anor", "Behi", "Gilos", "Olma", "Uzum"]),
        q("Ikkiga bo'lib qidirish qaysi ro'yxatda ishlaydi?", ["Faqat saralangan ro'yxatda", "Har qanday ro'yxatda", "Faqat qisqa ro'yxatda", "Hech qayerda"], 0),
        q("1–100 orasidagi son: «kichikroq» yoki «kattaroq» deyishadi. Birinchi qaysi sonni aytish eng aqlli?", ["1", "50", "99", "10"], 1),
        q("Saralanmagan 100 ta kartochkadan bittasini qidirish uchun eng ko'pi bilan necha qadam kerak?", ["7", "50", "100", "1"], 2),
        q("Lug'atda so'zni qanday tez topasan?", ["Birinchi betdan bittalab o'qib", "O'rtasini ochib, harfga qarab oldinga yoki orqaga", "Tasodifiy ochib", "Topib bo'lmaydi"], 1),
        q("Reyting jadvali odatda qanday saralangan?", ["XP bo'yicha kattadan kichikka", "Tasodifiy", "Ism uzunligi bo'yicha", "Saralanmagan"], 0),
        q("Ikkiga bo'lib qidirishda har qadamdan keyin nechta variant qoladi?", ["Hammasi", "Taxminan yarmi", "Faqat bittasi", "Ikki baravar ko'p"], 1),
      ],
    },
    {
      id: "m05-mantiqiy-jumboq",
      title: "Detektiv jumboqlar",
      emoji: "🕵️",
      description: "5-kun. Dalillardan xulosa chiqarish",
      steps: [
        text("🕵️", "Sherlok kabi o'yla", `**Qanday yechiladi:**
1. Hamma ma'lum faktlarni yoz.
2. **Bo'lishi mumkin emas** variantlarni chiqarib tashla.
3. Qolgan yagona variant — javob.

**Misol:** Ali, Vali, Gul — biri mushuk, biri it, biri baliq boqadi. Ali itni boqmaydi, baliqni ham. → Ali — **mushuk**. Vali baliq boqmaydi → Vali — **it**, Gul — **baliq**.

**VA / YOKI / EMAS:** «A VA B» — ikkalasi ham rost; «A YOKI B» — kamida bittasi rost; «EMAS A» — teskarisi.`),
        q("Uch quti: qizil, ko'k, yashil. Olma qizilda EMAS, ko'kda ham EMAS. Olma qayerda?", ["Qizil", "Ko'k", "Yashil", "Hech birida"], 2),
        q("Lola Anvardan baland, Anvar Bekdan baland. Eng past kim?", ["Lola", "Anvar", "Bek", "Bilib bo'lmaydi"], 2),
        q("«Yomg'ir yog'sa, yo'l ho'l bo'ladi.» Yo'l quruq. Demak…", ["Yomg'ir yog'gan", "Yomg'ir yog'magan", "Qor yog'gan", "Bilib bo'lmaydi"], 1),
        q("Ali, Vali va Gul: biri futbol, biri shaxmat, biri suzish. Ali suzmaydi va shaxmat o'ynamaydi. Ali nima bilan shug'ullanadi?", ["Futbol", "Shaxmat", "Suzish", "Hech narsa"], 0),
        q("Savatda 3 ta olma bor. 2 tasini olding. Senda nechta olma bor?", ["1", "2", "3", "0"], 1, "Ehtiyotkor o'qi: savol senda nechta borligini so'rayapti."),
        q("«Bilet bor VA forma kiygan» — kirish sharti. Bileti bor, formasi yo'q. Kira oladimi?", ["Ha", "Yo'q", "Yarim", "Bilib bo'lmaydi"], 1),
        q("Fermada tovuq va quyonlar: 3 ta bosh va 8 ta oyoq. Nechta quyon?", ["1", "2", "3", "0"], 0, "Hammasi tovuq bo'lsa 6 oyoq. Ortiqcha 2 oyoq → 1 ta quyon (4 oyoq)."),
        q("Soat 3:00 da soat millari orasidagi burchak qancha?", ["45°", "90°", "180°", "30°"], 1),
      ],
    },
    {
      id: "m06-dekompozitsiya",
      title: "Katta masalani bo'laklash",
      emoji: "🧱",
      description: "6-kun. Katta ishni kichik qadamlarga bo'lish",
      steps: [
        text("🧱", "Filni qanday yeyish mumkin? Bo'laklab!", `**Dekompozitsiya** — katta, qo'rqinchli ishni kichik, oson qismlarga bo'lish.

**Misol: «Sinf bayramini tashkil qilish»**
- Taklifnoma → ro'yxat, matn, tarqatish
- Bezak → shar, plakat, gullar
- Dastur → qo'shiq, sahna, o'yinlar
- Mehmondo'stlik → choy, shirinlik

Har bir qism **bitta odam bir kunda** qila oladigan bo'lguncha bo'linadi.

> Dasturchilar katta ilovani ham xuddi shunday yasaydi: kichik bo'laklardan.`),
        q("Dekompozitsiya nima?", ["Katta ishni kichik qismlarga bo'lish", "Ishni tashlab yuborish", "Hamma ishni bir kishiga berish", "Kompyuterni buzish"], 0),
        sort("«Sinf bayrami» ning qaysi qismiga tegishli?", [["dec", "Bezak", "🎈"], ["prog", "Dastur", "🎤"], ["food", "Mehmondo'stlik", "🍰"]], [["Sharlar osish", "dec"], ["Plakat chizish", "dec"], ["Qo'shiq aytish", "prog"], ["Viktorina o'tkazish", "prog"], ["Choy damlash", "food"], ["Tort keltirish", "food"]]),
        q("Qism qachongacha bo'linadi?", ["Bitta odam bir kunda qila oladigan bo'lguncha", "Million bo'lakka bo'linguncha", "Hech qachon bo'linmaydi", "Faqat 2 ga"], 0),
        order("Uyni yig'ishtirish ishini mantiqiy tartibla", ["O'yinchoqlarni joyiga qo'yish", "Changni artish", "Polni supurish", "Polni yuvish"]),
        q("«Insho yozish» ni bo'laklasak, birinchi qadam qaysi?", ["Imlo tekshirish", "Mavzu va reja tuzish", "Chop etish", "Topshirish"], 1),
        q("Nega katta ishni bo'laklash kerak?", ["Ish osonlashadi va qayerdan boshlash aniq bo'ladi", "Ish uzayadi", "Ishni boshqalar ko'rmasligi uchun", "Hech qanday foydasi yo'q"], 0),
        q("Robot-changyutgich xonani qanday tozalaydi?", ["Butun xonani bir zumda", "Xonani kichik bo'laklarga bo'lib, birma-bir", "Faqat burchaklarni", "Tasodifiy joyni"], 1),
        q("«Mobil o'yin yaratish» ning qismi bo'la olmaydigan narsa?", ["Qahramon rasmini chizish", "Musiqa tanlash", "O'yin qoidalarini yozish", "Avtobus chiptasi sotib olish"], 3),
      ],
    },
    {
      id: "m07-grafik",
      title: "Xarita va eng qisqa yo'l",
      emoji: "🗺️",
      description: "7-kun. Navigator qanday yo'l topadi",
      steps: [
        text("🗺️", "Navigatorning siri", `Navigator xaritani **nuqtalar va yo'llar** sifatida ko'radi: nuqta — joy (uy, maktab), yo'l — ular orasidagi bog'lanish, uning yonida — masofa yoki vaqt.

**Eng qisqa yo'l:** barcha yo'llarning **yig'indisini** solishtir.
- Uy → Do'kon (3 km) → Maktab (2 km) = **5 km**
- Uy → Park (1 km) → Maktab (6 km) = **7 km**
→ Do'kon orqali qisqaroq!

> Eng qisqa yo'l har doim eng tez emas: tirbandlik ham hisobga olinadi.`),
        q("Uy → A (2 km) → Maktab (4 km). Jami masofa?", ["2 km", "4 km", "6 km", "8 km"], 2),
        q("1-yo'l: 3 + 3 km. 2-yo'l: 2 + 5 km. Qaysi qisqaroq?", ["1-yo'l (6 km)", "2-yo'l (7 km)", "Teng", "Bilib bo'lmaydi"], 0),
        q("Xaritada «nuqta» nimani bildiradi?", ["Joyni (uy, maktab)", "Yo'lning uzunligini", "Tezlikni", "Ob-havoni"], 0),
        q("Nega eng qisqa yo'l har doim eng tez emas?", ["Tirbandlik va yo'l sifati ham ta'sir qiladi", "Qisqa yo'l doim tez", "Xarita xato", "Navigator yolg'on gapiradi"], 0),
        q("Uy → Bozor 5 daqiqa, Bozor → Maktab 10 daqiqa, Uy → Maktab to'g'ri 20 daqiqa. Qaysi tezroq?", ["To'g'ri yo'l", "Bozor orqali (15 daqiqa)", "Teng", "Bilib bo'lmaydi"], 1),
        q("Pochtachi 4 ta uyga borishi kerak. U nima qilishi aqlli?", ["Tasodifiy tartibda borish", "Eng qisqa umumiy yo'lni rejalashtirish", "Har uyga alohida kunda borish", "Bormaslik"], 1),
        q("Navigatorga misol qaysi?", ["Yandex Navigator yoki Google Maps", "Paint", "Excel", "Kalkulyator"], 0),
        q("A va B orasida yo'l yo'q. A dan B ga qanday borasan?", ["Borib bo'lmaydi", "Boshqa nuqtalar orqali, agar ular bog'langan bo'lsa", "Uchib", "Teleportatsiya bilan"], 1),
      ],
    },
    {
      id: "m08-yakuniy",
      title: "Yakuniy sinov: mantiq ustasi",
      emoji: "🏆",
      description: "8-kun. Hamma jumboqlar bir joyda",
      steps: [
        text("🏆", "Miyang tayyormi?", `Bu kursda o'rganding:
- **Naqsh** topish: +, ×, takrorlanish.
- **Aniq ko'rsatma** — algoritm.
- **Shifrlar** va kalit.
- **Saralash** va ikkiga bo'lib qidirish.
- **Detektiv** fikrlash: imkonsizlarini chiqarib tashla.
- **Dekompozitsiya** — bo'laklab ishlash.
- **Eng qisqa yo'l**.

Bularning hammasi — dasturchining fikrlashi, kodsiz! 🧠`),
        q("5, 10, 20, 40, … — keyingisi?", ["45", "60", "80", "50"], 2),
        q("Kalit 1 bilan «HI» qanday shifrlanadi?", ["IJ", "GH", "HJ", "II"], 0),
        q("Saralangan 1000 ta sondan birini ikkiga bo'lib qidirsang, taxminan necha qadam kerak?", ["10", "500", "1000", "100"], 0, "Har qadam yarmini tashlaydi: 1000 → 500 → 250 → … ≈ 10 qadam."),
        q("Uchta eshik: biri ortida sovg'a. 1-eshikda EMAS, 3-eshikda EMAS. Sovg'a qayerda?", ["1-eshik", "2-eshik", "3-eshik", "Hech qayerda"], 1),
        q("Robot shimolga qarab turibdi, 2 marta «↪️ o'ngga» buriladi. Endi qayerga qaraydi?", ["Sharq", "Janub", "G'arb", "Shimol"], 1),
        q("Dekompozitsiyaning maqsadi nima?", ["Ishni murakkablashtirish", "Katta ishni oson bo'laklarga bo'lish", "Ishni kechiktirish", "Ishni boshqalarga tashlash"], 1),
        q("Yo'l: 1 + 4 km yoki 3 + 1 km. Qisqasi?", ["5 km", "4 km", "Teng", "3 km"], 1),
        order("Muammoni yechish tartibi", ["Muammoni tushun", "Kichik qismlarga bo'l", "Har qismni yech", "Natijani tekshir"]),
      ],
    },
  ],
};
