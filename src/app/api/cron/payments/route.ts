import { NextResponse, type NextRequest } from "next/server";
import { getLedgers } from "@/lib/billing";
import { db, USER_COLUMNS, type ClassRow, type User } from "@/lib/db";
import { todayString } from "@/lib/gamification";
import { notifyParents, telegramEnabled } from "@/lib/notify";
import { paymentReminderText } from "@/lib/tg-messages";
import { awardLastMonthStars } from "@/lib/month-star";

/**
 * Daily Vercel cron (vercel.json). On the 1st the parents of everyone who owes get a friendly
 * "new month" note; on the 5th, 10th and 20th a gentle reminder goes to those who still owe.
 * Other days do nothing. Vercel calls it with «Authorization: Bearer CRON_SECRET».
 */
const REMIND_DAYS = [1, 5, 10, 20];

export async function GET(req: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }
  const day = Number(todayString().slice(8, 10));
  const force = req.nextUrl.searchParams.get("dry") === "1";
  // «Oy o'quvchisi»: award last month's stars once (idempotent, so running it daily is fine).
  const stars = force ? null : await awardLastMonthStars().catch(() => null);
  if (!telegramEnabled() || (!REMIND_DAYS.includes(day) && !force)) return NextResponse.json({ ok: true, day, sent: 0, stars });

  const { data: classData } = await db().from("classes").select("*").gt("monthly_fee", 0);
  const classes = (classData ?? []) as ClassRow[];
  if (classes.length === 0) return NextResponse.json({ ok: true, day, sent: 0 });
  const { data } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .in(
      "class_id",
      classes.map((c) => c.id),
    )
    .eq("role", "student")
    .eq("status", "active");
  const students = (data ?? []) as unknown as User[];
  const ledgers = await getLedgers(students, classes);
  const debtors = students.filter((s) => (ledgers.get(s.id)?.ledger.balance ?? 0) > 0);

  // «?dry=1» only counts, so the reminder can be checked without messaging anyone.
  if (!force) {
    await notifyParents(
      debtors.map((s) => {
        const ledger = ledgers.get(s.id)!.ledger;
        return { userId: s.id, ...paymentReminderText(s.full_name, ledger.balance, ledger.months.at(-1)?.charge ?? 0, day === 1) };
      }),
    );
  }
  return NextResponse.json({ ok: true, day, debtors: debtors.length, sent: force ? 0 : debtors.length });
}
