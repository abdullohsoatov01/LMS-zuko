import { UZ_WORDS } from "./typing-words";
import { BIGRAM_DRILLS, BIGRAM_WORDS, CODE_LINES, IT_WORDS, PROVERBS, PUNCT_SENTENCES, SENTENCES, TOP_WORDS, TWISTERS } from "./typing-texts";

/**
 * Touch-typing course: the keyboard, which finger presses each key, and lessons that add a couple
 * of keys at a time (home row → top row → bottom row → Shift → o'/g' → digits → sentences).
 */

export type Finger = "lp" | "lr" | "lm" | "li" | "ri" | "rm" | "rr" | "rp" | "th";

export const FINGER_NAME: Record<Finger, string> = {
  lp: "chap jimjiloq",
  lr: "chap nomsiz",
  lm: "chap o'rta",
  li: "chap ko'rsatkich",
  ri: "o'ng ko'rsatkich",
  rm: "o'ng o'rta",
  rr: "o'ng nomsiz",
  rp: "o'ng jimjiloq",
  th: "bosh barmoq",
};

/** One colour per finger (left and right mirror each other). */
export const FINGER_COLOR: Record<Finger, string> = {
  lp: "#f472b6",
  lr: "#a78bfa",
  lm: "#60a5fa",
  li: "#34d399",
  ri: "#fbbf24",
  rm: "#60a5fa",
  rr: "#a78bfa",
  rp: "#f472b6",
  th: "#ff6a13",
};

export type KeyDef = { key: string; shift?: string; finger: Finger; wide?: number; home?: boolean };

const row = (keys: string, shifted: string, fingers: Finger[], homeKeys = ""): KeyDef[] =>
  [...keys].map((k, i) => ({ key: k, shift: shifted[i], finger: fingers[i], home: homeKeys.includes(k) }));

/** US QWERTY, the layout every Uzbek Latin keyboard uses. */
export const KEYBOARD: KeyDef[][] = [
  row("`1234567890-=", "~!@#$%^&*()_+", ["lp", "lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp", "rp", "rp"]),
  row("qwertyuiop[]", "QWERTYUIOP{}", ["lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp", "rp", "rp"]),
  row("asdfghjkl;'", "ASDFGHJKL:\"", ["lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp", "rp"], "asdfjkl;"),
  row("zxcvbnm,./", "ZXCVBNM<>?", ["lp", "lr", "lm", "li", "li", "ri", "ri", "rm", "rr", "rp"]),
];

const byChar = new Map<string, { def: KeyDef; shift: boolean }>();
for (const r of KEYBOARD)
  for (const d of r) {
    byChar.set(d.key, { def: d, shift: false });
    if (d.shift) byChar.set(d.shift, { def: d, shift: true });
  }

/** Which key and finger type a character, and whether Shift is needed (pressed by the other hand). */
export function keyFor(ch: string): { key: string; finger: Finger; shift: "left" | "right" | null } | null {
  if (ch === " ") return { key: " ", finger: "th", shift: null };
  const found = byChar.get(ch);
  if (!found) return null;
  const left = found.def.finger.startsWith("l");
  return { key: found.def.key, finger: found.def.finger, shift: found.shift ? (left ? "right" : "left") : null };
}

export type LessonKind =
  | "keys"
  | "words"
  | "shift"
  | "digits"
  | "text"
  | "race"
  | "sprint"
  | "bigrams"
  | "punct"
  | "common"
  | "proverbs"
  | "twisters"
  | "code"
  | "weak";
export type Lesson = {
  /** Stable id: results are stored as «lesson-<id>», so ids never change; the course order is LESSON_ORDER. */
  id: number;
  title: string;
  /** Keys this lesson introduces (empty for practice lessons). */
  keys: string;
  kind: LessonKind;
  /** What to do with the hands, shown before the lesson. */
  tip: string;
  /** Speed lessons: pass needs at least this many words per minute (a ghost cat races at this speed). */
  goalWpm?: number;
};

/** A sprint lasts this long; the score is how fast you typed in it. */
export const SPRINT_SECONDS = 60;

export const LESSONS: Lesson[] = [
  { id: 1, title: "F va J — tayanch tugmalar", keys: "fj", kind: "keys", tip: "Ko'rsatkich barmoqlarni F va J ga qo'ying. Bu tugmalarda kichik bo'rtiq bor — qaramasdan topasiz. Bosh barmoqlar probelda." },
  { id: 2, title: "D va K", keys: "dk", kind: "keys", tip: "O'rta barmoqlar D va K da. Bosgandan keyin barmoq yana o'z joyiga qaytadi." },
  { id: 3, title: "S va L", keys: "sl", kind: "keys", tip: "Nomsiz barmoqlar S va L da. Klaviaturaga qaramang — ekrandagi klaviaturaga qarang." },
  { id: 4, title: "A va ;", keys: "a;", kind: "keys", tip: "Jimjiloq barmoqlar A va ; da. Endi 8 ta barmoq asosiy qatorda turibdi — bu sizning «uy»ingiz." },
  { id: 5, title: "G va H", keys: "gh", kind: "keys", tip: "G ni chap, H ni o'ng ko'rsatkich bilan bosing: barmoqni yon tomonga cho'zib, yana F/J ga qaytaring." },
  { id: 6, title: "Asosiy qator: so'zlar", keys: "", kind: "words", tip: "Faqat asosiy qatordagi harflardan so'zlar. Shoshilmang — avval aniqlik, keyin tezlik." },
  { id: 7, title: "E va I", keys: "ei", kind: "keys", tip: "E — chap o'rta barmoq D dan yuqoriga. I — o'ng o'rta barmoq K dan yuqoriga." },
  { id: 8, title: "R va U", keys: "ru", kind: "keys", tip: "R — chap ko'rsatkich F dan yuqoriga. U — o'ng ko'rsatkich J dan yuqoriga." },
  { id: 9, title: "T va Y", keys: "ty", kind: "keys", tip: "T va Y ham ko'rsatkich barmoqlar: biroz chetga va yuqoriga cho'ziling." },
  { id: 10, title: "O va W", keys: "ow", kind: "keys", tip: "O — o'ng nomsiz barmoq L dan yuqoriga. W — chap nomsiz barmoq S dan yuqoriga." },
  { id: 11, title: "Q va P", keys: "qp", kind: "keys", tip: "Q va P — jimjiloq barmoqlar. O'zbekchada Q juda ko'p uchraydi!" },
  { id: 12, title: "Yuqori qator: so'zlar", keys: "", kind: "words", tip: "Asosiy va yuqori qator harflaridan so'zlar. Har gal barmoqni «uy»ga qaytaring." },
  { id: 13, title: "V va M", keys: "vm", kind: "keys", tip: "V — chap ko'rsatkich F dan pastga. M — o'ng ko'rsatkich J dan pastga." },
  { id: 14, title: "B va N", keys: "bn", kind: "keys", tip: "B va N — ko'rsatkich barmoqlar, pastga va o'rtaga cho'ziling." },
  { id: 15, title: "C va vergul", keys: "c,", kind: "keys", tip: "C — chap o'rta barmoq D dan pastga. Vergul — o'ng o'rta barmoq K dan pastga." },
  { id: 16, title: "X va nuqta", keys: "x.", kind: "keys", tip: "X — chap nomsiz barmoq. Nuqta — o'ng nomsiz barmoq L dan pastga." },
  { id: 17, title: "Z va apostrof: o' g'", keys: "z'", kind: "keys", tip: "Apostrof (') — o'ng jimjiloq barmoq. U bilan o' va g' yoziladi: o + ' = o', g + ' = g'." },
  { id: 18, title: "Pastki qator: so'zlar", keys: "", kind: "words", tip: "Endi barcha harflar sizniki! Haqiqiy o'zbekcha so'zlar." },
  { id: 19, title: "Bosh harflar — Shift", keys: "", kind: "shift", tip: "Bosh harf: Shift ni BOSHQA qo'lning jimjiloq barmog'i bilan ushlab, harfni bosing. A uchun — o'ng Shift." },
  { id: 20, title: "Raqamlar", keys: "1234567890", kind: "digits", tip: "Raqamlar eng yuqori qatorda. Har raqamni o'z barmog'i bosadi — rangiga qarang." },
  { id: 21, title: "Gaplar", keys: "", kind: "text", tip: "Haqiqiy gaplar: bosh harf, vergul, nuqta. Siz endi o'n barmoq bilan yozyapsiz! 🎉" },
  // Games and speed (added later, slotted into the course by LESSON_ORDER).
  { id: 22, title: "Poyga: asosiy qator", keys: "", kind: "race", goalWpm: 8, tip: "Arvoh mushukdan oldin marraga yet! U 8 WPM tezlikda yuguradi." },
  { id: 23, title: "Poyga: yuqori qator", keys: "", kind: "race", goalWpm: 10, tip: "Arvoh endi 10 WPM. Barmoqlar «uy»dan uzoqlashmasin." },
  { id: 24, title: "Harf juftlari: sh ch ng o' g'", keys: "", kind: "bigrams", tip: "O'zbekchada eng ko'p uchraydigan juftlar. Ularni bir harakatda yozishga o'rgan." },
  { id: 25, title: "Poyga: hamma harflar", keys: "", kind: "race", goalWpm: 12, tip: "Hamma harflar sizniki. Arvoh — 12 WPM." },
  { id: 26, title: "Belgilar: ? ! : - ( )", keys: "?!:-()", kind: "punct", tip: "? ! : ( ) — Shift bilan. Shift'ni boshqa qo'l bosadi." },
  { id: 27, title: "Eng ko'p so'zlar", keys: "", kind: "common", tip: "100 ta eng ko'p ishlatiladigan so'z. Ularni tez yozsang — hammasini tez yozasan." },
  { id: 28, title: "Maqollar", keys: "", kind: "proverbs", tip: "Xalq maqollari. Yozib, ma'nosini ham o'yla 🙂" },
  { id: 29, title: "Tezlik: 15 WPM", keys: "", kind: "race", goalWpm: 15, tip: "Arvohni quv! 15 WPM — o'tish uchun shu tezlik kerak." },
  { id: 30, title: "1 daqiqalik sprint", keys: "", kind: "sprint", tip: "60 soniya — iloji boricha ko'p va to'g'ri yoz. ⭐ 10 / 20 / 30 WPM." },
  { id: 31, title: "Tez aytishlar", keys: "", kind: "twisters", tip: "Til buriladigan gaplar — barmoq ham buriladi! Shoshilmasdan boshla." },
  { id: 32, title: "Tezlik: 20 WPM", keys: "", kind: "race", goalWpm: 20, tip: "20 WPM — qo'lda yozganingdan tezroq!" },
  { id: 33, title: "IT so'zlari va kod", keys: "", kind: "code", tip: "Dasturchilar yozadigan so'zlar va kod qatorlari: ( ) \" : = ham bor." },
  { id: 34, title: "Tezlik: 25 WPM", keys: "", kind: "race", goalWpm: 25, tip: "25 WPM. Qaramasdan yozasan — endi ritmni ushla." },
  { id: 35, title: "Zaif harflarim", keys: "", kind: "weak", tip: "Siz eng ko'p adashgan harflar. Har safar yangicha — xato kamaygan sari matn o'zgaradi." },
  { id: 36, title: "Tezlik: 30 WPM", keys: "", kind: "race", goalWpm: 30, tip: "30 WPM — kattalarning o'rtacha tezligi!" },
  { id: 37, title: "Tezlik: 35 WPM", keys: "", kind: "race", goalWpm: 35, tip: "35 WPM. Ko'zlar matnda, barmoqlar o'z-o'zidan." },
  { id: 38, title: "Usta: 40 WPM", keys: "", kind: "race", goalWpm: 40, tip: "Oxirgi bosqich! 40 WPM — haqiqiy klaviatura ustasi. 🏆" },
];

/** The course order (ids). New lessons sit next to the row they practise. */
export const LESSON_ORDER = [1, 2, 3, 4, 5, 6, 22, 7, 8, 9, 10, 11, 12, 23, 13, 14, 15, 16, 17, 18, 24, 25, 19, 20, 26, 21, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38];
export const COURSE: Lesson[] = LESSON_ORDER.map((id) => LESSONS.find((l) => l.id === id)!);

export const SECTIONS: { title: string; ids: number[] }[] = [
  { title: "🏠 Asosiy qator", ids: [1, 2, 3, 4, 5, 6, 22] },
  { title: "⬆️ Yuqori qator", ids: [7, 8, 9, 10, 11, 12, 23] },
  { title: "⬇️ Pastki qator", ids: [13, 14, 15, 16, 17, 18, 24, 25] },
  { title: "✍️ Ustalik", ids: [19, 20, 26, 21, 27, 28] },
  { title: "🚀 Tezlik", ids: [29, 30, 31, 32, 33, 34, 35, 36, 37, 38] },
];

/** The lesson before / after this one in the course (unlocking goes by this). */
export const prevLesson = (id: number) => COURSE[LESSON_ORDER.indexOf(id) - 1] ?? null;
export const nextLesson = (id: number) => COURSE[LESSON_ORDER.indexOf(id) + 1] ?? null;
/**
 * Open when the lesson before it is passed — or it was already passed, or (for the first 21 lessons) the old
 * course's previous lesson was: students who were mid-course before the new lessons came keep their place.
 */
export function isUnlocked(id: number, stars: Map<number, number>) {
  const passed = (x: number) => (stars.get(x) ?? 0) > 0;
  const prev = prevLesson(id);
  return !prev || passed(prev.id) || passed(id) || (id <= 21 && passed(id - 1));
}
/** 1-based place in the course, for «12-dars». */
export const lessonNo = (id: number) => LESSON_ORDER.indexOf(id) + 1;

/** Letters a student may use at a lesson: everything introduced so far in the course. */
export function allowedKeys(lessonId: number) {
  return COURSE.slice(0, LESSON_ORDER.indexOf(lessonId) + 1)
    .map((l) => l.keys)
    .join("");
}

const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const shuffle = <T,>(list: T[]) => [...list].sort(() => Math.random() - 0.5);

/** Extra Uzbek words made of few letters, so the early (home-row) lessons have real words too. */
const EARLY_WORDS = ["dala", "asal", "jala", "salla", "saf", "sal", "hal", "kal", "alla", "hafsala", "shkaf", "lak", "jajji", "sakla", "kalla", "fa"];

/** Real words that use only the given letters (apostrophe allowed when it is). */
function wordsWith(letters: string) {
  const set = new Set(letters);
  return [...EARLY_WORDS, ...UZ_WORDS].filter((w) => w.length >= 2 && [...w.toLowerCase()].every((c) => set.has(c === "’" ? "'" : c))).map((w) => w.replace("’", "'"));
}

const DEFAULT_WEAK = "qxg'o'z";

/** The text of one run of a lesson (fresh every time, so it can be repeated). `weak`: the student's most-missed letters. */
export function lessonText(lesson: Lesson, weak = ""): string {
  const allowed = allowedKeys(lesson.id);
  const letters = allowed.replace(/[^a-z']/g, "");
  const allLetters = "abcdefghijklmnopqrstuvwxyz'";
  if (lesson.kind === "text") return shuffle(SENTENCES).slice(0, 3).join(" ");
  if (lesson.kind === "race") {
    // Early races only use the rows learned so far; from «all letters» on, real sentences.
    if (letters.length < allLetters.length) return Array.from({ length: 16 }, () => pick(wordsWith(letters))).join(" ");
    const n = (lesson.goalWpm ?? 15) >= 25 ? 4 : 3;
    return shuffle(SENTENCES).slice(0, n).join(" ");
  }
  if (lesson.kind === "sprint") return shuffle(SENTENCES).join(" ");
  if (lesson.kind === "bigrams") return [...shuffle(BIGRAM_DRILLS).slice(0, 4), ...shuffle(BIGRAM_WORDS).slice(0, 14)].join(" ");
  if (lesson.kind === "punct") return shuffle(PUNCT_SENTENCES).slice(0, 5).join(" ");
  if (lesson.kind === "common") return Array.from({ length: 30 }, () => pick(TOP_WORDS)).join(" ");
  if (lesson.kind === "proverbs") return shuffle(PROVERBS).slice(0, 5).join(" ");
  if (lesson.kind === "twisters") return shuffle(TWISTERS).slice(0, 3).join(" ");
  if (lesson.kind === "code") return [...shuffle(IT_WORDS).slice(0, 10), ...shuffle(CODE_LINES).slice(0, 4)].join(" ");
  if (lesson.kind === "weak") {
    const keys = [...new Set([...(weak || DEFAULT_WEAK)].filter((c) => allLetters.includes(c)))].slice(0, 5);
    const pool = [...UZ_WORDS, ...TOP_WORDS, ...BIGRAM_WORDS].map((w) => w.replace("’", "'")).filter((w) => keys.some((k) => w.includes(k)));
    const drills = keys.filter((k) => k !== "'").map((k) => `${k}${k} ${k}a${k}`);
    return [...drills, ...shuffle([...new Set(pool)]).slice(0, 18)].join(" ");
  }
  if (lesson.kind === "digits") {
    const groups = Array.from({ length: 14 }, () => Array.from({ length: 2 + Math.floor(Math.random() * 3) }, () => pick([..."1234567890"])).join(""));
    const words = shuffle(wordsWith(letters)).slice(0, 6);
    return shuffle([...groups, ...words]).join(" ");
  }
  if (lesson.kind === "shift") {
    const words = shuffle(wordsWith(letters)).slice(0, 18);
    return words.map((w, i) => (i % 2 === 0 ? w[0].toUpperCase() + w.slice(1) : w)).join(" ");
  }
  if (lesson.kind === "words") {
    const pool = wordsWith(letters);
    return Array.from({ length: 22 }, () => pick(pool.length ? pool : [letters])).join(" ");
  }
  // A keys lesson: drills of the new keys, then mixes with the old ones, then real words.
  const fresh = [...lesson.keys];
  const drills = fresh.flatMap((k) => [k.repeat(3), k.repeat(3)]);
  drills.push(...Array.from({ length: 4 }, () => Array.from({ length: 3 }, () => pick(fresh)).join("")));
  const mixes = Array.from({ length: 8 }, () =>
    Array.from({ length: 3 + Math.floor(Math.random() * 2) }, (_, i) => (i % 2 === 0 ? pick(fresh) : pick([...letters || fresh.join("")]))).join(""),
  );
  const real = shuffle(wordsWith(letters).filter((w) => fresh.some((k) => w.includes(k)))).slice(0, 8);
  return [...drills, ...mixes, ...real].join(" ");
}

/**
 * Stars for a finished run. Letter lessons: accuracy decides (first be right, then fast).
 * Speed lessons: you need the goal speed too; +5 / +10 WPM over it gives more stars. Sprint: 10 / 20 / 30 WPM.
 */
export function starsFor(accuracy: number, lesson?: Lesson, wpm = 0) {
  if (accuracy < PASS_ACCURACY) return 0;
  if (lesson?.goalWpm) {
    if (wpm < lesson.goalWpm) return 0;
    return wpm >= lesson.goalWpm + 10 && accuracy >= 95 ? 3 : wpm >= lesson.goalWpm + 5 ? 2 : 1;
  }
  if (lesson?.kind === "sprint") return wpm >= 30 ? 3 : wpm >= 20 ? 2 : wpm >= 10 ? 1 : 0;
  return accuracy >= 98 ? 3 : accuracy >= 95 ? 2 : 1;
}

export const PASS_ACCURACY = 90;
export const LESSON_XP = 10;
export const lessonTag = (id: number) => `lesson-${id}`;
