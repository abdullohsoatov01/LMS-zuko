import { getLedgers } from "./billing";
import { avatarEmoji } from "@/components/Avatar";
import { getCourses } from "./courses";
import { db, USER_COLUMNS, type AttendanceRow, type ClassRow, type ClassSessionRow, type GradeRow, type ProgressRow, type User } from "./db";
import { getLevel } from "./gamification";
import { KIND_LABEL, average } from "./grades";
import { escapeTg } from "./notify";
import { METHOD_LABEL, formatMonth, formatSum } from "./payments";
import { attendanceRate, formatDays, formatShortDate, nextSession, timeRange } from "./schedule";

/**
 * What the Telegram bot tells a parent about their child: one HTML message per topic.
 * Every text starts with the child's name, so a parent of two children can tell them apart.
 */

export type Child = User & { parent_token: string | null };

/** The children linked to a Telegram chat (archived ones left out). */
export async function childrenOfChat(chatId: number): Promise<Child[]> {
  const { data: links } = await db().from("telegram_links").select("user_id").eq("chat_id", chatId);
  const ids = (links ?? []).map((l) => l.user_id as string);
  if (ids.length === 0) return [];
  const { data } = await db().from("users").select(`${USER_COLUMNS}, parent_token`).in("id", ids).neq("status", "left");
  return ((data ?? []) as unknown as Child[]).sort((a, b) => a.full_name.localeCompare(b.full_name));
}

async function groupOf(child: Child) {
  if (!child.class_id) return null;
  const { data } = await db().from("classes").select("*").eq("id", child.class_id).maybeSingle();
  return data as ClassRow | null;
}

const head = (child: Child, emoji: string, title: string) => `${emoji} <b>${title}</b> · ${escapeTg(child.full_name)}\n━━━━━━━━━━━━━━━\n`;
const bar = (ratio: number) => {
  const full = Math.round(Math.max(0, Math.min(1, ratio)) * 10);
  return "🟩".repeat(full) + "⬜".repeat(10 - full);
};
/** 95676 → "95 676" */
const miceCount = (n: number) => n.toLocaleString("en-US").replace(/,/g, " ");

const MARK: Record<AttendanceRow["status"], string> = { present: "✅", late: "⏱", absent: "❌" };

export async function attendanceText(child: Child) {
  const { data } = await db().from("attendance").select("*").eq("user_id", child.id).order("date", { ascending: false });
  const rows = (data ?? []) as AttendanceRow[];
  const rate = attendanceRate(rows);
  if (!rate) return head(child, "📅", "Davomat") + "Hali davomat belgilanmagan.";
  const late = rows.filter((r) => r.status === "late").length;
  const absent = rows.filter((r) => r.status === "absent").length;
  const last = rows
    .slice(0, 8)
    .map((r) => `${MARK[r.status]} ${formatShortDate(r.date)}`)
    .join("\n");
  return (
    head(child, "📅", "Davomat") +
    `${bar(rate.percent / 100)} <b>${rate.percent}%</b>\n` +
    `Keldi: <b>${rate.attended}</b> / ${rate.total} dars · kechikdi: ${late} · kelmadi: ${absent}\n\n` +
    `<b>Oxirgi darslar:</b>\n${last}`
  );
}

export async function gradesText(child: Child) {
  const { data } = await db().from("grades").select("*").eq("user_id", child.id).order("date", { ascending: false }).limit(10);
  const rows = (data ?? []) as GradeRow[];
  if (rows.length === 0) return head(child, "⭐", "Baholar") + "Hali baho qo'yilmagan.";
  const avg = average(rows);
  const star = (g: number) => (g >= 5 ? "🟢" : g === 4 ? "🔵" : g === 3 ? "🟡" : "🔴");
  return (
    head(child, "⭐", "Baholar") +
    `O'rtacha: <b>${avg}</b>\n\n` +
    rows.map((g) => `${star(g.grade)} <b>${g.grade}</b> — ${escapeTg(g.title || KIND_LABEL[g.kind])} <i>(${formatShortDate(g.date)})</i>`).join("\n")
  );
}

export async function testsText(child: Child) {
  const [group, courses, { data: progData }] = await Promise.all([
    groupOf(child),
    getCourses(),
    db().from("lesson_progress").select("*").eq("user_id", child.id).order("completed_at", { ascending: false }),
  ]);
  const progress = (progData ?? []) as ProgressRow[];
  const course = group?.course_id ? courses.find((c) => c.id === group.course_id) : undefined;
  const level = getLevel(child.xp);
  let text = head(child, "📝", "Mavzu testlari") + `🏅 ${level.level}-daraja · ${child.xp} XP\n`;
  if (course) {
    const { data: sessData } = await db().from("class_sessions").select("*").eq("class_id", group!.id);
    const sessions = (sessData ?? []) as ClassSessionRow[];
    const taught = course.lessons.filter((l) => sessions.some((s) => s.lesson_id === l.id && s.finished_at));
    const solved = taught.filter((l) => progress.some((p) => p.course_id === course.id && p.lesson_id === l.id));
    const missing = taught.filter((l) => !solved.includes(l));
    text += `${bar(taught.length ? solved.length / taught.length : 0)} <b>${solved.length}</b> / ${taught.length} yechilgan\n\n`;
    const recent = progress.filter((p) => p.course_id === course.id).slice(0, 5);
    if (recent.length) {
      text += "<b>Oxirgi natijalar:</b>\n";
      text += recent
        .map((p) => {
          const i = course.lessons.findIndex((l) => l.id === p.lesson_id);
          const mark = p.score === p.max_score ? "🌟" : p.score / (p.max_score || 1) >= 0.7 ? "👍" : "📌";
          return `${mark} ${i + 1}. ${escapeTg(course.lessons[i]?.title ?? "")} — <b>${p.score}/${p.max_score}</b>`;
        })
        .join("\n");
    }
    if (missing.length) {
      text += `\n\n⚠️ <b>Yechilmagan (${missing.length}):</b>\n`;
      text += missing
        .slice(0, 5)
        .map((l) => `• ${course.lessons.indexOf(l) + 1}. ${escapeTg(l.title)}`)
        .join("\n");
      text += "\nUyda saytdan yechsa bo'ladi.";
    }
  } else {
    text += `\nYechilgan testlar: <b>${progress.length}</b>`;
  }
  return text;
}

export async function paymentText(child: Child) {
  const group = await groupOf(child);
  if (!group || !group.monthly_fee) return head(child, "💳", "To'lov") + "Bu guruh uchun to'lov kiritilmagan.";
  const entry = (await getLedgers([child], [group])).get(child.id);
  if (!entry) return head(child, "💳", "To'lov") + "Ma'lumot topilmadi.";
  const { balance, paid } = entry.ledger;
  const status =
    balance > 0
      ? `🔴 Qarz: <b>${formatSum(balance)}</b>`
      : balance < 0
        ? `🟢 Oldindan to'langan: <b>${formatSum(-balance)}</b>`
        : "🟢 Qarz yo'q ✅";
  const last = entry.payments
    .slice(0, 5)
    .map((p) => `• ${formatShortDate(p.paid_at.slice(0, 10))} — ${formatSum(p.amount)} (${formatMonth(p.month)}, ${METHOD_LABEL[p.method]})`)
    .join("\n");
  return (
    head(child, "💳", "To'lov") +
    `Oylik to'lov: <b>${formatSum(group.monthly_fee)}</b>\n${status}\nJami to'langan: ${formatSum(paid)}` +
    (last ? `\n\n<b>Oxirgi to'lovlar:</b>\n${last}` : "") +
    (balance > 0
      ? "\n\n💳 To'lovni naqd, karta yoki o'tkazma orqali ustozga qilishingiz mumkin. Rahmat! 🙏"
      : "\n\nRahmat, hammasi joyida! 💚")
  );
}

export async function miceText(child: Child) {
  const [{ data: me }, { data: events }] = await Promise.all([
    db().from("users").select("mice").eq("id", child.id).maybeSingle(),
    db().from("mouse_events").select("amount, reason, created_at").eq("user_id", child.id).order("created_at", { ascending: false }).limit(6),
  ]);
  const mice = (me?.mice as number | undefined) ?? 0;
  const list = (events ?? [])
    .map((e) => `${(e.amount as number) > 0 ? "➕" : "➖"} ${Math.abs(e.amount as number)} — ${escapeTg((e.reason as string) || "—")} <i>(${formatShortDate((e.created_at as string).slice(0, 10))})</i>`)
    .join("\n");
  return (
    head(child, "🐭", "Sichqonlar") +
    `Hozir: <b>${miceCount(mice)} ta 🐭</b>\n\n` +
    `<b>Sichqon nima?</b> Zuko'ning rag'bat tangasi. Farzandingiz uni:\n` +
    `✅ darsga kelgani uchun\n🏠 uyga vazifani bajargani uchun\n⭐ darsdagi faolligi uchun oladi.\n` +
    `Yig'ilgan sichqonlar markaz do'konida sovg'aga almashtiriladi 🎁` +
    (list ? `\n\n<b>Oxirgi o'zgarishlar:</b>\n${list}` : "")
  );
}

export async function scheduleText(child: Child) {
  const group = await groupOf(child);
  if (!group) return head(child, "🗓", "Dars jadvali") + "Guruhga biriktirilmagan.";
  const next = nextSession(group);
  return (
    head(child, "🗓", "Dars jadvali") +
    `👥 Guruh: <b>${escapeTg(group.name)}</b>\n` +
    `📆 Kunlar: ${formatDays(group.days) ?? "kiritilmagan"}\n` +
    `⏰ Vaqt: ${timeRange(group) ?? "kiritilmagan"}\n` +
    (group.room ? `🚪 Xona: ${escapeTg(group.room)}\n` : "") +
    (next ? `\n👉 Keyingi dars: <b>${next.label}</b>${next.live ? " — hozir ketmoqda" : ""}` : "")
  );
}

const DIV = "┈┈┈┈┈┈┈┈┈┈┈┈┈┈┈";

/**
 * The one report a parent asks for: attendance, topic tests, grades, mice and the next lesson,
 * each a short block with a bold heading, separated by thin lines.
 */
export async function reportText(child: Child) {
  const [group, courses, { data: attData }, { data: progData }, { data: gradeData }, { data: me }] = await Promise.all([
    groupOf(child),
    getCourses(),
    db().from("attendance").select("*").eq("user_id", child.id).order("date", { ascending: false }),
    db().from("lesson_progress").select("*").eq("user_id", child.id).order("completed_at", { ascending: false }),
    db().from("grades").select("*").eq("user_id", child.id).order("date", { ascending: false }).limit(6),
    db().from("users").select("mice").eq("id", child.id).maybeSingle(),
  ]);
  const att = (attData ?? []) as AttendanceRow[];
  const progress = (progData ?? []) as ProgressRow[];
  const grades = (gradeData ?? []) as GradeRow[];
  const level = getLevel(child.xp);
  const parts: string[] = [];

  // Header
  parts.push(
    `📊 <b>HISOBOT</b>\n${avatarEmoji(child.avatar)} <b>${escapeTg(child.full_name)}</b>` +
      (group ? `\n👥 ${escapeTg(group.name)}${timeRange(group) ? ` · ${timeRange(group)}` : ""}` : "") +
      `\n🏅 ${level.level}-daraja · ${child.xp} XP`,
  );

  // Attendance
  const rate = attendanceRate(att);
  if (rate) {
    const late = att.filter((r) => r.status === "late").length;
    const absent = att.filter((r) => r.status === "absent").length;
    const last = att.slice(0, 5).map((r) => `${MARK[r.status]} ${formatShortDate(r.date)}`).join("  ");
    parts.push(
      `📅 <b>Davomat — ${rate.percent}%</b>\n${bar(rate.percent / 100)}\n` +
        `${rate.total} darsdan <b>${rate.attended}</b> tasiga keldi` +
        (late || absent ? ` (${[late && `${late} kechikdi`, absent && `${absent} kelmadi`].filter(Boolean).join(", ")})` : "") +
        `\n${last}`,
    );
  } else parts.push("📅 <b>Davomat</b>\nHali belgilanmagan.");

  // Topic tests
  const course = group?.course_id ? courses.find((c) => c.id === group.course_id) : undefined;
  if (course) {
    const { data: sessData } = await db().from("class_sessions").select("lesson_id, finished_at").eq("class_id", group!.id);
    const sessions = (sessData ?? []) as Pick<ClassSessionRow, "lesson_id" | "finished_at">[];
    const taught = course.lessons.filter((l) => sessions.some((s) => s.lesson_id === l.id && s.finished_at));
    const done = (id: string) => progress.some((p) => p.course_id === course.id && p.lesson_id === id);
    const solved = taught.filter((l) => done(l.id));
    const missing = taught.filter((l) => !done(l.id));
    const recent = progress.filter((p) => p.course_id === course.id).slice(0, 3);
    let t = `📝 <b>Testlar — ${solved.length} / ${taught.length}</b>\n${bar(taught.length ? solved.length / taught.length : 0)}`;
    if (recent.length)
      t +=
        "\n" +
        recent
          .map((p) => {
            const i = course.lessons.findIndex((l) => l.id === p.lesson_id);
            const mark = p.score === p.max_score ? "🌟" : p.score / (p.max_score || 1) >= 0.7 ? "👍" : "📌";
            return `${mark} ${escapeTg(course.lessons[i]?.title ?? "Mavzu")} — <b>${p.score}/${p.max_score}</b>`;
          })
          .join("\n");
    if (missing.length) t += `\n⚠️ Yechilmagan: <b>${missing.length} ta</b> — uyda saytdan yechsa bo'ladi`;
    parts.push(t);
  } else if (progress.length) parts.push(`📝 <b>Testlar</b>\nYechilgan: <b>${progress.length}</b> ta`);

  // Grades
  if (grades.length) {
    const dot = (g: number) => (g >= 5 ? "🟢" : g === 4 ? "🔵" : g === 3 ? "🟡" : "🔴");
    parts.push(`⭐ <b>Baholar — o'rtacha ${average(grades)}</b>\n` + grades.map((g) => `${dot(g.grade)}${g.grade}`).join("  "));
  }

  // Mice
  parts.push(`🐭 <b>Sichqonlar — ${miceCount((me?.mice as number | undefined) ?? 0)} ta</b>\n<i>Darsga kelgani, vazifa va faollik uchun beriladi, do'konda sovg'aga almashadi 🎁</i>`);

  // Next lesson
  const next = group ? nextSession(group) : null;
  if (next) parts.push(`🗓 <b>Keyingi dars:</b> ${next.label}${next.live ? " — hozir ketmoqda" : ""}`);

  return parts.join(`\n${DIV}\n`);
}

/** A short card about the child: the first thing a parent sees after linking. */
export async function summaryText(child: Child) {
  const [group, { data: att }, { data: me }] = await Promise.all([
    groupOf(child),
    db().from("attendance").select("status").eq("user_id", child.id),
    db().from("users").select("mice").eq("id", child.id).maybeSingle(),
  ]);
  const rate = attendanceRate((att ?? []) as AttendanceRow[]);
  const level = getLevel(child.xp);
  return (
    `${avatarEmoji(child.avatar)} <b>${escapeTg(child.full_name)}</b>\n` +
    (group ? `👥 ${escapeTg(group.name)}${timeRange(group) ? ` · ${timeRange(group)}` : ""}\n` : "") +
    `🏅 ${level.level}-daraja (${escapeTg(level.name)}) · ${child.xp} XP\n` +
    `📅 Davomat: ${rate ? `${rate.percent}%` : "—"}\n` +
    `🐭 Sichqonlar: <b>${miceCount((me?.mice as number | undefined) ?? 0)} ta</b>\n` +
    `<i>Sichqon — Zuko'ning rag'bat tangasi: darsga kelgani, uyga vazifani bajargani va faolligi uchun beriladi. ` +
    `Farzandingiz ularni yig'ib, markaz do'konidan sovg'aga almashtiradi 🎁</i>`
  );
}
