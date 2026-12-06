import type { Course } from "../../types";
import { order, q, sort, text } from "./helpers";

/** «Dizayn sirlari» — colour, type, layout, logos, posters. One lesson a day. */
export const designSecrets: Course = {
  id: "dizayn-sirlari",
  title: "Dizayn sirlari",
  emoji: "🎨",
  description: "Ranglar, shriftlar, logotip va plakat sirlari.",
  gradient: "from-pink-500 to-amber-400",
  badge: { name: "Yosh dizayner", emoji: "🖌️" },
  daily: true,
  lessons: [
    {
      id: "d01-rang",
      title: "Ranglar tili",
      emoji: "🌈",
      description: "1-kun. Rang doirasi va kayfiyat",
      steps: [
        text("🌈", "Har rang nimadir deydi", `- **Asosiy ranglar:** qizil, sariq, ko'k. Qolgan ranglar ularni aralashtirib olinadi.
- **Iliq ranglar** (qizil, to'q sariq, sariq) — energiya, quvonch, shoshilish.
- **Sovuq ranglar** (ko'k, yashil, binafsha) — tinchlik, ishonch, toza.
- **Qarama-qarshi (komplementar)** ranglar doirada ro'parada: ko'k ↔ to'q sariq, qizil ↔ yashil — bir-birini kuchaytiradi.
- **Kontrast:** och fonda — to'q matn, to'q fonda — och matn. Sariq fonda oq matn o'qilmaydi!

> Bitta asosiy rang + 1–2 yordamchi rang — yetarli.`),
        q("Asosiy ranglar qaysilar?", ["Qizil, sariq, ko'k", "Qora, oq, kulrang", "Yashil, binafsha, pushti", "Jigarrang, oltin, kumush"], 0),
        sort("Iliq yoki sovuq rang?", [["warm", "Iliq", "🔥"], ["cool", "Sovuq", "❄️"]], [["Qizil", "warm"], ["To'q sariq", "warm"], ["Sariq", "warm"], ["Ko'k", "cool"], ["Yashil", "cool"], ["Binafsha", "cool"]]),
        q("Ko'k rang qaysi rangning qarama-qarshisi?", ["To'q sariq", "Yashil", "Binafsha", "Ko'k"], 0),
        q("Qaysi matn eng yaxshi o'qiladi?", ["Sariq fonda oq matn", "Oq fonda to'q ko'k matn", "Qizil fonda pushti matn", "Kulrang fonda kulrang matn"], 1),
        q("Banklar logotipida ko'pincha ko'k rang ishlatiladi. Nega?", ["Ko'k — ishonch va tinchlik rangi", "Ko'k arzon", "Boshqa rang yo'q", "Tasodifan"], 0),
        q("«Chegirma! Shoshiling!» plakatiga qaysi rang mos?", ["Qizil yoki to'q sariq", "Och kulrang", "Och havorang", "Oq"], 0),
        q("Bitta dizaynda nechta asosiy rang yetarli?", ["1 asosiy + 1–2 yordamchi", "10 ta", "Hamma ranglar", "Faqat qora"], 0),
        q("Qizil va sariqni aralashtirsa qaysi rang chiqadi?", ["Yashil", "To'q sariq", "Binafsha", "Ko'k"], 1),
      ],
    },
    {
      id: "d02-shrift",
      title: "Shriftlar olami",
      emoji: "🔤",
      description: "2-kun. Shrift turlari va o'qilish",
      steps: [
        text("🔤", "Harflarning ham xarakteri bor", `- **Serif** (oyoqchali, masalan Times New Roman) — klassik, rasmiy, kitoblarga mos.
- **Sans-serif** (oyoqchasiz, masalan Arial, Inter) — zamonaviy, ekranda yaxshi o'qiladi.
- **Dekorativ / qo'lyozma** — faqat sarlavhaga, kamdan-kam.

**Qoidalar:**
- Bitta ishda **ko'pi bilan 2 ta shrift**: biri sarlavhaga, biri matnga.
- **Iyerarxiya:** sarlavha — katta va qalin, matn — oddiy.
- HAMMA HARFNI KATTA YOZISH — baqirishga o'xshaydi.`),
        q("Ekranda o'qish uchun qaysi shrift turi qulayroq?", ["Sans-serif (oyoqchasiz)", "Qo'lyozma", "Gotik", "Juda ingichka dekorativ"], 0),
        q("Bitta taqdimotda nechta shrift ishlatish tavsiya qilinadi?", ["Ko'pi bilan 2 ta", "5 ta", "Har slaydda boshqasi", "10 ta"], 0),
        q("Times New Roman qaysi turga kiradi?", ["Serif", "Sans-serif", "Qo'lyozma", "Piksel"], 0),
        q("Butun matnni KATTA HARFLARDA yozish qanday taassurot qoldiradi?", ["Baqirishga o'xshaydi", "Tinchlantiradi", "Hech qanday", "Juda chiroyli"], 0),
        q("Iyerarxiya nima?", ["Muhimlik darajasi: sarlavha katta va qalin, matn oddiy", "Shrift nomi", "Rang turi", "Rasm o'lchami"], 0),
        q("Qo'lyozma shriftni qayerda ishlatish mumkin?", ["Faqat sarlavha yoki bezakda, kam", "Butun kitobda", "Hamma joyda", "Hech qayerda"], 0),
        order("Plakat matnini muhimlik bo'yicha (eng kattasidan) tartibla", ["Tadbir nomi", "Sana va joy", "Qisqa tavsif", "Kichik izoh"]),
        q("Inter, Arial — qaysi turdagi shriftlar?", ["Sans-serif", "Serif", "Qo'lyozma", "Dekorativ"], 0),
      ],
    },
    {
      id: "d03-kompozitsiya",
      title: "Kompozitsiya va bo'sh joy",
      emoji: "📐",
      description: "3-kun. Uchdan bir qoidasi, muvozanat va «havo»",
      steps: [
        text("📐", "Narsalarni qayerga qo'yish kerak?", `- **Uchdan bir qoidasi:** rasmni 3×3 to'rga bo'l. Muhim narsani **chiziqlar kesishgan joyga** qo'y — markazdan ko'ra jonliroq chiqadi.
- **Bo'sh joy («havo»)** — dizaynning nafasi. Hamma joyni to'ldirma!
- **Tekislash:** narsalar bir chiziqda tursa — tartibli ko'rinadi.
- **Ko'z yo'li:** odam avval **eng katta va eng yorqin** narsaga qaraydi, keyin chapdan o'ngga, tepadan pastga.

> Kam — ko'p. Har bir element «Men nega shu yerdaman?» savoliga javob bersin.`),
        q("Uchdan bir qoidasida muhim narsa qayerga qo'yiladi?", ["To'r chiziqlari kesishgan nuqtaga", "Faqat burchakka", "Rasmdan tashqariga", "Har doim aniq markazga"], 0),
        q("Bo'sh joy dizaynda nima uchun kerak?", ["Dizayn «nafas oladi» va muhim narsa ajralib turadi", "Bu xato", "Joy tejash uchun", "Kerak emas"], 0),
        q("Odam plakatda birinchi nimaga qaraydi?", ["Eng katta va yorqin narsaga", "Eng kichik yozuvga", "Pastki burchakka", "Hech narsaga"], 0),
        q("«Kam — ko'p» degani nima?", ["Keraksiz narsalarni olib tashlasang, dizayn kuchliroq bo'ladi", "Hamma narsani kichraytir", "Rang ishlatma", "Matn yozma"], 0),
        q("Slayddagi rasm va matnlar tartibsiz sochilgan. Nima qilish kerak?", ["Bir chiziq bo'ylab tekislash", "Yana rasm qo'shish", "Rangni o'zgartirish", "Hech narsa"], 0),
        q("Odatda ko'z sahifani qaysi yo'nalishda o'qiydi?", ["Chapdan o'ngga, tepadan pastga", "Pastdan tepaga", "O'ngdan chapga", "Tasodifiy"], 0),
        q("Qaysi slayd yaxshiroq?", ["Bitta katta rasm, qisqa sarlavha va ko'p bo'sh joy", "15 ta rasm va 3 xil shrift", "Butun slayd matn bilan to'la", "Har burchakda animatsiya"], 0),
        q("Uchdan bir to'ri nechta kvadratdan iborat?", ["9", "4", "6", "3"], 0),
      ],
    },
    {
      id: "d04-logotip",
      title: "Logotip yaratish",
      emoji: "✨",
      description: "4-kun. Yaxshi logotipning belgilari",
      steps: [
        text("✨", "Kichik belgi — katta ma'no", `**Logotip** — kompaniyaning «yuzi». Yaxshi logotip:
- **Oddiy** — bir qarashda eslab qolinadi (Apple 🍎, Nike ✔️).
- **Kichrayganda ham** tanib bo'ladi — telefon ikonkasida ham.
- **Oq-qorada ham** ishlaydi.
- **Ma'noli** — kompaniya nima qilishiga ishora qiladi.

**Turlari:** faqat belgi, faqat yozuv (Google), belgi + yozuv.

**Jarayon:** kompaniya haqida savollar → qog'ozda 20 ta eskiz → eng yaxshi 3 tasi → rang → sinov.`),
        q("Yaxshi logotipning asosiy belgisi?", ["Oddiy va eslab qolinadigan", "Juda ko'p detal", "10 xil rang", "Uzun matn"], 0),
        q("Logotip juda kichik bo'lganda ham ishlashi kerakmi?", ["Ha — masalan, telefon ikonkasida", "Yo'q", "Faqat plakatda kerak", "Muhim emas"], 0),
        q("Google logotipi qaysi turga kiradi?", ["Faqat yozuv", "Faqat belgi", "Rasm", "Video"], 0),
        q("Logotip yaratishni nimadan boshlash kerak?", ["Kompaniya haqida savollar va qog'ozdagi eskizlardan", "Darhol rang tanlashdan", "Internetdan ko'chirishdan", "Shriftlarni yuklashdan"], 0),
        q("Boshqa kompaniya logotipini ko'chirib olish…", ["Mualliflik huquqini buzish", "Yaxshi g'oya", "Majburiy", "Ruxsat etilgan"], 0),
        order("Logotip yaratish jarayonini tartibla", ["Kompaniya haqida savollar", "Qog'ozda ko'p eskizlar", "Eng yaxshi 3 tasini tanlash", "Rang berish va sinash"]),
        q("Nega logotip oq-qorada ham ishlashi kerak?", ["Muhr, faks yoki bir rangli bosmada ham ko'rinishi uchun", "Rang qimmat", "Kerak emas", "Qora chiroyli"], 0),
        q("Kitob do'koni logotipiga qaysi belgi mos?", ["Ochiq kitob", "Mashina g'ildiragi", "Baliq", "Futbol to'pi"], 0),
      ],
    },
    {
      id: "d05-plakat",
      title: "Plakat va e'lon",
      emoji: "📰",
      description: "5-kun. Uzoqdan ham tushunarli plakat",
      steps: [
        text("📰", "3 soniya qoidasi", `Odam plakatga **3 soniya** qaraydi. Shu vaqtda u tushunishi kerak: **Nima? Qachon? Qayerda?**

**Plakat retsepti:**
1. **Katta sarlavha** — 3–5 so'z.
2. **Bitta kuchli rasm** yoki belgi.
3. **Sana, vaqt, joy** — aniq va ko'rinarli.
4. **Harakatga chaqiriq:** «Ro'yxatdan o't!», «Kel!».
5. Kontrast va bo'sh joy.

> Uzoqdan qarab ko'r: 3 metrdan o'qilmasa — shrift kichik.`),
        q("Odam plakatga taxminan qancha vaqt qaraydi?", ["3 soniya", "10 daqiqa", "1 soat", "1 kun"], 0),
        q("Plakat qaysi 3 savolga javob berishi kerak?", ["Nima? Qachon? Qayerda?", "Kim? Nega? Qancha?", "Rang? Shrift? O'lcham?", "Hech qaysi"], 0),
        q("Plakat sarlavhasi qanday bo'lishi kerak?", ["Katta va qisqa: 3–5 so'z", "Uzun va mayda", "Faqat raqam", "Yashirin"], 0),
        q("«Ro'yxatdan o't!» — bu plakatning qaysi qismi?", ["Harakatga chaqiriq", "Sarlavha", "Fon", "Rasm"], 0),
        q("Plakat sifatini qanday tekshirasan?", ["3 metr uzoqdan qarab ko'rish", "Faqat yaqindan qarash", "Tekshirmaslik", "Faqat rangiga qarash"], 0),
        sort("Plakatga kerakmi?", [["yes", "Kerak", "✅"], ["no", "Ortiqcha", "❌"]], [["Aniq sana va joy", "yes"], ["Katta sarlavha", "yes"], ["5 xil shrift", "no"], ["Butun bet matn", "no"]]),
        q("Plakatda nechta asosiy rasm yaxshi?", ["Bitta kuchli rasm", "20 ta kichik rasm", "Rasm umuman yo'q bo'lishi shart", "Har burchakda bittadan"], 0),
        q("Maktab konserti plakatida qaysi ma'lumot eng muhim?", ["Konsert nomi, sana va joy", "Printer modeli", "Rassomning yoshi", "Ob-havo"], 0),
      ],
    },
    {
      id: "d06-ikonka",
      title: "Ikonkalar va belgilar",
      emoji: "🔣",
      description: "6-kun. So'zsiz tushunarli belgilar",
      steps: [
        text("🔣", "Bir belgi — ming so'z", `**Ikonka** — so'zsiz tushunarli kichik belgi: 🏠 bosh sahifa, 🔍 qidiruv, ⚙️ sozlamalar, 🗑️ o'chirish, ❤️ yoqtirish.

**Yaxshi ikonka:**
- **Tanish** — hamma bir xil tushunadi.
- **Bir xil uslubda** — hammasi bir xil qalinlik va o'lchamda.
- **Muhim joyda — yozuv bilan**: belgi + so'z eng tushunarli.

> Ikonka uchun yangi ma'no o'ylab topma: 💾 hali ham «saqlash» degani — garchi disketani hech kim ishlatmasa ham.`),
        sort("Ikonka nimani bildiradi?", [["home", "Bosh sahifa", "🏠"], ["search", "Qidiruv", "🔍"], ["set", "Sozlamalar", "⚙️"]], [["Uycha belgisi", "home"], ["Lupa belgisi", "search"], ["Tishli g'ildirak", "set"]]),
        q("🗑️ belgisi odatda nimani bildiradi?", ["O'chirish", "Saqlash", "Yuborish", "Ulashish"], 0),
        q("💾 disketa belgisi nimani bildiradi?", ["Saqlash", "O'chirish", "Musiqa", "Kamera"], 0),
        q("Yaxshi ikonkalar to'plami qanday bo'ladi?", ["Hammasi bir xil uslub va qalinlikda", "Har biri boshqa uslubda", "Har biri boshqa o'lchamda", "Rangli va aralash"], 0),
        q("Muhim tugmada eng tushunarli variant qaysi?", ["Belgi + so'z", "Faqat g'alati yangi belgi", "Faqat rang", "Hech narsa"], 0),
        q("Nega ikonka uchun yangi ma'no o'ylab topmaslik kerak?", ["Odamlar adashadi — ular tanish ma'noni kutadi", "Yangi belgi chiroyli emas", "Ruxsat yo'q", "Bu qimmat"], 0),
        q("🔔 qo'ng'iroqcha belgisi ilovada nimani bildiradi?", ["Bildirishnomalar", "Musiqa", "Soat", "Do'kon"], 0),
        q("Ikonkaning asosiy foydasi?", ["Joy tejaydi va tez tushuniladi", "Ilovani og'irlashtiradi", "Matnni yashiradi", "Hech qanday"], 0),
      ],
    },
    {
      id: "d07-post",
      title: "Ijtimoiy tarmoq uchun post",
      emoji: "📸",
      description: "7-kun. O'lcham, uslub va brend",
      steps: [
        text("📸", "Lentada ajralib tur", `**O'lchamlar:**
- Instagram post — **kvadrat 1:1** (1080×1080) yoki 4:5.
- Stories / Reels / TikTok — **vertikal 9:16** (1080×1920).
- YouTube muqova — **gorizontal 16:9**.

**Brend uslubi:** hamma postda bir xil ranglar, shriftlar va logotip joyi — sahifa yaxlit ko'rinadi.

**Yaxshi post:** bitta asosiy g'oya, kam matn (rasm ustida 5–7 so'z), aniq rasm, mualliflik — o'zingniki yoki ruxsatli.`),
        q("Instagram Stories qaysi formatda?", ["Vertikal 9:16", "Gorizontal 16:9", "Kvadrat 1:1", "Doira"], 0),
        q("YouTube video muqovasi qaysi formatda?", ["Gorizontal 16:9", "Vertikal 9:16", "Kvadrat 1:1", "4:3"], 0),
        q("Brend uslubi nima?", ["Hamma postda bir xil ranglar, shriftlar va logotip", "Har postda butunlay boshqa uslub", "Faqat qora-oq", "Logotipsiz ishlash"], 0),
        q("Post rasmi ustida qancha matn yaxshi?", ["5–7 so'z", "Butun maqola", "100 so'z", "Matn bo'lishi shart emas, lekin 300 so'z mumkin"], 0),
        q("Internetdagi istalgan rasmni postga qo'yish mumkinmi?", ["Yo'q — o'zingniki yoki ruxsatli bo'lishi kerak", "Ha, hammasi tekin", "Ha, agar chiroyli bo'lsa", "Faqat dushanba kuni"], 0),
        sort("Format qaysi joyga mos?", [["sq", "Instagram post (1:1)", "⬛"], ["vert", "Stories / TikTok (9:16)", "📱"], ["wide", "YouTube (16:9)", "🖥️"]], [["1080×1080", "sq"], ["1080×1920", "vert"], ["1920×1080", "wide"]]),
        q("Bitta postda nechta asosiy g'oya bo'lishi kerak?", ["Bitta", "Beshta", "O'nta", "G'oya kerak emas"], 0),
        q("Sahifa «yaxlit» ko'rinishi uchun nima kerak?", ["Bir xil brend uslubi", "Har kuni yangi rang", "Ko'p shrift", "Tasodifiy rasmlar"], 0),
      ],
    },
    {
      id: "d08-yakuniy",
      title: "Yakuniy sinov: yosh dizayner",
      emoji: "🖌️",
      description: "8-kun. Butun kurs bo'yicha test",
      steps: [
        text("🖌️", "Dizayner ko'zing tayyormi?", `Bu kursda:
- **Ranglar:** iliq/sovuq, qarama-qarshi, kontrast.
- **Shriftlar:** serif/sans-serif, ko'pi bilan 2 ta, iyerarxiya.
- **Kompozitsiya:** uchdan bir, bo'sh joy, tekislash.
- **Logotip:** oddiy, kichkinada ham tanish.
- **Plakat:** 3 soniya qoidasi.
- **Ikonkalar:** tanish va bir xil uslub.
- **Post:** to'g'ri o'lcham va brend uslubi.

Endi sinov! 🎨`),
        q("Sariq fonda qaysi matn o'qiladi?", ["Oq", "To'q ko'k yoki qora", "Och sariq", "Och kulrang"], 1),
        q("Bitta ishda nechta shrift tavsiya qilinadi?", ["Ko'pi bilan 2 ta", "6 ta", "Har so'zga bittadan", "Shrift kerak emas"], 0),
        q("Uchdan bir qoidasi nima haqida?", ["Muhim narsani to'r chiziqlari kesishgan joyga qo'yish", "3 ta rang ishlatish", "3 ta shrift", "3 soniya qarash"], 0),
        q("Yaxshi logotip qaysi?", ["Oddiy va kichkinada ham tanish", "Juda murakkab va ko'p rangli", "Uzun yozuvli", "Boshqa kompaniyanikidan ko'chirilgan"], 0),
        q("Plakatning «3 soniya qoidasi» nima?", ["Odam 3 soniyada Nima? Qachon? Qayerda? ni tushunishi kerak", "Plakatni 3 soniyada chizish", "3 ta rasm qo'yish", "3 xil rang"], 0),
        q("TikTok videosi formati?", ["9:16 vertikal", "16:9 gorizontal", "1:1 kvadrat", "Doira"], 0),
        q("⚙️ belgisi nimani bildiradi?", ["Sozlamalar", "Bosh sahifa", "Qidiruv", "Savatcha"], 0),
        sort("Yaxshi dizaynmi yoki xato?", [["ok", "Yaxshi", "👍"], ["bad", "Xato", "👎"]], [["Ko'p bo'sh joy va bitta kuchli rasm", "ok"], ["Bir xil brend ranglari", "ok"], ["7 xil shrift bitta slaydda", "bad"], ["Qizil fonda pushti matn", "bad"]]),
      ],
    },
  ],
};
