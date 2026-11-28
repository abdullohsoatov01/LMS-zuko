import { db } from "./db";
import { todayString } from "./gamification";
import { pushToUsers } from "./notify";

/**
 * Qorinvoy chat log: one JSON file a student a day in the private Storage bucket «ai-logs»
 * (`<userId>/<YYYY-MM-DD>.json`). It is also the daily counter (survives restarts, shared by all
 * server instances) and what the teacher reads on «AI yordamchi».
 */
const BUCKET = "ai-logs";

export type LogEntry = {
  /** ISO time */
  t: string;
  /** The student's question */
  q: string;
  /** The answer (cut) */
  a: string;
  page: string;
  /** Why it was flagged for the teacher, if it was */
  flag?: string;
};

/**
 * Words that mean a child may need an adult: self-harm, violence or bullying, abuse, danger.
 * Uzbek (Latin and Cyrillic) and Russian. A hit is shown first to the teacher, never to the student.
 */
const FLAGS: [RegExp, string][] = [
  [/o['‘’`]?zimni o['‘’`]?ldir|o['‘’`]?lgim kel|yashagim kelmay|ўзимни ўлдир|ўлгим кел|убить себя|покончить с собой|не хочу жить|суицид/i, "O'ziga zarar"],
  [/urish(ad|yap)i|kaltak|xafa qil(ad|yap)i|masxara qil|bulling|bully|травл|бьют|издева/i, "Kimdir xafa qilyapti"],
  [/qo['‘’`]?rqa(man|yapman)|yordam ber(ing)?!|боюсь|помогите/i, "Qo'rquv / yordam so'radi"],
  [/parol(im)? .{0,12}\d|telefon(im)? .{0,8}\+?\d{7,}|manzil(im)? /i, "Shaxsiy ma'lumot ulashdi"],
  [/18\+|porno|секс|наркот|giyohvand|qurol|oruj/i, "Nomaqbul mavzu"],
];

export function flagOf(text: string): string | undefined {
  return FLAGS.find(([re]) => re.test(text))?.[1];
}

let ready = false;
async function ensureBucket() {
  if (ready) return;
  const { data } = await db().storage.getBucket(BUCKET);
  if (!data) await db().storage.createBucket(BUCKET, { public: false });
  ready = true;
}

export async function readDay(userId: string, day = todayString()): Promise<LogEntry[]> {
  try {
    const { data } = await db().storage.from(BUCKET).download(`${userId}/${day}.json`);
    if (!data) return [];
    const list = JSON.parse(await data.text());
    return Array.isArray(list) ? (list as LogEntry[]) : [];
  } catch {
    return [];
  }
}

/** How many questions the student asked today. */
export async function countToday(userId: string) {
  return (await readDay(userId)).length;
}

/** Appends one question and answer; a flagged question also pings the student's teacher (push). */
export async function appendLog(userId: string, entry: Omit<LogEntry, "t" | "flag">) {
  await ensureBucket();
  const day = todayString();
  const flag = flagOf(entry.q);
  const list = await readDay(userId, day);
  list.push({ t: new Date().toISOString(), q: entry.q.slice(0, 1500), a: entry.a.slice(0, 2000), page: entry.page, ...(flag ? { flag } : {}) });
  await db()
    .storage.from(BUCKET)
    .upload(`${userId}/${day}.json`, new Blob([JSON.stringify(list)], { type: "application/json" }), { upsert: true, contentType: "application/json" });
  if (flag) {
    const { data: s } = await db().from("users").select("full_name, class_id").eq("id", userId).single();
    const { data: c } = s?.class_id ? await db().from("classes").select("teacher_id").eq("id", s.class_id).single() : { data: null };
    if (c?.teacher_id) {
      await pushToUsers([c.teacher_id as string], {
        title: `⚠️ AI suhbati: ${flag}`,
        body: `${s?.full_name ?? "O'quvchi"}: «${entry.q.slice(0, 90)}»`,
        url: "/teacher/ai?tab=log",
      });
    }
  }
}

/** The days a student talked to Qorinvoy (newest first). */
export async function logDays(userId: string, limit = 14): Promise<string[]> {
  const { data } = await db().storage.from(BUCKET).list(userId, { limit: 100, sortBy: { column: "name", order: "desc" } });
  return (data ?? [])
    .map((f) => f.name.replace(/\.json$/, ""))
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d))
    .slice(0, limit);
}
