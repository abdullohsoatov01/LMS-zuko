import { findLesson, getCourses } from "./courses";
import { db, type AttendanceRow, type ClassRow, type ClassSessionRow, type ProgressRow, type User } from "./db";
import { getLevel, liveStreak, todayString } from "./gamification";
import { monthStandings } from "./month-star";
import { getPet } from "./pet";
import { getQuest } from "./quests";
import { attendanceRate, nextSession, timeRange } from "./schedule";
import { spendableXp } from "./xp-exchange";
import { getEconomy } from "./economy";

/**
 * What Qorinvoy knows about the student and the page, sent as a system note after the question.
 * Built fresh per question; each part fails soft (a missing table must not break the chat).
 */

const safe = async <T>(p: Promise<T>, fallback: T) => {
  try {
    return await p;
  } catch {
    return fallback;
  }
};

/** «Who is the student right now»: progress, what's left to do, mice, Zuko, place in the month race. */
export async function studentSnapshot(user: User): Promise<string> {
  const lines: string[] = [];
  const level = getLevel(user.xp);
  lines.push(`Daraja ${level.level} «${level.name}», ${user.xp} XP (keyingi darajagacha ${level.needed - level.current} XP), sarflash mumkin ${spendableXp(user)} XP, seriya ${liveStreak(user)} kun.`);

  const [{ data: groupData }, { data: me }, courses] = await Promise.all([
    user.class_id ? db().from("classes").select("*").eq("id", user.class_id).maybeSingle() : Promise.resolve({ data: null }),
    db().from("users").select("mice").eq("id", user.id).maybeSingle(),
    safe(getCourses(), []),
  ]);
  const group = groupData as ClassRow | null;
  lines.push(`Sichqonlar: ${(me?.mice as number | null) ?? 0} 🐭.`);

  if (group) {
    const next = nextSession(group);
    lines.push(`Guruh: ${group.name}${next ? `; keyingi dars: ${next.label}${timeRange(group) ? `, ${timeRange(group)}` : ""}` : ""}.`);
    const [{ data: att }, { data: prog }, { data: sess }] = await Promise.all([
      db().from("attendance").select("date, status, homework").eq("user_id", user.id).order("date", { ascending: false }).limit(30),
      db().from("lesson_progress").select("course_id, lesson_id, score, max_score").eq("user_id", user.id),
      db().from("class_sessions").select("lesson_id, finished_at, homework, date").eq("class_id", group.id).order("date", { ascending: false }),
    ]);
    const rows = (att ?? []) as Pick<AttendanceRow, "date" | "status">[] & { homework?: string | null }[];
    const rate = attendanceRate(rows as Pick<AttendanceRow, "status">[]);
    const month = todayString().slice(0, 7);
    const inMonth = (att ?? []).filter((r) => (r.date as string).startsWith(month));
    if (rate) lines.push(`Davomat: jami ${rate.percent}%, bu oy ${inMonth.filter((r) => r.status !== "absent").length}/${inMonth.length} dars.`);
    const lastHw = (att ?? []).find((r) => r.status !== "absent" && r.homework);
    if (lastHw) lines.push(`Oxirgi uyga vazifa: ${lastHw.homework === "done" ? "bajarilgan ✓" : "bajarilmagan ✗"}.`);
    const lastSession = ((sess ?? []) as ClassSessionRow[]).find((s) => s.homework);
    if (lastSession?.homework) lines.push(`Ustoz bergan oxirgi uyga vazifa: ${lastSession.homework}`);

    const course = group.course_id ? courses.find((c) => c.id === group.course_id) : undefined;
    if (course) {
      const progress = (prog ?? []) as Pick<ProgressRow, "course_id" | "lesson_id" | "score" | "max_score">[];
      const resultOf = (id: string) => progress.find((p) => p.course_id === course.id && p.lesson_id === id);
      const taught = course.lessons.filter((l) => ((sess ?? []) as ClassSessionRow[]).some((s) => s.lesson_id === l.id && s.finished_at));
      const unsolved = taught.filter((l) => !resultOf(l.id));
      const weak = taught.filter((l) => {
        const r = resultOf(l.id);
        return r && r.max_score && r.score / r.max_score < 0.7;
      });
      const name = (l: { id: string; title: string }) => `${course.lessons.findIndex((x) => x.id === l.id) + 1}. ${l.title}`;
      lines.push(`Kurs «${course.title}»: ${taught.length} ta mavzu o'tilgan, ${taught.length - unsolved.length} tasining testi yechilgan.`);
      if (unsolved.length) lines.push(`Yechilmagan testlar: ${unsolved.slice(0, 5).map(name).join("; ")}${unsolved.length > 5 ? " …" : ""}.`);
      if (weak.length) lines.push(`Past natijali testlar (qayta yechsa bo'ladi): ${weak.slice(0, 3).map((l) => `${name(l)} — ${resultOf(l.id)!.score}/${resultOf(l.id)!.max_score}`).join("; ")}.`);
    }

    const standings = await safe(monthStandings(group.id, month), []);
    const place = standings.findIndex((s) => s.id === user.id);
    if (place >= 0 && standings[place].points > 0) {
      const gap = place > 0 ? standings[0].points - standings[place].points : 0;
      lines.push(`Oy poygasi («Oy o'quvchisi»): ${place + 1}-o'rin, ${standings[place].points} ball${gap ? `, birinchigacha ${gap} ball` : " — birinchi!"}.`);
    }
  }

  const [pet, quest, { data: typing }] = await Promise.all([
    safe(getPet(user.id), null),
    safe(getQuest(user.id), null),
    db().from("typing_results").select("wpm").eq("user_id", user.id).in("lang", ["uz", "en"]).gte("accuracy", 85).order("wpm", { ascending: false }).limit(1),
  ]);
  if (pet) lines.push(`Zuko (uy hayvoni): ${pet.fatStage.name.toLowerCase()} (to'yimlilik ${pet.fat}/12), kuchi ${pet.strength} — «${pet.stage.name}».`);
  if (quest) lines.push(`Haftalik topshiriq: «${quest.title}» — ${quest.progress}/${quest.target}${quest.claimed ? ", mukofot olingan" : quest.done ? ", bajarildi, sovg'ani olmagan!" : ""}.`);
  if (typing?.[0]) lines.push(`Tez yozish rekordi: ${typing[0].wpm} so'z/daqiqa.`);

  // The real reward rules, so «how do I get more XP / mice» gets true numbers (never invented ones).
  const econ = await safe(getEconomy(), null);
  const groupCourse = group?.course_id ? courses.find((c) => c.id === group.course_id) : undefined;
  const testRule = groupCourse?.testXp !== undefined ? `mavzu testini yechsa +${groupCourse.testXp} XP` : "testda har to'g'ri javob +10 XP va test yakuni +20 XP";
  const rules = [
    `${testRule} (natija yaxshilansa qo'shimcha XP)`,
    "darsga kelsa +15 XP",
    `darsga kelsa +20 XP, uyga vazifa bajarsa +20 XP; har kuni bepul baraban (qo'shimcha aylantirish 100 XP)`,
    econ && econ.micePerPack > 0 ? `${econ.xpPerPack} XP ni ${econ.micePerPack} 🐭 ga almashtirish mumkin (reyting XP'i kamaymaydi)` : null,
    "tez yozish darslari va testlari ham XP beradi",
    "haftalik topshiriq mukofoti — garderobdan tasodifiy noyob narsa (XP emas)",
    "oy oxirida guruhda eng ko'p ball to'plagan «Oy o'quvchisi» bo'ladi (ball = testlardan XP + darsga kelish XP + har uyga vazifa ×10)",
  ].filter(Boolean);

  return (
    `O'quvchi haqida (faqat kerak bo'lsa ishlat, ro'yxat qilib o'qib berma):\n- ${lines.join("\n- ")}\n\n` +
    `Mukofot qoidalari (faqat shu raqamlarni ayt, boshqasini o'ylab topma):\n- ${rules.join("\n- ")}`
  );
}

/**
 * The lesson the student is on (`/learn/<course>/<lesson>`): its own explanations, so Qorinvoy explains
 * the same way the course does. Quiz questions go WITHOUT their answers; code tasks without solutions.
 */
export async function lessonBrief(path: string): Promise<string | null> {
  const m = path.match(/^\/learn\/([^/]+)\/([^/?#]+)/);
  if (!m) return null;
  const found = await safe(findLesson(decodeURIComponent(m[1]), decodeURIComponent(m[2])), null);
  if (!found) return null;
  const parts: string[] = [];
  for (const s of found.lesson.steps) {
    if (s.type === "text") parts.push(`${s.title ? `${s.title}: ` : ""}${s.body}`);
    else if (s.type === "code") parts.push(`Kod topshirig'i «${s.title}»: ${s.task}${s.hint ? ` (ishora: ${s.hint})` : ""}`);
    else if ("question" in s) parts.push(`Savol: ${s.question}`);
  }
  let text = parts.join("\n");
  if (text.length > 4000) text = text.slice(0, 4000) + " …";
  return `Hozirgi dars: «${found.lesson.title}» (${found.course.title}). Darsning o'z matni — tushuntirganda shunga tayan, javoblar bu yerda yo'q:\n${text}`;
}
