import { db, type ClassRow, type ProgressRow } from "./db";
import { findCourse } from "./courses";
import { meetsOn } from "./schedule";
import { addDays, todayString } from "./gamification";
import { GROQ_MODEL } from "./qorinvoy";
import { MEDIA_BUCKET, ensureMediaBucket } from "./attachments";
import methodology from "@/content/courses/ai-it/methodology.json";

/**
 * «Darsga tayyorgarlik»: before a group's lesson the teacher gets a short AI-made brief — today's topic,
 * what to explain and how, a 50-minute plan and a to-do list — built from the methodology's own lesson plan
 * and how the group did on the previous topic. Briefs are cached in Storage, so they open instantly next time.
 */

type MethodPlan = { week: string; hook: string; plan: string };
const PLANS = methodology as Record<string, MethodPlan>;

export type PrepTarget = {
  classId: string;
  group: string;
  date: string; // the lesson day, YYYY-MM-DD
  isToday: boolean;
  start: string | null;
  room: string | null;
  students: number;
  courseId: string;
  courseTitle: string;
  lessonId: string;
  lessonNo: number;
  lessonTitle: string;
  /** Other lessons of the course, for «choose another topic». */
  options: { id: string; no: number; title: string }[];
};

export type LessonPrep = {
  goal: string;
  hook: string;
  explain: { point: string; how: string }[];
  plan: { min: string; step: string; doing: string }[];
  checklist: string[];
  watch: string[];
  exit: string;
  generatedAt: string;
};

/** The next lesson day of a group: today or within a week. */
function nextLessonDay(c: ClassRow, today: string) {
  for (let i = 0; i < 7; i++) {
    const d = addDays(today, i);
    if (meetsOn(c, d)) return d;
  }
  return null;
}

/** For each of the teacher's groups with a course: the next lesson day and the topic to teach on it. */
export async function prepTargets(teacherId: string): Promise<PrepTarget[]> {
  const today = todayString();
  const { data } = await db().from("classes").select("*").eq("teacher_id", teacherId);
  const classes = ((data ?? []) as ClassRow[]).filter((c) => c.course_id);
  if (classes.length === 0) return [];
  const ids = classes.map((c) => c.id);
  const [{ data: sess }, { data: studs }] = await Promise.all([
    db().from("class_sessions").select("class_id, lesson_id, date, finished_at").in("class_id", ids),
    db().from("users").select("class_id").eq("role", "student").neq("status", "left").in("class_id", ids),
  ]);
  const sessions = (sess ?? []) as { class_id: string; lesson_id: string; date: string; finished_at: string | null }[];
  const counts = new Map<string, number>();
  for (const s of (studs ?? []) as { class_id: string }[]) counts.set(s.class_id, (counts.get(s.class_id) ?? 0) + 1);

  const out: PrepTarget[] = [];
  for (const c of classes) {
    const date = nextLessonDay(c, today);
    const course = await findCourse(c.course_id!);
    if (!date || !course || course.lessons.length === 0) continue;
    const mine = sessions.filter((s) => s.class_id === c.id);
    // The topic already picked for that day wins; otherwise the first lesson not yet taught.
    const picked = mine.find((s) => s.date === date)?.lesson_id;
    const taught = new Set(mine.filter((s) => s.finished_at).map((s) => s.lesson_id));
    const lesson = course.lessons.find((l) => l.id === picked) ?? course.lessons.find((l) => !taught.has(l.id)) ?? course.lessons[course.lessons.length - 1];
    out.push({
      classId: c.id,
      group: c.name,
      date,
      isToday: date === today,
      start: c.start_time,
      room: c.room,
      students: counts.get(c.id) ?? 0,
      courseId: course.id,
      courseTitle: course.title,
      lessonId: lesson.id,
      lessonNo: course.lessons.indexOf(lesson) + 1,
      lessonTitle: lesson.title,
      options: course.lessons.map((l, i) => ({ id: l.id, no: i + 1, title: l.title })),
    });
  }
  return out.sort((a, b) => (a.date + (a.start ?? "99")).localeCompare(b.date + (b.start ?? "99")));
}

/** How the group did on the topic before this one: who solved its test and the average score. */
async function previousTopicStats(classId: string, courseId: string, lessonIds: string[], lessonId: string) {
  const idx = lessonIds.indexOf(lessonId);
  if (idx <= 0) return null;
  const prevId = lessonIds[idx - 1];
  const { data: studs } = await db().from("users").select("id, full_name").eq("class_id", classId).eq("role", "student").neq("status", "left");
  const students = (studs ?? []) as { id: string; full_name: string }[];
  if (students.length === 0) return null;
  const { data } = await db()
    .from("lesson_progress")
    .select("user_id, score, max_score")
    .eq("course_id", courseId)
    .eq("lesson_id", prevId)
    .in("user_id", students.map((s) => s.id));
  const rows = (data ?? []) as Pick<ProgressRow, "user_id" | "score" | "max_score">[];
  const pct = rows.map((r) => (r.max_score ? Math.round((r.score / r.max_score) * 100) : 0));
  const avg = pct.length ? Math.round(pct.reduce((a, b) => a + b, 0) / pct.length) : null;
  const weak = rows.filter((r) => r.max_score && r.score / r.max_score < 0.6).length;
  return { prevId, solved: rows.length, total: students.length, avg, weak };
}

const SYSTEM = `Sen — tajribali IT o'qituvchilari metodisti. 12–17 yoshli o'quvchilarga 50 daqiqalik dars o'tadigan ustozga dars oldidan QISQA tayyorgarlik varaqasi tuzasan.
Qoidalar:
- Faqat o'zbek tilida (lotin yozuvida), aniq va amaliy yoz. Umumiy gaplar yozma.
- Metodikadagi dars rejasiga TAYAN: uning tuzilmasi (Ulanish 5' → Tushuncha 10' → Demo 10' → Birga 10' → Mustaqil 10' → G'alaba 5'), misollari va topshiriqlaridan foydalan. O'zingdan yangi mavzu qo'shma.
- «Qanday tushuntirish» — bolaga tushunarli o'xshatish, hayotiy misol yoki ekranda ko'rsatiladigan narsa bo'lsin.
- Checklist — darsdan OLDIN ustoz qiladigan aniq ishlar (nima ochib qo'yish, nima tayyorlash, nimani tekshirish). 5–8 band, har biri bitta qisqa gap.
- plan AYNAN 6 qadamdan iborat bo'lsin, shu nom va daqiqalar bilan: Ulanish 5', Tushuncha 10', Demo 10', Birga 10', Mustaqil 10', G'alaba 5'. «Mustaqil» — o'quvchi o'zi bajaradigan topshiriq, «G'alaba» — natijani ko'rsatish va chiqish chiptasi.
- O'tgan mavzu natijasi berilgan va past bo'lsa, «Ulanish» qismida uni 2–3 daqiqa takrorlashni taklif qil. O'tgan mavzu haqida ma'lumot bo'lmasa (masalan, 1-dars), takrorlash haqida yozma.
Javobni FAQAT shu JSON ko'rinishida ber:
{"goal":"1 gap: dars oxirida o'quvchi nima qila oladi","hook":"darsni boshlash uchun 1–2 gaplik savol yoki qiziqarli fakt","explain":[{"point":"tushuntirish kerak bo'lgan asosiy g'oya","how":"qanday tushuntirish: o'xshatish yoki misol"}],"plan":[{"min":"5'","step":"Ulanish","doing":"nima qilinadi"}],"checklist":["..."],"watch":["o'quvchilar odatda qayerda adashadi va nima qilish kerak"],"exit":"chiqish chiptasi uchun 1 ta savol"}
explain: 3–5 ta. plan: 6 ta qadam, jami 50 daqiqa. watch: 2–4 ta.`;

function cachePath(classId: string, lessonId: string) {
  return `prep/${classId}/${lessonId}.json`;
}

async function readCache(path: string): Promise<LessonPrep | null> {
  const { data } = await db().storage.from(MEDIA_BUCKET).download(path);
  if (!data) return null;
  try {
    return JSON.parse(await data.text()) as LessonPrep;
  } catch {
    return null;
  }
}

function clean(raw: unknown): LessonPrep | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const list = (v: unknown) => (Array.isArray(v) ? v : []);
  const prep: LessonPrep = {
    goal: str(r.goal),
    hook: str(r.hook),
    explain: list(r.explain).map((e) => ({ point: str((e as Record<string, unknown>)?.point), how: str((e as Record<string, unknown>)?.how) })).filter((e) => e.point).slice(0, 6),
    plan: list(r.plan).map((p) => ({ min: str((p as Record<string, unknown>)?.min), step: str((p as Record<string, unknown>)?.step), doing: str((p as Record<string, unknown>)?.doing) })).filter((p) => p.step).slice(0, 8),
    checklist: list(r.checklist).map(str).filter(Boolean).slice(0, 10),
    watch: list(r.watch).map(str).filter(Boolean).slice(0, 5),
    exit: str(r.exit),
    generatedAt: new Date().toISOString(),
  };
  return prep.goal && prep.explain.length && prep.checklist.length ? prep : null;
}

/** Asks the AI for the brief (JSON mode); one retry if the answer can't be read. */
async function askAi(user: string): Promise<LessonPrep | null> {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY!.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: GROQ_MODEL,
        reasoning_effort: "medium",
        max_completion_tokens: 6000,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: SYSTEM },
          { role: "user", content: user },
        ],
      }),
    }).catch(() => null);
    if (!res?.ok) {
      console.error("lesson-prep groq", res?.status, await res?.text().catch(() => ""));
      continue;
    }
    const json = (await res.json().catch(() => null)) as { choices?: { message?: { content?: string } }[] } | null;
    const text = json?.choices?.[0]?.message?.content ?? "";
    try {
      const prep = clean(JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)));
      if (prep) return prep;
    } catch {}
  }
  return null;
}

/** The brief for one group and topic: from the cache, or freshly made by the AI (and cached). */
export async function lessonPrep(target: { classId: string; courseId: string; lessonId: string; group: string; students: number }, refresh = false) {
  const path = cachePath(target.classId, target.lessonId);
  if (!refresh) {
    const cached = await readCache(path);
    if (cached) return { prep: cached };
  }
  if (!process.env.GROQ_API_KEY) return { error: "AI kaliti (GROQ_API_KEY) ulanmagan." };
  const course = await findCourse(target.courseId);
  const index = course?.lessons.findIndex((l) => l.id === target.lessonId) ?? -1;
  if (!course || index < 0) return { error: "Mavzu topilmadi." };
  const lesson = course.lessons[index];

  const method = PLANS[lesson.id];
  const recap = lesson.steps
    .map((s) => (s.type === "text" ? s.body : "question" in s ? `Test savoli: ${s.question}` : ""))
    .filter(Boolean)
    .join("\n")
    .slice(0, 3500);
  const prev = await previousTopicStats(target.classId, course.id, course.lessons.map((l) => l.id), lesson.id);
  const prevTitle = prev ? course.lessons.find((l) => l.id === prev.prevId)?.title : null;

  const user = [
    `Guruh: ${target.group}, ${target.students} ta o'quvchi (12–17 yosh). Kurs: ${course.title}.`,
    `Bugungi mavzu: ${index + 1}-dars «${lesson.title}» — ${lesson.description}`,
    method ? `\nMETODIKADAGI DARS REJASI (asosiy manba):\n${method.week}\nBoshlanish g'oyasi: ${method.hook}\n${method.plan.slice(0, 7000)}` : "\n(Bu mavzu uchun metodika rejasi yo'q — darsning o'z matniga tayan.)",
    `\nSAYTDAGI DARS MATNI VA TEST SAVOLLARI (o'quvchilar dars oxirida shuni yechadi):\n${recap}`,
    prev && prevTitle
      ? `\nO'TGAN MAVZU «${prevTitle}» natijasi: ${prev.solved}/${prev.total} o'quvchi testni yechgan${prev.avg !== null ? `, o'rtacha ${prev.avg}%` : ""}${prev.weak ? `, ${prev.weak} tasi 60% dan past` : ""}.`
      : "",
  ].join("\n");

  const prep = await askAi(user);
  if (!prep) return { error: "AI hozir javob bermadi. Birozdan keyin «Qayta yaratish» ni bosing." };
  await ensureMediaBucket();
  await db().storage.from(MEDIA_BUCKET).upload(path, JSON.stringify(prep), { upsert: true, contentType: "application/json" });
  return { prep };
}
