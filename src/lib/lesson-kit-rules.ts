import type { Lesson } from "../content/types";

/**
 * «Mavzu to'plami» — for every topic of the course, made once by the AI and kept in Storage:
 *  - knowledge: what the topic really is and how it works inside, what the kids must really learn,
 *    myths, the tricky questions kids ask (with answers), where it is used in real life;
 *  - slides: a ready presentation for the lesson, with what the teacher says on each slide.
 * Pure module (relative imports only): the site and the local build script both use it.
 */

export type KitConcept = { term: string; what: string; how: string; example: string };
export type KitKnowledge = {
  essence: string;
  concepts: KitConcept[];
  mustTeach: string[];
  myths: { myth: string; truth: string }[];
  faq: { q: string; a: string }[];
  realLife: string[];
};

export type SlideKind = "cover" | "hook" | "concept" | "compare" | "steps" | "example" | "task" | "quiz" | "win";
export type SlideCol = { title: string; points: string[] };
export type Slide = {
  kind: SlideKind;
  title: string;
  sub?: string;
  emoji?: string;
  points?: string[];
  left?: SlideCol;
  right?: SlideCol;
  /** A big number or a short phrase shown huge (a fact). */
  big?: string;
  /** What the teacher says on this slide. */
  notes?: string;
};

export type LessonKit = { lessonId: string; knowledge: KitKnowledge; slides: Slide[]; generatedAt: string };
export type MethodPlan = { week: string; hook: string; plan: string };

export const KIT_MODEL = "openai/gpt-oss-120b";
export const kitPath = (lessonId: string) => `kits/${lessonId}.json`;

/** The lesson's own text and test questions (what the kids solve at the end). */
export function lessonRecap(lesson: Lesson, max = 2200) {
  return lesson.steps
    .map((s) => (s.type === "text" ? `${s.title ?? ""} ${s.body}` : "question" in s ? `Test savoli: ${s.question}` : ""))
    .filter(Boolean)
    .join("\n")
    .slice(0, max);
}

const KNOW_SYSTEM = `Sen — kuchli IT mutaxassisi va 12–17 yoshli o'quvchilar uchun metodist. Ustoz darsga chuqur tayyor bo'lishi uchun mavzuni TUBDAN tushuntirib berasan.
Chuqur o'yla: bu mavzuda bolalar aslida nimani bilishi va QILA OLISHI kerak? Narsa aslida nima, ichida qanday ishlaydi? Bolalar qanday savollar beradi?
Qoidalar:
- Faqat o'zbek tilida (lotin yozuvida). Aniq, to'g'ri, amaliy. Umumiy, suvli gaplar yozma. Faktlarda adashma — ishonchsiz bo'lsang yozma.
- Metodika rejasiga va dars matniga tayan — o'sha mavzudan chetga chiqma.
- «how» — ichki mexanizm: qanday ishlaydi va NEGA aynan shunday (o'quvchi tushunadigan darajada, lekin to'g'ri). Faqat ta'rifni takrorlama.
- «example» — hayotiy yoki ekranda ko'rsatsa bo'ladigan aniq misol (kod, formula, prompt bo'lsa — aynan yozib ber).
- concepts ichida 1–2 tasi darsdan BIR QADAM CHUQURROQ bo'lsin: ustoz bilishi shart, kuchli o'quvchi so'raydi (masalan, keng tarqalgan xatolar va ularning sababi, ichki ishlash tamoyili, professional usul).
- mustTeach — tekshirsa bo'ladigan ko'nikma: «... qila oladi» (bilish emas, qilish).
- faq — o'quvchilar haqiqatan beradigan qiyin/qiziq savollar va ustoz aytadigan qisqa to'g'ri javob; kamida bittasi tipik xato haqida.
Javobni FAQAT shu JSON ko'rinishida ber:
{"essence":"2–3 gap: bu mavzu aslida nima va nega muhim","concepts":[{"term":"tushuncha","what":"aslida nima (1–2 gap)","how":"qanday ishlaydi (2–3 gap)","example":"aniq misol"}],"mustTeach":["dars oxirida o'quvchi QILA OLADIGAN aniq ko'nikma"],"myths":[{"myth":"noto'g'ri tasavvur","truth":"aslida qanday"}],"faq":[{"q":"o'quvchi savoli","a":"ustoz javobi"}],"realLife":["bu bilim hayotda/kasbda qayerda ishlatiladi"]}
concepts: 4–6 ta. mustTeach: 4–6 ta. myths: 2–3 ta. faq: 4–6 ta. realLife: 2–4 ta.`;

const SLIDES_SYSTEM = `Sen — taqdimot dizayneri va IT o'qituvchisi. 12–17 yoshli o'quvchilarga 50 daqiqalik dars uchun JONLI, qisqa va chiroyli taqdimot slaydlarini tuzasan.
Qoidalar:
- Faqat o'zbek tilida (lotin yozuvida). Slaydda KAM matn: sarlavha 2–6 so'z, har bir band 3–9 so'z. Uzun gap faqat «notes»da (ustoz nima deydi).
- Dars tuzilmasiga amal qil: muqova → qiziqtiruvchi savol → tushunchalar → taqqoslash/misol → qadamlar (demo) → topshiriq → mini-test → g'alaba.
- Har bir slaydga mos bitta emoji.
- Slayd turlari (kind):
  cover: {title, sub} — dars nomi va bir gaplik va'da
  hook: {title, big?, sub?} — qiziqtiruvchi savol yoki hayratli fakt (big — katta raqam yoki qisqa ibora)
  concept: {title, points[3–4], big?} — bitta tushuncha
  compare: {title, left{title,points[2–4]}, right{title,points[2–4]}} — chap = yomon/eski/noto'g'ri, o'ng = yaxshi/yangi/to'g'ri
  steps: {title, points[3–5]} — ketma-ket qadamlar
  example: {title, points[2–5]} — aniq misol: kod, prompt, formula yoki namuna (har band — bitta qator)
  task: {title, points[2–4], sub?} — o'quvchi topshirig'i (sub — vaqt, masalan «10 daqiqa»)
  quiz: {title, points[3–4]} — title = savol, points = javob variantlari, BIRINCHI variant to'g'ri
  win: {title, sub} — bugun nimani o'rgandik, ruhlantiruvchi xulosa
- 11–14 ta slayd. Birinchisi cover, oxirgisi win. Kamida 1 ta compare, 1 ta steps, 1 ta task, 1–2 ta quiz.
Javobni FAQAT JSON ko'rinishida ber: {"slides":[{"kind":"cover","title":"...","sub":"...","emoji":"...","notes":"..."}]}`;

function topicBlock(lesson: Lesson, no: number, courseTitle: string, method?: MethodPlan) {
  return [
    `Kurs: ${courseTitle}. ${no}-dars: «${lesson.title}» — ${lesson.description}`,
    method ? `\nMETODIKADAGI DARS REJASI (asosiy manba):\n${method.week}\nBoshlanish g'oyasi: ${method.hook}\n${method.plan.slice(0, 4500)}` : "",
    `\nSAYTDAGI DARS MATNI VA TEST SAVOLLARI:\n${lessonRecap(lesson)}`,
  ].join("\n");
}

const str = (v: unknown, max = 600) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const rec = (v: unknown) => (v && typeof v === "object" ? (v as Record<string, unknown>) : {});

export function cleanKnowledge(raw: unknown): KitKnowledge | null {
  const r = rec(raw);
  const k: KitKnowledge = {
    essence: str(r.essence, 900),
    concepts: list(r.concepts)
      .map((c) => {
        const x = rec(c);
        return { term: str(x.term, 80), what: str(x.what), how: str(x.how, 900), example: str(x.example) };
      })
      .filter((c) => c.term && c.what)
      .slice(0, 7),
    mustTeach: list(r.mustTeach).map((x) => str(x, 300)).filter(Boolean).slice(0, 7),
    myths: list(r.myths)
      .map((m) => ({ myth: str(rec(m).myth, 300), truth: str(rec(m).truth) }))
      .filter((m) => m.myth && m.truth)
      .slice(0, 4),
    faq: list(r.faq)
      .map((f) => ({ q: str(rec(f).q, 300), a: str(rec(f).a, 900) }))
      .filter((f) => f.q && f.a)
      .slice(0, 7),
    realLife: list(r.realLife).map((x) => str(x, 300)).filter(Boolean).slice(0, 5),
  };
  return k.essence && k.concepts.length >= 2 && k.mustTeach.length ? k : null;
}

const KINDS: SlideKind[] = ["cover", "hook", "concept", "compare", "steps", "example", "task", "quiz", "win"];
const col = (v: unknown): SlideCol | undefined => {
  const x = rec(v);
  const points = list(x.points).map((p) => str(p, 160)).filter(Boolean).slice(0, 5);
  return str(x.title) && points.length ? { title: str(x.title, 60), points } : undefined;
};

export function cleanSlides(raw: unknown): Slide[] | null {
  const slides = list(rec(raw).slides)
    .map((s): Slide | null => {
      const x = rec(s);
      const kind = KINDS.includes(x.kind as SlideKind) ? (x.kind as SlideKind) : "concept";
      const slide: Slide = {
        kind,
        title: str(x.title, 140),
        sub: str(x.sub, 220) || undefined,
        emoji: str(x.emoji, 16) || undefined,
        points: list(x.points).map((p) => str(p, 200)).filter(Boolean).slice(0, 6),
        left: col(x.left),
        right: col(x.right),
        big: str(x.big, 40) || undefined,
        notes: str(x.notes, 1200) || undefined,
      };
      if (!slide.title) return null;
      if (kind === "compare" && !(slide.left && slide.right)) slide.kind = "concept";
      return slide;
    })
    .filter((s): s is Slide => s !== null)
    .slice(0, 16);
  return slides.length >= 6 ? slides : null;
}

/** One JSON-mode call to Groq, with retries (rate limits on the free plan are common). */
async function groqJson(apiKey: string, system: string, user: string, effort: "low" | "medium" | "high", tries = 3): Promise<unknown> {
  // Groq's strict JSON mode rejects an answer with one stray quote; after that we ask without it and parse leniently.
  let strict = true;
  for (let attempt = 0; attempt < tries; attempt++) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: KIT_MODEL,
        reasoning_effort: effort,
        max_completion_tokens: 6500,
        ...(strict ? { response_format: { type: "json_object" } } : {}),
        messages: [
          { role: "system", content: system },
          { role: "user", content: user },
        ],
      }),
    }).catch(() => null);
    if (!res) {
      await new Promise((r) => setTimeout(r, 5000));
      continue;
    }
    if (res.status === 429) {
      const wait = Number(res.headers.get("retry-after")) || 20;
      await new Promise((r) => setTimeout(r, Math.min(90, wait + 2) * 1000));
      continue;
    }
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      if (res.status === 400 && body.includes("json_")) {
        strict = false;
        const failed = (() => {
          try {
            return (JSON.parse(body) as { error?: { failed_generation?: string } }).error?.failed_generation ?? "";
          } catch {
            return "";
          }
        })();
        const fixed = lenientJson(failed);
        if (fixed) return fixed;
      } else console.error("lesson-kit groq", res.status, body.slice(0, 300));
      continue;
    }
    const json = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
    const parsed = lenientJson(json?.choices?.[0]?.message?.content ?? "");
    if (parsed) return parsed;
  }
  return null;
}

/** The JSON object in a model answer, forgiving the usual slips (a stray quote before } or ], trailing commas). */
function lenientJson(text: string): unknown {
  const raw = text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  if (!raw) return null;
  for (const candidate of [raw, raw.replace(/\\?",\s*\}/g, '"}').replace(/,\s*([}\]])/g, "$1").replace(/"\s*"\s*([}\]])/g, '"$1')]) {
    try {
      return JSON.parse(candidate);
    } catch {}
  }
  return null;
}

/** Makes the whole kit for one topic: first the deep knowledge, then slides built on it. */
export async function buildKit(
  apiKey: string,
  args: { lesson: Lesson; no: number; courseTitle: string; method?: MethodPlan },
): Promise<LessonKit | null> {
  const topic = topicBlock(args.lesson, args.no, args.courseTitle, args.method);
  let knowledge: KitKnowledge | null = null;
  for (let i = 0; i < 2 && !knowledge; i++) knowledge = cleanKnowledge(await groqJson(apiKey, KNOW_SYSTEM, topic, i === 0 ? "medium" : "low"));
  if (!knowledge) return null;
  const facts = [
    `\nUSTOZ UCHUN CHUQUR BILIM (slaydlar shunga tayansin):`,
    knowledge.essence,
    ...knowledge.concepts.map((c) => `• ${c.term}: ${c.what} ${c.how} Misol: ${c.example}`),
    `O'quvchi qila olishi kerak: ${knowledge.mustTeach.join("; ")}`,
  ].join("\n");
  let slides: Slide[] | null = null;
  for (let i = 0; i < 2 && !slides; i++) slides = cleanSlides(await groqJson(apiKey, SLIDES_SYSTEM, topic + "\n" + facts, i === 0 ? "medium" : "low"));
  if (!slides) return null;
  return { lessonId: args.lesson.id, knowledge, slides, generatedAt: new Date().toISOString() };
}
