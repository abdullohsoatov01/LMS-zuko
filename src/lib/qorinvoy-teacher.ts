import { getLedgers } from "./billing";
import { getCourses } from "./courses";
import { db, USER_COLUMNS, type ClassRow, type ClassSessionRow, type User } from "./db";
import { todayString } from "./gamification";
import { getTestStudentIds } from "./test-students";
import { formatDays, timeRange } from "./schedule";

/** The teacher's AI helper: instructions and a compact table of every group, built fresh per question. */

export function teacherSystemPrompt(name: string) {
  return `Sen — Qorinvoy, Zuko IT o'quv markazining AI yordamchisisan. Hozir USTOZ bilan gaplashyapsan (${name}). Ustozga «siz» deb, aniq va ishchan gapir; hazil kam.

Nima qila olasan:
- Guruh va o'quvchilarni tahlil qilish: kim orqada qolyapti, kim faol, kimning davomati yoki uyga vazifasi tushib ketgan, kim qarzdor. Faqat berilgan ma'lumotga tayan, raqamlarni aniq keltir, o'ylab topma. Ma'lumot yetmasa, ochiq ayt.
- Mavzu bo'yicha test savollari tuzish: har savolda 4 ta variant, to'g'ri javobni belgila (✅), qisqa izoh. Bolalar yoshiga mos, o'zbek tilida.
- Ota-onaga yoki o'quvchiga xabar matni yozish: samimiy, qisqa, Telegram uchun tayyor (emoji me'yorida).
- Dars rejasi, mashg'ulot g'oyasi, o'quvchini qanday rag'batlantirish bo'yicha amaliy maslahat.

Qoidalar:
- Javob tuzilgan bo'lsin: qisqa sarlavha yoki ro'yxat mumkin, lekin keraksiz uzaytirma.
- Ro'yxatda o'quvchilarni ismi bilan ko'rsat; «ustoz uchun keyingi qadam»ni oxirida 1–3 bandda yoz.
- O'quvchilar haqida hurmat bilan gapir, yorliq yopishtirma («dangasa» emas — «oxirgi 3 darsda vazifa qilmagan»).
- Shaxsiy ma'lumotlarni (telefon, parol) chiqarma.
- Har o'quvchi qatorining boshida [guruh nomi] bor — o'quvchini faqat o'sha guruhda ko'rsat, guruhlarni aralashtirma.
- Sanalarni ma'lumotdagidek aniq yoz, yilni o'zgartirma. Mavzu o'tilmagan bo'lsa (0 ta), testni yechmaganini kamchilik dema.`;
}

/** Every group of the teacher with one line per student (trial accounts marked). */
export async function teacherSnapshot(teacherId: string): Promise<string> {
  const { data: classData } = await db().from("classes").select("*").eq("teacher_id", teacherId).order("created_at");
  const classes = (classData ?? []) as ClassRow[];
  if (classes.length === 0) return "Ustozda hali guruh yo'q.";
  const { data: studentData } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .in(
      "class_id",
      classes.map((c) => c.id),
    )
    .eq("role", "student")
    .neq("status", "left");
  const students = (studentData ?? []) as unknown as (User & { mice?: number })[];
  const ids = students.map((s) => s.id);
  const month = todayString().slice(0, 7);
  const [{ data: att }, { data: prog }, { data: sess }, { data: miceRows }, testIds, courses, ledgers] = await Promise.all([
    ids.length ? db().from("attendance").select("user_id, date, status, homework").in("user_id", ids).order("date", { ascending: false }) : Promise.resolve({ data: [] }),
    ids.length ? db().from("lesson_progress").select("user_id, lesson_id, score, max_score, completed_at").in("user_id", ids) : Promise.resolve({ data: [] }),
    db().from("class_sessions").select("class_id, lesson_id, finished_at, date").in("class_id", classes.map((c) => c.id)),
    ids.length ? db().from("users").select("id, mice").in("id", ids) : Promise.resolve({ data: [] }),
    getTestStudentIds(ids),
    getCourses().catch(() => []),
    getLedgers(students, classes).catch(() => new Map()),
  ]);
  const miceOf = new Map((miceRows ?? []).map((r) => [r.id as string, (r.mice as number | null) ?? 0]));

  const out: string[] = [
    `Bugun: ${todayString()} (yil ${todayString().slice(0, 4)}). Ustozning ${classes.length} ta guruhi, ${students.filter((x) => !testIds.has(x.id)).length} ta o'quvchi (sinov akkauntlari ro'yxatga kiritilmagan).`,
  ];
  for (const c of classes) {
    // Groups without real students are left out entirely, so the model can't fill them with others' names.
    if (!students.some((x) => x.class_id === c.id && !testIds.has(x.id))) continue;
    const course = c.course_id ? courses.find((x) => x.id === c.course_id) : undefined;
    const taught = ((sess ?? []) as ClassSessionRow[]).filter((s) => s.class_id === c.id && s.finished_at);
    out.push(
      `\n## ${c.name}${course ? ` · kurs «${course.title}»` : ""} · ${formatDays(c.days) ?? ""} ${timeRange(c) ?? ""} · o'tilgan mavzu: ${taught.length}${c.monthly_fee ? ` · oylik ${c.monthly_fee} so'm` : ""}`,
    );
    const list = students.filter((x) => x.class_id === c.id && !testIds.has(x.id));
    for (const s of list) {
      const a = (att ?? []).filter((r) => r.user_id === s.id);
      const present = a.filter((r) => r.status !== "absent").length;
      const am = a.filter((r) => (r.date as string).startsWith(month));
      const hw = a.filter((r) => r.status !== "absent").slice(0, 6);
      const hwDone = hw.filter((r) => r.homework === "done").length;
      const p = (prog ?? []).filter((r) => r.user_id === s.id && taught.some((t) => t.lesson_id === r.lesson_id));
      const avg = p.length ? Math.round((p.reduce((n, r) => n + (r.score as number) / ((r.max_score as number) || 1), 0) / p.length) * 100) : null;
      const debt = ledgers.get(s.id)?.ledger.balance ?? 0;
      // One explicit sentence per student: tables with «1/1» get misread by the model.
      out.push(
        `- [${c.name}] ${s.full_name}${s.status === "frozen" ? " (muzlatilgan)" : ""}: ${s.xp} XP; ` +
          (a.length
            ? `davomat jami ${Math.round((present / a.length) * 100)}% (${present} ta darsga kelgan, ${a.length - present} ta qoldirgan), bu oy ${am.filter((r) => r.status !== "absent").length} ta darsdan ${am.length} tasiga kelgan; `
            : "hali davomat belgilanmagan; ") +
          (hw.length ? `uyga vazifa: kelgan oxirgi ${hw.length} ta darsning ${hwDone} tasida bajargan, ${hw.length - hwDone} tasida bajarmagan; ` : "") +
          `mavzu testlari: o'tilgan ${taught.length} ta mavzudan ${p.length} tasini yechgan${avg !== null ? `, o'rtacha natija ${avg}%` : ""}; ` +
          `sichqon ${miceOf.get(s.id) ?? 0}; ` +
          (debt > 0 ? `qarzi ${debt} so'm; ` : "qarzi yo'q; ") +
          `oxirgi marta saytga kirgan: ${s.last_active ?? "hech qachon"}.`,
      );
    }
  }
  let text = out.join("\n");
  if (text.length > 14000) text = text.slice(0, 14000) + "\n…(qisqartirildi)";
  return `Ustozning guruhlari (jonli ma'lumot):\n${text}`;
}
