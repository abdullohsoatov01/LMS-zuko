import type { Course } from "../../types";
import { q, sort, text } from "./helpers";

/** «IT inglizcha» — English words you meet on computers and in IT. One lesson a day. */
export const itEnglish: Course = {
  id: "it-inglizcha",
  title: "IT inglizcha",
  emoji: "🇬🇧",
  description: "File, Save, Download, Error — kompyuterdagi inglizcha so'zlar.",
  gradient: "from-blue-600 to-red-500",
  badge: { name: "IT poliglot", emoji: "🗣️" },
  daily: true,
  lessons: [
    {
      id: "e01-menyu",
      title: "Menyu so'zlari",
      emoji: "📂",
      description: "1-kun. File, Edit, View, Save, Open…",
      steps: [
        text("📂", "Har dasturning tepasida", `| Inglizcha | O'qilishi | Ma'nosi |
|---|---|---|
| **File** | fayl | Fayl |
| **Edit** | edit | Tahrirlash |
| **View** | vyu | Ko'rinish |
| **Open** | oupen | Ochish |
| **Save** | seyv | Saqlash |
| **Save as** | seyv ez | Boshqa nom bilan saqlash |
| **Close** | klouz | Yopish |
| **New** | nyu | Yangi |
| **Print** | print | Chop etish |
| **Help** | xelp | Yordam |`),
        q("«Save» nima degani?", ["Saqlash", "Ochish", "Yopish", "O'chirish"], 0),
        q("«Open» nima degani?", ["Yopish", "Ochish", "Yangi", "Chop etish"], 1),
        q("Faylni boshqa nom bilan saqlash uchun qaysi buyruq?", ["Save as", "Close", "Print", "View"], 0),
        q("«Close» nima degani?", ["Yopish", "Ochish", "Saqlash", "Yordam"], 0),
        sort("Tarjimasini top", [["new", "Yangi", "🆕"], ["print", "Chop etish", "🖨️"], ["help", "Yordam", "🆘"]], [["New", "new"], ["Print", "print"], ["Help", "help"]]),
        q("«Edit» menyusida nima bo'ladi?", ["Tahrirlash buyruqlari (nusxa, qo'yish)", "Musiqa", "O'yinlar", "Ob-havo"], 0),
        q("«View» nima degani?", ["Ko'rinish", "Saqlash", "Yangi", "Yopish"], 0),
        q("Yangi hujjat yaratish uchun qaysi so'zni bosasan?", ["New", "Close", "Help", "Edit"], 0),
      ],
    },
    {
      id: "e02-tahrirlash",
      title: "Tahrirlash buyruqlari",
      emoji: "✂️",
      description: "2-kun. Copy, Paste, Cut, Undo, Delete…",
      steps: [
        text("✂️", "Matn bilan ishlash", `| Inglizcha | Ma'nosi | Tugma |
|---|---|---|
| **Copy** | Nusxa olish | Ctrl+C |
| **Paste** | Qo'yish | Ctrl+V |
| **Cut** | Kesib olish | Ctrl+X |
| **Undo** | Bekor qilish | Ctrl+Z |
| **Redo** | Qaytadan qilish | Ctrl+Y |
| **Delete** | O'chirish | Del |
| **Select all** | Hammasini belgilash | Ctrl+A |
| **Find** | Qidirish | Ctrl+F |
| **Replace** | Almashtirish | Ctrl+H |

> Klaviatura yorliqlari ham shu so'zlardan: **C**opy, **F**ind, **A**ll.`),
        q("«Copy» nima degani?", ["Nusxa olish", "Qo'yish", "O'chirish", "Qidirish"], 0),
        q("«Paste» nima degani?", ["Kesish", "Qo'yish", "Saqlash", "Yopish"], 1),
        q("«Undo» nima qiladi?", ["Oxirgi harakatni bekor qiladi", "Hammasini o'chiradi", "Chop etadi", "Saqlaydi"], 0),
        q("«Delete» nima degani?", ["O'chirish", "Ochish", "Nusxa", "Yangi"], 0),
        q("Matnda so'zni topish uchun qaysi buyruq?", ["Find", "Cut", "Redo", "Paste"], 0),
        sort("Buyruq va tarjima", [["cut", "Kesib olish", "✂️"], ["all", "Hammasini belgilash", "🔲"], ["rep", "Almashtirish", "🔁"]], [["Cut", "cut"], ["Select all", "all"], ["Replace", "rep"]]),
        q("Ctrl+F dagi F qaysi so'zdan olingan?", ["Find", "File", "Fast", "Font"], 0),
        q("«Redo» nima qiladi?", ["Bekor qilingan harakatni qaytadan qiladi", "O'chiradi", "Nusxa oladi", "Yopadi"], 0),
      ],
    },
    {
      id: "e03-internet",
      title: "Internet so'zlari",
      emoji: "🌐",
      description: "3-kun. Download, Upload, Link, Search, Browser…",
      steps: [
        text("🌐", "Onlayn lug'at", `| Inglizcha | Ma'nosi |
|---|---|
| **Download** | Yuklab olish (internetdan kompyuterga) ⬇️ |
| **Upload** | Yuklash (kompyuterdan internetga) ⬆️ |
| **Link** | Havola |
| **Search** | Qidiruv |
| **Browser** | Brauzer |
| **Website** | Veb-sayt |
| **Online / Offline** | Tarmoqda / tarmoqdan tashqari |
| **Share** | Ulashish |
| **Wi-Fi** | Simsiz internet |`),
        q("Internetdan faylni kompyuterga olish — bu…", ["Download", "Upload", "Share", "Search"], 0),
        q("Rasmni Telegram'ga yuborish (kompyuterdan internetga) — bu…", ["Upload", "Download", "Offline", "Link"], 0),
        q("«Link» nima degani?", ["Havola", "Parol", "Rasm", "Papka"], 0),
        q("«Search» nima degani?", ["Qidiruv", "Saqlash", "Ulashish", "Yopish"], 0),
        q("«Offline» nima degani?", ["Internetsiz, tarmoqdan tashqari", "Internetda", "Tezkor", "Yangi"], 0),
        q("«Share» tugmasi nima qiladi?", ["Ulashadi", "O'chiradi", "Yashiradi", "Chop etadi"], 0),
        sort("Download yoki Upload?", [["down", "Download ⬇️", "⬇️"], ["up", "Upload ⬆️", "⬆️"]], [["O'yinni internetdan olish", "down"], ["Musiqani saytdan olish", "down"], ["Videoni YouTube'ga joylash", "up"], ["Rasmni Google Drive'ga yuklash", "up"]]),
        q("Chrome va Edge — bu…", ["Browser", "Website", "Link", "Download"], 0),
      ],
    },
    {
      id: "e04-sozlamalar",
      title: "Sozlamalar va hisob",
      emoji: "⚙️",
      description: "4-kun. Settings, Account, Password, Log in…",
      steps: [
        text("⚙️", "Hisobingni boshqar", `| Inglizcha | Ma'nosi |
|---|---|
| **Settings** | Sozlamalar |
| **Account** | Hisob (akkaunt) |
| **Username** | Foydalanuvchi nomi (login) |
| **Password** | Parol |
| **Sign up** | Ro'yxatdan o'tish |
| **Log in / Sign in** | Kirish |
| **Log out / Sign out** | Chiqish |
| **Profile** | Profil |
| **Privacy** | Maxfiylik |
| **Notifications** | Bildirishnomalar |`),
        q("«Password» nima degani?", ["Parol", "Login", "Profil", "Sozlama"], 0),
        q("Birinchi marta saytda hisob ochish — bu…", ["Sign up", "Log out", "Settings", "Privacy"], 0),
        q("Hisobdan chiqish tugmasi qaysi?", ["Log out", "Log in", "Sign up", "Profile"], 0),
        q("«Settings» nima degani?", ["Sozlamalar", "Xabarlar", "Rasmlar", "Do'kon"], 0),
        q("«Privacy» bo'limida nima sozlanadi?", ["Maxfiylik: kim nimani ko'radi", "Rang", "Musiqa", "O'yin darajasi"], 0),
        q("«Notifications» nima?", ["Bildirishnomalar", "Parollar", "Fayllar", "Do'stlar"], 0),
        sort("So'z va ma'no", [["user", "Foydalanuvchi nomi", "👤"], ["acc", "Hisob", "🗂️"], ["in", "Kirish", "🔑"]], [["Username", "user"], ["Account", "acc"], ["Log in", "in"]]),
        q("Zuko'da «Profil» inglizcha qanday?", ["Profile", "Password", "Privacy", "Print"], 0),
      ],
    },
    {
      id: "e05-xabarlar",
      title: "Oynalar va xabarlar",
      emoji: "💬",
      description: "5-kun. Error, Warning, OK, Cancel, Loading…",
      steps: [
        text("💬", "Kompyuter senga nima deyapti?", `| Inglizcha | Ma'nosi |
|---|---|
| **Error** | Xato ❌ |
| **Warning** | Ogohlantirish ⚠️ |
| **Success** | Muvaffaqiyat ✅ |
| **OK** | Tasdiqlash |
| **Cancel** | Bekor qilish |
| **Yes / No** | Ha / Yo'q |
| **Loading…** | Yuklanmoqda… |
| **Update** | Yangilash |
| **Are you sure?** | Ishonchingiz komilmi? |
| **Not found (404)** | Topilmadi |

> «Error» ko'rsang — qo'rqma, o'qi! Xabar ko'pincha nima bo'lganini aytadi.`),
        q("«Error» nima degani?", ["Xato", "Muvaffaqiyat", "Yuklanmoqda", "Ha"], 0),
        q("«Cancel» tugmasi nima qiladi?", ["Bekor qiladi", "Tasdiqlaydi", "O'chiradi", "Saqlaydi"], 0),
        q("«Loading…» nima degani?", ["Yuklanmoqda", "Xato", "Tugadi", "O'chdi"], 0),
        q("«Are you sure you want to delete?» nima so'rayapti?", ["O'chirishga ishonchingiz komilmi?", "Saqlaysizmi?", "Yangi fayl ochasizmi?", "Chiqasizmi?"], 0),
        q("Saytda «404 Not found» chiqdi. Bu nima?", ["Sahifa topilmadi", "Hammasi yaxshi", "Parol to'g'ri", "Yangi xabar"], 0),
        sort("Xabar turi", [["err", "Xato", "❌"], ["warn", "Ogohlantirish", "⚠️"], ["ok", "Muvaffaqiyat", "✅"]], [["Error", "err"], ["Warning", "warn"], ["Success", "ok"]]),
        q("«Update available» nima degani?", ["Yangilanish mavjud", "Xato bor", "Internet yo'q", "Fayl o'chdi"], 0),
        q("Ekranda «Error» chiqsa, birinchi nima qilish kerak?", ["Xabarni o'qib tushunish", "Kompyuterni urish", "Darhol yopish", "Yig'lash"], 0),
      ],
    },
    {
      id: "e06-qurilmalar",
      title: "Qurilmalar va qismlar",
      emoji: "🖥️",
      description: "6-kun. Keyboard, Mouse, Screen, Battery…",
      steps: [
        text("🖥️", "Kompyuter a'zolari inglizcha", `| Inglizcha | Ma'nosi |
|---|---|
| **Keyboard** | Klaviatura |
| **Mouse** | Sichqoncha |
| **Screen / Monitor** | Ekran |
| **Speaker** | Kolonka |
| **Headphones** | Quloqchin |
| **Battery** | Batareya |
| **Charger** | Quvvatlagich |
| **Storage** | Xotira (saqlash joyi) |
| **Camera** | Kamera |
| **Printer** | Printer |`),
        q("«Keyboard» nima?", ["Klaviatura", "Sichqoncha", "Ekran", "Kolonka"], 0),
        q("«Battery low» nima degani?", ["Batareya kam qoldi", "Batareya to'la", "Ekran sindi", "Internet tez"], 0),
        q("«Charger» nima?", ["Quvvatlagich", "Quloqchin", "Kamera", "Printer"], 0),
        q("«Headphones» nima?", ["Quloqchin", "Kolonka", "Mikrofon", "Klaviatura"], 0),
        q("«Storage is full» nima degani?", ["Xotira to'ldi", "Batareya to'ldi", "Ekran yorqin", "Wi-Fi bor"], 0),
        sort("Tarjimani top", [["mouse", "Sichqoncha", "🖱️"], ["screen", "Ekran", "🖥️"], ["spk", "Kolonka", "🔊"]], [["Mouse", "mouse"], ["Screen", "screen"], ["Speaker", "spk"]]),
        q("Telefonda suratga olish uchun qaysi ilova?", ["Camera", "Battery", "Keyboard", "Storage"], 0),
        q("Kompyuter sichqonchasi inglizcha qanday?", ["Mouse", "Mice", "Cat", "Key"], 0),
      ],
    },
    {
      id: "e07-ai-sozlari",
      title: "AI va dasturlash so'zlari",
      emoji: "🤖",
      description: "7-kun. Prompt, Code, Bug, App, Data…",
      steps: [
        text("🤖", "Kelajak tili", `| Inglizcha | Ma'nosi |
|---|---|
| **AI (Artificial Intelligence)** | Sun'iy intellekt |
| **Prompt** | AI'ga ko'rsatma |
| **Code** | Kod |
| **Bug** | Dasturdagi xato |
| **Debug** | Xatoni tuzatish |
| **App** | Ilova |
| **Data** | Ma'lumot |
| **Algorithm** | Algoritm |
| **Developer** | Dasturchi |
| **User** | Foydalanuvchi |`),
        q("«Bug» dasturlashda nima?", ["Xato", "Hasharot o'yini", "Yangi ilova", "Parol"], 0),
        q("«Prompt» nima?", ["AI'ga yozilgan ko'rsatma", "Kompyuter qismi", "Rasm", "Fayl"], 0),
        q("«Developer» kim?", ["Dasturchi", "O'quvchi", "Haydovchi", "Shifokor"], 0),
        q("AI nimaning qisqartmasi?", ["Artificial Intelligence", "Apple Internet", "Auto Image", "All Information"], 0),
        q("«User» kim?", ["Foydalanuvchi", "Server", "Dastur", "Virus"], 0),
        q("«Debug» nima qilish?", ["Xatoni topib tuzatish", "Kod o'chirish", "Kompyuter sotish", "O'yin o'ynash"], 0),
        sort("So'z va ma'no", [["app", "Ilova", "📱"], ["data", "Ma'lumot", "📊"], ["code", "Kod", "💻"]], [["App", "app"], ["Data", "data"], ["Code", "code"]]),
        q("«Algorithm» nima?", ["Aniq va tartibli qadamlar", "Rasm", "Qo'shiq", "Parol"], 0),
      ],
    },
    {
      id: "e08-yakuniy",
      title: "Yakuniy sinov: IT poliglot",
      emoji: "🗣️",
      description: "8-kun. Barcha so'zlar bo'yicha test",
      steps: [
        text("🗣️", "Qancha so'z o'rganding?", `Bu kursda 70 dan ortiq IT so'zini o'rganding:
- **Menyu:** File, Edit, View, Save, Open…
- **Tahrirlash:** Copy, Paste, Cut, Undo…
- **Internet:** Download, Upload, Link, Share…
- **Hisob:** Settings, Password, Log in…
- **Xabarlar:** Error, Warning, Cancel, Loading…
- **Qurilmalar:** Keyboard, Mouse, Battery…
- **AI:** Prompt, Bug, Developer…

Telefoningning tilini bir kunga inglizchaga o'tkazib ko'r — qancha so'z tanish ekan! 😉`),
        q("«Save» va «Delete» tarjimasi?", ["Saqlash va o'chirish", "Ochish va yopish", "Nusxa va qo'yish", "Kirish va chiqish"], 0),
        q("«Upload» nima?", ["Internetga yuklash", "Internetdan olish", "O'chirish", "Qidirish"], 0),
        q("«Log in» nima?", ["Kirish", "Chiqish", "Ro'yxatdan o'tish", "Sozlamalar"], 0),
        q("«Warning» nima?", ["Ogohlantirish", "Muvaffaqiyat", "Xato", "Yuklanmoqda"], 0),
        q("«Undo» qaysi tugma bilan?", ["Ctrl+Z", "Ctrl+C", "Ctrl+V", "Ctrl+S"], 0),
        q("«Bug» nima?", ["Dasturdagi xato", "Yangi tugma", "Ilova nomi", "Internet"], 0),
        sort("Qaysi guruhga tegishli?", [["dev", "Qurilma", "🖥️"], ["act", "Buyruq", "▶️"]], [["Keyboard", "dev"], ["Battery", "dev"], ["Copy", "act"], ["Download", "act"]]),
        q("«Are you sure?» ga «Cancel» bosilsa nima bo'ladi?", ["Harakat bekor qilinadi", "Harakat bajariladi", "Kompyuter o'chadi", "Fayl saqlanadi"], 0),
      ],
    },
  ],
};
